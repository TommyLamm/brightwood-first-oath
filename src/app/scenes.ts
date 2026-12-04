import Phaser from 'phaser';
import { effectiveJob } from '../content/rules/jobs.js';
import { createWorldRenderer } from '../render/index.js';
import { GameApp } from './app.js';
import { makeWorldSnapshot, type GameplayState } from './gameplay.js';
import { shouldAttemptMapVisualLoad } from './map-load-retry.js';
import { canShowContextHints } from './movement-hint.js';
import type { MapDef } from '../contracts/definitions.js';
import type { HudBounds, UiController, WorldRenderer, WorldRendererFactory } from '../contracts/ports.js';

export type AppStatusReporter = (title: string, details: string) => void;

/** All Phaser scenes are created and transitioned by the app entry point. */
export function createAppScenes(
  app: GameApp,
  reportStatus: AppStatusReporter,
  guidance: () => Pick<UiController, 'trackedQuestId' | 'contextTargetKey' | 'contextPickupKey'
    | 'rightHudBounds' | 'leftActionBounds' | 'profileHudBounds'>,
) {
  class BootScene extends Phaser.Scene {
    private statusText?: Phaser.GameObjects.Text;

    constructor() {
      super({ key: 'boot' });
    }

    create(): void {
      this.statusText = this.add.text(this.scale.width / 2, this.scale.height / 2, '正在檢查遊戲內容與資產套件…', {
        color: '#f4eddd',
        fontFamily: 'system-ui, sans-serif',
        fontSize: '40px',
        align: 'center',
        wordWrap: { width: 1680 },
      }).setOrigin(0.5);

      void app.initialize().then((result) => {
        if (!this.sys.isActive()) return;
        if (!result.ready) {
          const details = result.issues.join('\n');
          this.statusText?.setText(`遊戲檔案載入失敗\n${details}`);
          reportStatus('遊戲檔案載入失敗', details);
          return;
        }
        this.scene.start('world');
      });
    }
  }

  class WorldScene extends Phaser.Scene {
    private worldRenderer: WorldRenderer | null = null;
    private rendererReady = false;
    private awaitingFirstRender = true;
    private lastWorldFrame?: { gameplay: GameplayState; time: number; scrollX: number; scrollY: number;
      trackedQuestId: string | null; showMovementGuide: boolean; contextTargetKey: string | null; contextPickupKey: string | null;
      rightHudBounds?: HudBounds; leftActionBounds?: HudBounds; profileHudBounds?: HudBounds };
    private transitionKey: string | null = null;
    private activeMapId: string | null = null;
    private readonly failedMapIds = new Set<string>();
    private loadedWorldRevision = 0;
    private visualRequestId: number | null = null;
    private statusText?: Phaser.GameObjects.Text;

    constructor() {
      super({ key: 'world' });
    }

    create(): void {
      this.statusText = this.add.text(this.scale.width / 2, this.scale.height / 2, '正在載入地圖資產…', {
        color: '#f4eddd',
        fontFamily: 'system-ui, sans-serif',
        fontSize: '44px',
        align: 'center',
        wordWrap: { width: 1680 },
      }).setOrigin(0.5);
      const catalog = app.state.catalog;
      const manifests = app.state.assetManifests;
      const heroAnchors = app.state.heroAnchors;
      this.loadedWorldRevision = app.state.worldRevision;
      if (!catalog || !manifests || !heroAnchors) {
        app.reportRuntimeIssue('World Scene 缺少已驗證的 catalog、manifest、hero anchors 或 camp map。');
        this.statusText.setText('遊戲檔案載入失敗');
        reportStatus('遊戲檔案載入失敗', 'World Scene 缺少 catalog、manifest 或 hero anchors。');
        return;
      }

      const rendererFactory: WorldRendererFactory = createWorldRenderer;
      this.worldRenderer = rendererFactory(this, manifests, catalog, heroAnchors);
      this.resizeWorld();
      this.scale.on(Phaser.Scale.Events.RESIZE, this.resizeWorld, this);
      this.worldRenderer.setBackgroundMotion?.(app.state.backgroundMotion);
      const initialMap = app.state.gameplay && app.state.screen !== 'title' && app.state.screen !== 'create'
        ? catalog.world.maps[app.state.gameplay.saveData.location.mapId]
        : null;
      if (initialMap) this.loadMapVisual(initialMap, app);
      else this.statusText.setText('請開始新遊戲或繼續既有角色。');
      this.events.on(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    }

    update(_time: number, delta: number): void {
      const before = app.state;
      const simulationReady = before.screen === 'playing' && this.rendererReady && !this.awaitingFirstRender && !this.transitionKey
        && this.activeMapId === before.gameplay?.saveData.location.mapId
        && this.loadedWorldRevision === before.worldRevision;
      app.update(simulationReady ? delta : 0);
      const state = app.state;
      this.worldRenderer?.setBackgroundMotion?.(state.backgroundMotion);
      const catalog = state.catalog;
      const gameplay = state.gameplay;
      const needsVisuals = ['playing', 'paused', 'dead', 'result', 'chapter'].includes(state.screen) || Boolean(gameplay?.pendingTransition);
      // Keep update/commands alive beneath the DOM title/create screens, without redrawing a hidden world.
      if (this.sys.settings.visible !== needsVisuals) this.scene.setVisible(needsVisuals);
      if (!needsVisuals) return;
      const explicitRetry = state.worldRevision !== this.loadedWorldRevision;
      if (catalog && gameplay && needsVisuals && this.worldRenderer && !gameplay.pendingTransition && !this.transitionKey && explicitRetry) {
        this.loadedWorldRevision = state.worldRevision;
        const map = catalog.world.maps[gameplay.saveData.location.mapId];
        if (map && shouldAttemptMapVisualLoad(map.id, this.activeMapId, this.failedMapIds, true)) {
          this.loadMapVisual(map, app);
        }
      }
      if (catalog && gameplay?.pendingTransition && this.worldRenderer && !this.transitionKey) {
        const pending = gameplay.pendingTransition;
        const revision = state.worldRevision;
        const map = catalog.world.maps[pending.mapId];
        const key = `${revision}:${pending.mapId}:${pending.spawnId}:${pending.after}`;
        this.transitionKey = key;
        if (!map) {
          app.failMapTransition(`找不到地圖 ${pending.mapId}。`);
          this.transitionKey = null;
        } else {
          const requestId = app.beginMapVisualLoad(map);
          this.visualRequestId = requestId;
          const player = gameplay.saveData.player;
          void this.worldRenderer.loadMap(map, (progress) => app.updateMapVisualProgress(requestId, progress),
            effectiveJob(player), player.level).then(() => {
            if (!this.loadIsCurrent(app, key, revision)) return;
            app.endMapVisualLoad(requestId);
            app.completeMapTransition(revision);
            this.activeMapId = map.id;
            this.failedMapIds.delete(map.id);
            this.transitionKey = null;
            this.rendererReady = true;
            this.awaitingFirstRender = true;
          }).catch((error: unknown) => {
            if (!this.loadIsCurrent(app, key, revision)) return;
            const message = error instanceof Error ? error.message : String(error);
            this.failedMapIds.add(map.id);
            app.endMapVisualLoad(requestId);
            app.failMapTransition(message, revision);
            this.statusText?.setText('');
            this.transitionKey = null;
          });
        }
      }
      if (catalog && gameplay && needsVisuals && !gameplay.pendingTransition && this.worldRenderer
        && !this.transitionKey
        && shouldAttemptMapVisualLoad(gameplay.saveData.location.mapId, this.activeMapId, this.failedMapIds, false)) {
        const map = catalog.world.maps[gameplay.saveData.location.mapId];
        if (!map) {
          app.reportRuntimeIssue(`找不到地圖 ${gameplay.saveData.location.mapId}。`);
          return;
        }
        this.loadMapVisual(map, app);
      }
      if (gameplay?.pendingTransition) return;
      if (!this.rendererReady || !this.worldRenderer || !catalog || !gameplay
        || this.activeMapId !== gameplay.saveData.location.mapId) return;
      const { scrollX, scrollY } = this.cameras.main;
      const hints = guidance();
      const { trackedQuestId, rightHudBounds, leftActionBounds, profileHudBounds } = hints;
      const showMovementGuide = canShowContextHints(state);
      const contextTargetKey = showMovementGuide ? hints.contextTargetKey : null;
      const contextPickupKey = showMovementGuide ? hints.contextPickupKey : null;
      const last = this.lastWorldFrame;
      if (!this.awaitingFirstRender && last?.gameplay === gameplay && last.time === state.gameTimeMs
        && last.scrollX === scrollX && last.scrollY === scrollY && last.trackedQuestId === trackedQuestId
        && last.showMovementGuide === showMovementGuide && last.contextTargetKey === contextTargetKey
        && last.contextPickupKey === contextPickupKey && last.rightHudBounds === rightHudBounds
        && last.leftActionBounds === leftActionBounds && last.profileHudBounds === profileHudBounds) return;
      this.lastWorldFrame = { gameplay, time: state.gameTimeMs, scrollX, scrollY, trackedQuestId, showMovementGuide,
        contextTargetKey, contextPickupKey, rightHudBounds, leftActionBounds, profileHudBounds };
      const snapshot = makeWorldSnapshot(gameplay, catalog, state.gameTimeMs, {
        trackedQuestId, showMovementGuide, contextTargetKey, contextPickupKey,
      });
      snapshot.rightHudBounds = rightHudBounds;
      snapshot.leftActionBounds = leftActionBounds;
      snapshot.profileHudBounds = profileHudBounds;
      this.worldRenderer.render(snapshot);
      this.awaitingFirstRender = false;
    }

    private resizeWorld(): void {
      this.lastWorldFrame = undefined;
      this.worldRenderer?.resize(this.scale.gameSize.width, this.scale.gameSize.height);
    }

    private shutdown(): void {
      this.lastWorldFrame = undefined;
      this.events.off(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
      this.scale.off(Phaser.Scale.Events.RESIZE, this.resizeWorld, this);
      this.worldRenderer?.dispose();
      if (this.visualRequestId !== null) app.endMapVisualLoad(this.visualRequestId);
      this.worldRenderer = null;
      this.rendererReady = false;
      this.transitionKey = null;
      this.activeMapId = null;
      this.failedMapIds.clear();
      this.visualRequestId = null;
    }

    private loadMapVisual(
      map: MapDef,
      app: GameApp,
    ): void {
      if (!this.worldRenderer || this.transitionKey) return;
      const revision = app.state.worldRevision;
      const key = `initial:${revision}:${map.id}`;
      this.transitionKey = key;
      this.failedMapIds.delete(map.id);
      const requestId = app.beginMapVisualLoad(map);
      this.visualRequestId = requestId;
      const player = app.state.gameplay?.saveData.player;
      void this.worldRenderer.loadMap(map, (progress) => app.updateMapVisualProgress(requestId, progress),
        player && effectiveJob(player), player?.level).then(() => {
        if (!this.loadIsCurrent(app, key, revision)) return;
        app.endMapVisualLoad(requestId);
        this.activeMapId = map.id;
        this.failedMapIds.delete(map.id);
        this.rendererReady = true;
        this.awaitingFirstRender = true;
        this.transitionKey = null;
        // Success needs no banner; the old report flashed a developer note
        // ('目前地圖資產已接入 renderer。') in the status panel.
        this.statusText?.setText('');
      }).catch((error: unknown) => {
        if (!this.loadIsCurrent(app, key, revision)) return;
        const message = error instanceof Error ? error.message : String(error);
        this.transitionKey = null;
        this.failedMapIds.add(map.id);
        app.failMapVisualLoad(requestId, message);
        this.statusText?.setText('');
      });
    }

    private loadIsCurrent(app: GameApp, key: string, revision: number): boolean {
      if (!this.sys.isActive() || this.transitionKey !== key) return false;
      if (app.state.worldRevision === revision) return true;
      // Let the old renderer load settle before starting another one, but never apply its callback.
      this.transitionKey = null;
      this.activeMapId = null;
      this.rendererReady = false;
      return false;
    }
  }

  return [BootScene, WorldScene];
}
