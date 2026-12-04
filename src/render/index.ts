import Phaser from 'phaser';
import { isQuestMonsterTarget, questLadderRoutes, questMarkerStates, questTargets, selectTrackerQuest, type QuestTargets } from '../domain/quests/selection.js';
import { INSPECTION_ACTOR_KEY } from '../content/world/npcs.js';
import { isLowHealth } from '../domain/combat/index.js';
import { combatTrialActions } from '../content/world/class-quests.js';
import { canEquipForJob } from '../content/rules/jobs.js';
import {
  drawContextFocus, drawPortalLock, drawQuestCue, drawQuestLadderCue, drawServiceCue, drawSpecializationCue,
  questCueAppearance, questEdgeCue, questExitCue, selectQuestEdgeTarget,
  type QuestEdgeTarget, type QuestNpcCueState, type QuestTargetKind,
} from './quest-guidance.js';
import { drawMovementGuide } from './movement-guidance.js';
import { closestDirectLadder } from '../domain/movement/index.js';
import { mapDropImageKeys } from './map-drop-images.js';
import { isBossMonster } from '../content/rules/monsters.js';
import { archerMuzzle, archeryFrame } from '../contracts/archery.js';
import type { AssetAnimation, AssetImage, AssetManifest } from '../contracts/asset-manifest.js';
import type { ContentCatalog, MapDef } from '../contracts/definitions.js';
import type { HeroAnchorManifest, HeroAnchorOutfit, HeroAnchorPose } from '../contracts/hero-anchors.js';
import type { HudBounds, VisualEvent, WorldRenderer, WorldSnapshot } from '../contracts/ports.js';
import type { AttackInstance, Id, PlayerJob, Vec2 } from '../contracts/types.js';
import { animationConformsToUse } from './animation-contract.js';
import { backgroundImageKey } from './background-style.js';
import { ParallaxMotion } from './parallax-motion.js';
import {
  claimVisualEventPlayback,
  combatEffectImageKeys,
  prunePlayedVisualEventIds,
  pickAnimationFrame,
  pickSkillEffectFrame,
  selectHeroAnimation,
  selectMonsterAnimation,
  skillAnimationDuration,
  visualEventEffectKey,
} from './animation.js';
import {
  combatLabelY,
  monsterLabelY,
  combatLabelYAboveHud,
  combatLabelYBelowHud,
  DAMAGE_NUMBER_LIFETIME_MS,
  damageNumberGeometry,
  floatingTextYBelowHud,
  formatDamageNumber,
  isDamageNumberEvent,
  monsterHealthBarGeometry,
  telegraphCueGeometry,
  trainingLabelY,
  type CombatLabelBounds,
} from './combat-primitives.js';
import { bodyOverlapsTelegraph } from '../domain/combat/telegraph.js';
import {
  actorFootOffset,
  heroAnchorPosition,
  heroAnchorRotation,
  GROUND_TILE_OVERLAP,
  groundTilePositions,
  ladderSpriteGeometry,
  labelYOutsideHud,
  npcNameGeometry,
  questMarkerGeometry,
  PLATFORM_TILE_DISPLAY_HEIGHT,
  PLATFORM_TILE_DISPLAY_WIDTH,
  platformTilePositions,
  portalCaptionOffset,
  portalFootAnchor,
  rendererViewportGeometry,
  segmentTileGeometry,
  WORLD_DEPTH,
} from './geometry.js';
import {
  cameraWorldViewport,
  fixedBackgroundPosition,
  tileSpriteBottomAnchoredTilePositionY,
  tileSpriteParallaxTilePositionX,
  tileSpriteSourceDisplayWidth,
} from './parallax.js';
import {
  terrainDecorationKey,
  terrainDecorationPieces,
  requiredTerrainImageKeys,
  terrainStyle,
  themedClimbPieces,
  themedPlatformPieces,
  THEMED_CLIMB_SIZE,
  THEMED_PLATFORM_HEIGHT,
  THEMED_PLATFORM_WIDTH,
  type TerrainPiece,
} from './terrain-style.js';

type RendererAssets = {
  images: Map<string, AssetImage>;
  animations: Map<string, AssetAnimation>;
  animationStates: Map<string, Map<string, AssetAnimation>>;
};

type MapVisual = {
  map: MapDef;
  npcIdleStartedAtMs?: number;
  backgrounds: Phaser.GameObjects.TileSprite[];
  environmentLayers: Phaser.GameObjects.Container[];
  environmentTextureKeys: Set<string>;
  portalVisuals: Map<string, {
    sprite: Phaser.GameObjects.Sprite;
    label?: Phaser.GameObjects.Text;
    labelY: number;
    markerY: number;
  }>;
  npcSprites: Map<string, {
    imageKey: string;
    nameText: Phaser.GameObjects.Text;
  }>;
};

type TextEffect = {
  object: Phaser.GameObjects.Text;
  expiresAtMs: number;
  position: Vec2;
  /** Unstacked x of the event, used to decide which numbers share a spot. */
  anchorX: number;
  startedAtMs: number;
  kind: 'damage' | 'hit' | 'levelup' | 'exp';
};

type SpriteEffect = {
  object: Phaser.GameObjects.Sprite;
  imageKey: string;
  animationKey: string;
  startedAtMs: number;
  expiresAtMs: number;
};

type TextureRegistration = {
  url: string;
  columns: number;
  rows: number;
};

type DrawnActor = {
  sprite: Phaser.GameObjects.Sprite;
  frame: number;
  footOffsetY: number;
};

const BASE_WIDTH = 960;
const BASE_HEIGHT = 540;
// World text is drawn through the 2x desktop camera. Keep its internal texture
// at that density while retaining the same logical font sizes and placement.
const WORLD_TEXT_RESOLUTION = 2;
const DAMAGE_TEXT_LIMIT = 30;
const DAMAGE_STACK_WINDOW_MS = 700;
const DAMAGE_STACK_RADIUS = 48;
const DAMAGE_STACK_STEP = 18;
const DAMAGE_STACK_DEPTH = 4;
const DROP_DRAW_LIMIT = 60;
/** Monsters without a visible quest cue show their name within this horizontal distance. */
const MONSTER_NAME_RANGE_PX = 360;
const PARTICLE_LIMIT = 100;
const EVENT_LIFETIME_MS = DAMAGE_NUMBER_LIFETIME_MS;
const registeredTextures = new WeakMap<Phaser.Textures.TextureManager, Map<string, TextureRegistration>>();
const HERO_IMAGE_KEYS = ['actor:hero-cloth', 'actor:hero-leather', 'actor:hero-iron'] as const;
const MAP_IMAGE_LOAD_TIMEOUT_MS = 30_000;
const HERO_ANIMATION_STATES = ['idle', 'walk', 'jump', 'climb', 'attack', 'hurt', 'dead', 'buff'] as const;
const HERO_ANCHOR_FRAME_COUNTS: Record<HeroAnchorPose, number> = {
  idle: 4,
  walk: 6,
  jump: 2,
  climb: 4,
  attack: 6,
  hurt: 2,
  dead: 4,
  buff: 4,
};
const MONSTER_ANIMATION_STATES = ['idle', 'walk', 'attack', 'hurt', 'dead'] as const;
const AUTHORED_ATTACK_FRAME_MONSTER_IDS = new Set(['ruins-moss-carapace', 'ruins-string-puppet', 'ruins-bell-prowler', 'ruins-bell-keeper']);
const STELE_NPC_IDS = new Set(['ruins-stele-west', 'ruins-stele-east']);
/**
 * Maps that share a background theme get a light colour wash over the parallax layers so they
 * do not look identical: three maps use 'rock' and two use 'forest'. Terrain and actors stay
 * untouched. A rectangle overlay is used because the CANVAS renderer does not support tint.
 */
const MAP_ATMOSPHERE: Readonly<Record<string, { color: number; alpha: number }>> = {
  'mushroom-wood': { color: 0x1d3a2c, alpha: 0.22 },
  'mine-gate': { color: 0x1c2233, alpha: 0.26 },
  'guardian-arena': { color: 0x3b1222, alpha: 0.3 },
};
/**
 * The layers stay at a fixed screen position (scroll factor 0); their texture phase supplies
 * parallax after Phaser has rounded and clamped the follow camera for the current frame.
 */
const BACKGROUND_LAYERS = [
  { name: 'sky', depth: WORLD_DEPTH.sky, parallaxFactor: 0 },
  { name: 'far', depth: WORLD_DEPTH.far, parallaxFactor: 0.2 },
  { name: 'mid', depth: WORLD_DEPTH.mid, parallaxFactor: 0.5 },
] as const;
type BackgroundLayer = (typeof BACKGROUND_LAYERS)[number];
// Phaser 3.90 creates displayFrame at runtime, but omits it from the TileSprite declaration.
type TileSpriteWithDisplayFrame = Phaser.GameObjects.TileSprite & {
  displayFrame: { width: number; height: number };
};
const tileSpriteWithDisplayFrame = (sprite: Phaser.GameObjects.TileSprite): TileSpriteWithDisplayFrame =>
  sprite as TileSpriteWithDisplayFrame;
// Enlarge Sunwell's far layer around its bottom edge so the basin clears the ground without floating.
const BACKGROUND_THEME_TILE_SCALE_Y: Readonly<Record<string, Partial<Record<BackgroundLayer['name'], number>>>> = {
  sunwell: { far: 1.6 },
};

/** A load error is safe to display and retry; the currently active map remains intact. */
export class RendererAssetError extends Error {
  readonly code = 'RENDER_ASSET_ERROR';
  constructor(message: string, readonly assetKeys: string[] = []) {
    super(message);
    this.name = 'RendererAssetError';
  }
}

function validateManifests(manifests: AssetManifest[]): RendererAssets {
  const images = new Map<string, AssetImage>();
  const animations = new Map<string, AssetAnimation>();
  const allKeys = new Set<string>();

  const addKey = (key: string, kind: string): void => {
    if (!key.trim()) throw new RendererAssetError(`空白 ${kind} key`);
    if (allKeys.has(key)) throw new RendererAssetError(`Asset key 重複：${key}`, [key]);
    allKeys.add(key);
  };

  for (const manifest of manifests) {
    if (manifest.version !== 1) throw new RendererAssetError(`不支援 ${manifest.pack} manifest version`);
    for (const image of manifest.images) {
      addKey(image.key, 'image');
      if (!Number.isInteger(image.columns) || image.columns < 1 || !Number.isInteger(image.rows) || image.rows < 1) {
        throw new RendererAssetError(`Sprite 格數無效：${image.key}`, [image.key]);
      }
      if (!Number.isFinite(image.displayWidth) || !Number.isFinite(image.displayHeight)
        || !(image.displayWidth > 0) || !(image.displayHeight > 0)) {
        throw new RendererAssetError(`顯示尺寸無效：${image.key}`, [image.key]);
      }
      if (!Number.isFinite(image.pivotX) || !Number.isFinite(image.pivotY)
        || image.pivotX < 0 || image.pivotX > 1 || image.pivotY < 0 || image.pivotY > 1) {
        throw new RendererAssetError(`Pivot 必須在 0..1：${image.key}`, [image.key]);
      }
      validateRelativeUrl(image.url, image.key);
      images.set(image.key, image);
    }
    for (const animation of manifest.animations) {
      addKey(animation.key, 'animation');
      if (animation.frames.length === 0 || animation.frames.length !== animation.frameMs.length) {
        throw new RendererAssetError(`Animation frame/time 數量不符：${animation.key}`, [animation.key]);
      }
      if (typeof animation.loop !== 'boolean') {
        throw new RendererAssetError(`Animation loop 欄位無效：${animation.key}`, [animation.key]);
      }
      if (animation.frameMs.some((frameMs) => !Number.isFinite(frameMs) || frameMs <= 0)) {
        throw new RendererAssetError(`Animation frame 時間無效：${animation.key}`, [animation.key]);
      }
      animations.set(animation.key, animation);
    }
    for (const audio of manifest.audio) {
      addKey(audio.key, 'audio');
      validateRelativeUrl(audio.url, audio.key);
      if (audio.fallbackUrl !== undefined) validateRelativeUrl(audio.fallbackUrl, audio.key);
    }
  }

  const animationStates = new Map<string, Map<string, AssetAnimation>>();
  for (const animation of animations.values()) {
    const image = images.get(animation.imageKey);
    if (!image) throw new RendererAssetError(`Animation 引用不存在的 image：${animation.key} → ${animation.imageKey}`, [animation.imageKey]);
    const frameCount = image.columns * image.rows;
    if (animation.frames.some((frame) => !Number.isInteger(frame) || frame < 0 || frame >= frameCount)) {
      throw new RendererAssetError(`Animation frame 超出 sprite sheet：${animation.key}`, [animation.key]);
    }
    const state = animation.key.slice(animation.key.lastIndexOf(':') + 1);
    let states = animationStates.get(animation.imageKey);
    if (!states) {
      states = new Map();
      animationStates.set(animation.imageKey, states);
    }
    if (!states.has(state)) states.set(state, animation);
  }
  return { images, animations, animationStates };
}

function validateRelativeUrl(url: string, key: string): void {
  if (!url || url.trim() !== url || /^(?:[a-z][a-z\d+.-]*:|\/|\\)/i.test(url)
    || /[\\?#%\u0000-\u001f]/.test(url) || /(?:^|\/)\.\.(?:\/|$)/.test(url)) {
    throw new RendererAssetError(`Asset URL 必須是入口相對路徑：${key}`, [key]);
  }
}

function validateHeroAnchors(manifest: HeroAnchorManifest | undefined): void {
  if (!manifest) return;
  const space = manifest.coordinateSpace;
  if (!space || !manifest.heroes || manifest.version !== 1 || space.width !== 96 || space.height !== 96
    || space.origin !== 'frame-top-left' || space.facing !== 'right' || space.sourceFramePixels !== 128) {
    throw new RendererAssetError('Hero anchors 必須使用 schema v1 的 96×96 frame-top-left 座標');
  }
  for (const outfit of ['cloth', 'leather', 'iron'] as const) {
    const outfitAnchors = manifest.heroes[outfit];
    if (!outfitAnchors) throw new RendererAssetError(`Hero anchors 缺少 outfit：${outfit}`);
    for (const pose of HERO_ANIMATION_STATES) {
      const frames = outfitAnchors[pose];
      if (!Array.isArray(frames) || frames.length !== HERO_ANCHOR_FRAME_COUNTS[pose]) {
        throw new RendererAssetError(`Hero anchors frame 數量無效：${outfit}:${pose}`);
      }
      for (const frame of frames) {
        const points = [frame?.head, frame?.hand];
        if (points.some((point) => !point || !Number.isFinite(point.x) || !Number.isFinite(point.y)
          || point.x < 0 || point.x > space.width || point.y < 0 || point.y > space.height)
          || !Number.isFinite(frame.hand.rotationDeg)) {
          throw new RendererAssetError(`Hero anchors 座標無效：${outfit}:${pose}`);
        }
      }
    }
  }
}

function frameKey(imageKey: string, frame: number): string {
  return `__render_${encodeURIComponent(imageKey)}_${frame}`;
}

function imageKeysForMap(map: MapDef, catalog: ContentCatalog, job?: PlayerJob, playerLevel?: number) {
  const encounterKeys = mapDropImageKeys(map, catalog);
  const keys = new Set<string>([
    ...BACKGROUND_LAYERS.map(({ name }) => backgroundImageKey(map, name)),
    ...HERO_IMAGE_KEYS,
    'vfx:arrow',
    ...requiredTerrainImageKeys(map),
  ]);
  for (const pose of ['archer', 'mage', 'rogue']) {
    if (job && job !== pose) continue;
    for (const outfit of ['cloth', 'leather', 'iron']) keys.add(`actor:${pose}-${outfit}`);
  }
  if (map.portals.length > 0) keys.add('env:portal');
  const canLevelUp = playerLevel === undefined || playerLevel < catalog.rules.progression.maxLevel;
  for (const key of combatEffectImageKeys(catalog.rules.skills, job, canLevelUp)) keys.add(key);
  for (const placement of map.npcs) {
    const npc = catalog.world.npcs[placement.npcId];
    if (npc) encounterKeys.add(npc.actorKey);
  }
  for (const spawn of map.monsters) {
    const monster = catalog.rules.monsters[spawn.monsterId];
    if (monster) encounterKeys.add(monster.actorKey);
  }
  for (const key of encounterKeys) keys.add(key);
  for (const item of Object.values(catalog.rules.items)) {
    if ((item.kind === 'weapon' || item.kind === 'hat') && item.visualKey
      && (!job || canEquipForJob({ job }, item))) {
      keys.add(item.visualKey);
    }
  }
  return { keys, encounterKeys };
}

function missingRequiredAnimations(map: MapDef, catalog: ContentCatalog, assets: RendererAssets): string[] {
  const required: { imageKey: string; state: string }[] = [];
  for (const imageKey of HERO_IMAGE_KEYS) {
    for (const state of HERO_ANIMATION_STATES) required.push({ imageKey, state });
  }
  for (const placement of map.npcs) {
    const npc = catalog.world.npcs[placement.npcId];
    if (npc) required.push({ imageKey: npc.actorKey, state: `npc:${npc.id}:idle` });
  }
  for (const spawn of map.monsters) {
    const monster = catalog.rules.monsters[spawn.monsterId];
    if (monster) {
      const states = monster.id === 'ruins-bell-keeper'
        ? [...MONSTER_ANIMATION_STATES, 'attack-sweep']
        : MONSTER_ANIMATION_STATES;
      for (const state of states) required.push({ imageKey: monster.actorKey, state: `${monster.id}:${state}` });
    }
  }
  for (const imageKey of combatEffectImageKeys(catalog.rules.skills)) required.push({ imageKey, state: imageKey });

  return required
    .filter(({ imageKey, state }) => {
      const animation = animationFor(assets, imageKey, state);
      return !animation || !animationConformsToUse(imageKey, state, animation);
    })
    .map(({ imageKey, state }) => `${imageKey}:${state}`);
}

function animationFor(
  assets: RendererAssets,
  imageKey: string,
  requestedKey: string,
): AssetAnimation | undefined {
  const direct = assets.animations.get(requestedKey);
  if (direct?.imageKey === imageKey) return direct;
  const state = requestedKey.slice(requestedKey.lastIndexOf(':') + 1);
  return assets.animationStates.get(imageKey)?.get(state);
}

function actorImageKey(bodyVisual: Id | null, catalog: ContentCatalog): string {
  const imageKey = bodyVisual ? catalog.rules.items[bodyVisual]?.visualKey : null;
  return imageKey?.startsWith('actor:hero-') ? imageKey : 'actor:hero-cloth';
}

function vectorDistanceSquared(left: Vec2, right: Vec2): number {
  const dx = left.x - right.x;
  const dy = left.y - right.y;
  return dx * dx + dy * dy;
}

/**
 * Creates a snapshot-only renderer for a Phaser Scene supplied by the app.
 * Loading is transactional: candidate textures/layers are prepared before the old map is retired.
 */
export function createWorldRenderer(
  scene: Phaser.Scene,
  assetManifests: AssetManifest[],
  catalog: ContentCatalog,
  heroAnchors?: HeroAnchorManifest,
): WorldRenderer {
  const assets = validateManifests(assetManifests);
  validateHeroAnchors(heroAnchors);
  let textureRegistrations = registeredTextures.get(scene.textures);
  if (!textureRegistrations) {
    textureRegistrations = new Map();
    registeredTextures.set(scene.textures, textureRegistrations);
  }
  const loadedImages = new Set<string>();
  const parallaxMotion = new ParallaxMotion();
  const ownedTextureKeys = new Set<string>();
  const actorFootOffsets = new Map<string, number[]>();
  // Visible (non-transparent) size of each actor sheet, in display pixels, used to
  // place health bars just above the drawn body instead of above the padded frame.
  const actorContentSizes = new Map<string, { width: number; height: number }>();
  const actorSprites = new Map<string, Phaser.GameObjects.Sprite>();
  const dropSprites = new Map<string, Phaser.GameObjects.Sprite>();
  const dropLabels = new Map<string, Phaser.GameObjects.Text>();
  let dropDrawList: {
    source: WorldSnapshot['drops']; x: number; y: number; nowMs: number; expiresAtMs: number;
    drops: WorldSnapshot['drops']; ids: ReadonlySet<string>; limited: boolean;
  } | undefined;
  const eventTexts = new Map<string, TextEffect>();
  const eventSprites = new Map<string, SpriteEffect>();
  const playedVisualEventIds = new Set<string>();
  const actorAnimationClocks = new Map<string, { animationKey: string; startedAtMs: number }>();
  const appliedSpriteFrames = new WeakMap<Phaser.GameObjects.Sprite, string>();
  const gearSprites = new Map<string, Phaser.GameObjects.Sprite>();
  const attackEffectSprites = new Map<string, Phaser.GameObjects.Sprite>();
  type FrameVisual = Phaser.GameObjects.Sprite | Phaser.GameObjects.Text;
  let visibleWorldObjects = new Set<FrameVisual>();
  let drawnWorldObjects = new Set<FrameVisual>();
  const actorsLayer = scene.add.container(0, 0).setDepth(WORLD_DEPTH.actors);
  let actorOrderDirty = false;
  const hpGraphics = scene.add.graphics().setDepth(WORLD_DEPTH.health);
  const steleGlowGraphics = scene.add.graphics().setDepth(WORLD_DEPTH.effect);
  const guidanceGraphics = scene.add.graphics().setDepth(WORLD_DEPTH.health);
  const attacksBySource = new Map<string, AttackInstance>();
  const visibleQuestTargets = new Set<string>();
  const nearestQuestTargets = new Map<string, QuestEdgeTarget>();
  let questGuide: {
    views: WorldSnapshot['questViews']; trackedId: string | null; targets: QuestTargets;
    mapId: string; climbRoutes: ReturnType<typeof questLadderRoutes>;
    markers: ReturnType<typeof questMarkerStates>; tunedSteles: ReadonlySet<string>;
    npcStatus: QuestNpcCueState | undefined;
  } | undefined;
  /** Name plate drawn above the boss health bar so the arena fight reads as a named encounter. */
  const bossNameText = scene.add.text(0, 0, '', {
    resolution: WORLD_TEXT_RESOLUTION,
    color: '#ffe7a8', fontFamily: 'system-ui, sans-serif', fontSize: '14px', fontStyle: 'bold',
    stroke: '#2a1d22', strokeThickness: 4,
  }).setOrigin(0.5, 1).setDepth(WORLD_DEPTH.health).setVisible(false);
  const makeQuestEdgeLabel = () => scene.add.text(0, 0, '', {
    resolution: WORLD_TEXT_RESOLUTION,
    color: '#fff4d4', fontFamily: 'system-ui, sans-serif', fontSize: '12px', fontStyle: 'bold',
    stroke: '#20242a', strokeThickness: 3,
  }).setDepth(WORLD_DEPTH.health).setVisible(false);
  const questEdgeLabel = makeQuestEdgeLabel();
  const oppositeQuestEdgeLabel = makeQuestEdgeLabel();
  const questEdgeIcons = new Map<Phaser.GameObjects.Text, Phaser.GameObjects.Sprite>();
  const clearQuestEdgeIcons = (): void => {
    for (const icon of questEdgeIcons.values()) icon.destroy();
    questEdgeIcons.clear();
  };
  /** Small name plates for ordinary monsters near the hero, so quest targets like 赤背野豬 are recognisable. */
  const monsterNameTexts = new Map<string, Phaser.GameObjects.Text>();
  const monsterNameText = (key: string): Phaser.GameObjects.Text => {
    let text = monsterNameTexts.get(key);
    if (!text) {
      text = scene.add.text(0, 0, '', {
        resolution: WORLD_TEXT_RESOLUTION,
        color: '#fff2cf', fontFamily: 'system-ui, sans-serif', fontSize: '11px', fontStyle: 'bold',
        stroke: '#231a1d', strokeThickness: 3,
      }).setOrigin(0.5, 1).setDepth(WORLD_DEPTH.health);
      monsterNameTexts.set(key, text);
    }
    return text;
  };
  const destroyMonsterNames = (): void => {
    for (const text of monsterNameTexts.values()) text.destroy();
    monsterNameTexts.clear();
  };
  const telegraphGraphics = scene.add.graphics().setDepth(WORLD_DEPTH.telegraph);
  const attackGraphics = scene.add.graphics().setDepth(WORLD_DEPTH.attack);
  let activeVisual: MapVisual | null = null;
  let activeEncounterKeys = new Set<string>();
  let previousEncounterKeys = new Set<string>();
  let previousEnvironmentKeys: ReadonlySet<string> = new Set();
  let followedPlayerId: WorldSnapshot['player']['id'] | null = null;
  let disposed = false;
  let activeLoadCancel: (() => void) | null = null;

  const requireImages = (keys: Iterable<string>): AssetImage[] => {
    const missing = [...new Set(keys)].filter((key) => !assets.images.has(key));
    if (missing.length > 0) {
      throw new RendererAssetError(`缺少資產 manifest key：${missing.join(', ')}。補齊對應資產與 manifest 後可重試。`, missing);
    }
    return [...new Set(keys)].map((key) => assets.images.get(key)!);
  };

  const resolveUrl = (url: string): string => {
    const base = typeof document === 'undefined' ? import.meta.url : document.baseURI;
    return new URL(url, base).href;
  };

  const removeTexture = (key: string): void => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    textureRegistrations!.delete(key);
    loadedImages.delete(key);
    ownedTextureKeys.delete(key);
    actorFootOffsets.delete(key);
    actorContentSizes.delete(key);
  };

  const measureActorFootOffsets = (asset: AssetImage): void => {
    if (!asset.key.startsWith('actor:') || actorFootOffsets.has(asset.key)) return;
    if (asset.metrics) {
      const { footOffsets, width, height } = asset.metrics;
      actorFootOffsets.set(asset.key, footOffsets);
      if (height > 0) actorContentSizes.set(asset.key, { width, height });
      return;
    }
    if (typeof document === 'undefined') {
      actorFootOffsets.set(asset.key, Array.from({ length: asset.columns * asset.rows }, () => 0));
      return;
    }

    const source = scene.textures.get(asset.key).getSourceImage() as CanvasImageSource & { width: number; height: number };
    const frameWidth = source.width / asset.columns;
    const frameHeight = source.height / asset.rows;
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
      throw new RendererAssetError(`無法檢查角色透明腳底：${asset.key}`, [asset.key]);
    }

    try {
      context.drawImage(source, 0, 0);
      const pixels = context.getImageData(0, 0, source.width, source.height).data;
      const offsets: number[] = [];
      let contentWidth = 0;
      let contentHeight = 0;
      for (let frame = 0; frame < asset.columns * asset.rows; frame += 1) {
        const frameX = (frame % asset.columns) * frameWidth;
        const frameY = Math.floor(frame / asset.columns) * frameHeight;
        let lastOpaqueRow = -1;
        for (let y = frameHeight - 1; y >= 0 && lastOpaqueRow < 0; y -= 1) {
          for (let x = 0; x < frameWidth; x += 1) {
            const alphaIndex = ((frameY + y) * source.width + frameX + x) * 4 + 3;
            if (pixels[alphaIndex]! > 0) {
              lastOpaqueRow = y;
              break;
            }
          }
        }
        offsets.push(actorFootOffset(asset.displayHeight, asset.pivotY, frameHeight, lastOpaqueRow));
        if (lastOpaqueRow >= 0) {
          let firstOpaqueRow = 0;
          let minX = frameWidth;
          let maxX = -1;
          for (let y = 0; y <= lastOpaqueRow; y += 1) {
            for (let x = 0; x < frameWidth; x += 1) {
              if (pixels[((frameY + y) * source.width + frameX + x) * 4 + 3]! > 0) {
                if (maxX < 0) firstOpaqueRow = y;
                minX = Math.min(minX, x);
                maxX = Math.max(maxX, x);
              }
            }
          }
          contentHeight = Math.max(contentHeight, (lastOpaqueRow - firstOpaqueRow + 1) * asset.displayHeight / frameHeight);
          contentWidth = Math.max(contentWidth, (maxX - minX + 1) * asset.displayWidth / frameWidth);
        }
      }
      actorFootOffsets.set(asset.key, offsets);
      if (contentHeight > 0) actorContentSizes.set(asset.key, { width: contentWidth, height: contentHeight });
    } catch (error) {
      throw new RendererAssetError(
        `無法讀取角色透明腳底：${asset.key}。確認圖片同源且可讀後重試。`,
        [asset.key],
      );
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  };

  const textureDisplayScale = (image: AssetImage): { x: number; y: number } => {
    const source = scene.textures.get(image.key).getSourceImage() as { width: number; height: number };
    return {
      x: image.displayWidth / (source.width / image.columns),
      y: image.displayHeight / (source.height / image.rows),
    };
  };

  const splitLoadedImage = (asset: AssetImage): void => {
    const texture = scene.textures.get(asset.key);
    const source = texture.getSourceImage() as { width?: number; height?: number };
    const width = source.width;
    const height = source.height;
    if (!width || !height || width % asset.columns !== 0 || height % asset.rows !== 0) {
      throw new RendererAssetError(
        `實際圖片尺寸 ${width ?? '?'}×${height ?? '?'} 無法依 ${asset.columns}×${asset.rows} 切格：${asset.key}。修正圖集或格數後可重試。`,
        [asset.key],
      );
    }
    const cellWidth = width / asset.columns;
    const cellHeight = height / asset.rows;
    for (let frame = 0; frame < asset.columns * asset.rows; frame += 1) {
      const x = (frame % asset.columns) * cellWidth;
      const y = Math.floor(frame / asset.columns) * cellHeight;
      texture.add(frameKey(asset.key, frame), 0, x, y, cellWidth, cellHeight);
    }
  };

  const loadImages = async (requested: AssetImage[], onProgress?: (progress: { completed: number; total: number }) => void): Promise<Set<string>> => {
    if (disposed) throw new RendererAssetError('Renderer 已 dispose，不能載入資產');
    const toLoad: AssetImage[] = [];
    for (const image of requested) {
      if (loadedImages.has(image.key)) continue;
      if (scene.textures.exists(image.key)) {
        const registration = textureRegistrations!.get(image.key);
        if (registration?.url === resolveUrl(image.url) && registration.columns === image.columns && registration.rows === image.rows) {
          loadedImages.add(image.key);
          ownedTextureKeys.add(image.key);
          measureActorFootOffsets(image);
          continue;
        }
        throw new RendererAssetError(`Phaser texture key 已由其他來源佔用：${image.key}`, [image.key]);
      }
      toLoad.push(image);
    }
    const newlyLoaded = new Set<string>();
    onProgress?.({ completed: 0, total: toLoad.length });
    if (toLoad.length === 0) return newlyLoaded;
    if (scene.load.isLoading()) throw new RendererAssetError('Phaser Scene Loader 正在處理其他載入；可稍後重試');

    await new Promise<void>((resolve, reject) => {
      const loadErrors: string[] = [];
      const completedKeys = new Set<string>();
      const requestedKeys = new Set(toLoad.map((image) => image.key));
      const onFileComplete = (key: string): void => {
        if (!requestedKeys.has(key)) return;
        completedKeys.add(key);
        onProgress?.({ completed: completedKeys.size, total: toLoad.length });
      };
      const clean = (): void => {
        scene.load.off(Phaser.Loader.Events.COMPLETE, onComplete);
        scene.load.off(Phaser.Loader.Events.FILE_LOAD_ERROR, onFileError);
        scene.load.off(Phaser.Loader.Events.FILE_COMPLETE, onFileComplete);
        activeLoadCancel = null;
      };
      const onComplete = (): void => {
        clean();
        if (loadErrors.length > 0) reject(new RendererAssetError(`資產載入失敗：${loadErrors.join(', ')}。確認 URL 與檔案後可重試。`, loadErrors));
        else resolve();
      };
      const onFileError = (file: Phaser.Loader.File): void => {
        loadErrors.push(file.key);
      };
      activeLoadCancel = (): void => {
        clean();
        reject(new RendererAssetError('Renderer dispose 時取消載入'));
      };
      scene.load.on(Phaser.Loader.Events.COMPLETE, onComplete);
      scene.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, onFileError);
      scene.load.on(Phaser.Loader.Events.FILE_COMPLETE, onFileComplete);
      try {
        for (const image of toLoad) {
          scene.load.image(image.key, resolveUrl(image.url), { responseType: 'blob', timeout: MAP_IMAGE_LOAD_TIMEOUT_MS });
        }
        scene.load.start();
      } catch (error) {
        clean();
        reject(error instanceof Error ? error : new RendererAssetError(String(error)));
      }
    }).then(() => {
      for (const image of toLoad) {
        if (!scene.textures.exists(image.key)) throw new RendererAssetError(`載入完成但找不到 Phaser texture：${image.key}。確認 URL 與檔案後可重試。`, [image.key]);
        splitLoadedImage(image);
        measureActorFootOffsets(image);
        newlyLoaded.add(image.key);
        loadedImages.add(image.key);
        ownedTextureKeys.add(image.key);
        textureRegistrations!.set(image.key, {
          url: resolveUrl(image.url),
          columns: image.columns,
          rows: image.rows,
        });
      }
    }).catch((error: unknown) => {
      for (const image of toLoad) {
        if (scene.textures.exists(image.key)) removeTexture(image.key);
      }
      throw error;
    });
    return newlyLoaded;
  };

  const setImageFrame = (sprite: Phaser.GameObjects.Sprite, image: AssetImage, frame: number): void => {
    const maxFrame = image.columns * image.rows - 1;
    const key = frameKey(image.key, Math.max(0, Math.min(frame, maxFrame)));
    if (appliedSpriteFrames.get(sprite) === key) return;
    appliedSpriteFrames.set(sprite, key);
    sprite.setTexture(image.key, key);
    sprite.setDisplaySize(image.displayWidth, image.displayHeight);
    sprite.setOrigin(image.pivotX, image.pivotY);
  };

  const addStaticSprite = (
    layer: Phaser.GameObjects.Container,
    imageKey: string,
    x: number,
    y: number,
  ): Phaser.GameObjects.Sprite => {
    const image = assets.images.get(imageKey)!;
    const sprite = scene.add.sprite(x, y, imageKey, frameKey(imageKey, 0));
    sprite.setDisplaySize(image.displayWidth, image.displayHeight).setOrigin(image.pivotX, image.pivotY);
    layer.add(sprite);
    return sprite;
  };

  const addTerrainPieces = (
    layer: Phaser.GameObjects.Container,
    imageKey: string,
    pieces: TerrainPiece[],
    frameWidth: number,
    frameHeight: number,
    columns: number,
  ): void => {
    const image = assets.images.get(imageKey)!;
    if (image.columns !== columns || image.rows !== 1
      || image.displayWidth !== frameWidth || image.displayHeight !== frameHeight) {
      throw new RendererAssetError(`Terrain atlas must have ${columns} ${frameWidth}x${frameHeight} display frames: ${imageKey}`, [imageKey]);
    }
    const scale = textureDisplayScale(image);
    for (const piece of pieces) {
      const sprite = scene.add.sprite(
        piece.x - piece.cropX, piece.y - piece.cropY, imageKey, frameKey(imageKey, piece.frame),
      ).setOrigin(0, 0).setDisplaySize(frameWidth, frameHeight);
      if (piece.cropX || piece.cropY || piece.width !== frameWidth || piece.height !== frameHeight) {
        sprite.setCrop(piece.cropX / scale.x, piece.cropY / scale.y, piece.width / scale.x, piece.height / scale.y);
      }
      layer.add(sprite);
    }
  };

  const destroyVisual = (visual: MapVisual): void => {
    for (const background of visual.backgrounds) background.destroy();
    for (const layer of visual.environmentLayers) layer.destroy(true);
  };

  const updateBackgroundPositions = (): void => {
    if (!activeVisual) return;
    const camera = scene.cameras.main;
    const worldWidth = camera.width / camera.zoom;
    const worldHeight = camera.height / camera.zoom;
    const backgroundPosition = fixedBackgroundPosition(camera);
    const themeScales = BACKGROUND_THEME_TILE_SCALE_Y[activeVisual.map.themeKey];
    activeVisual.backgrounds.forEach((background, index) => {
      const layer = BACKGROUND_LAYERS[index]!;
      const source = tileSpriteWithDisplayFrame(background);
      const themeScaleY = themeScales?.[layer.name] ?? 1;
      if (themeScaleY !== 1) {
        background.tilePositionY = tileSpriteBottomAnchoredTilePositionY(source, worldHeight);
      }
      // A wider-than-source viewport may reveal the fixed sky at the right edge; never repeat
      // a far/mid cluster to fill it.
      const sourceDisplayWidth = tileSpriteSourceDisplayWidth(source);
      const backgroundWidth = layer.name === 'sky' ? worldWidth : Math.min(worldWidth, sourceDisplayWidth);
      background.setPosition(backgroundPosition.x, backgroundPosition.y).setSize(backgroundWidth, worldHeight);
    });
  };

  const updateBackgroundParallax = (camera = scene.cameras.main, cameraScrollX = cameraWorldViewport(camera).x): void => {
    if (!activeVisual) return;
    const worldWidth = camera.width / camera.zoom;
    const maxCameraScrollX = Math.max(0, activeVisual.map.width - worldWidth);
    activeVisual.backgrounds.forEach((background, index) => {
      const layer = BACKGROUND_LAYERS[index]!;
      background.tilePositionX = tileSpriteParallaxTilePositionX(tileSpriteWithDisplayFrame(background), {
        cameraScrollX: parallaxMotion.scrollX(cameraScrollX),
        maxCameraScrollX,
        factor: layer.parallaxFactor,
        cameraZoom: camera.zoom,
      });
    });
  };

  const handleCameraFollowUpdate = (camera: Phaser.Cameras.Scene2D.Camera): void => {
    updateBackgroundParallax(camera);
  };
  const camera = scene.cameras.main;
  camera.on(Phaser.Cameras.Scene2D.Events.FOLLOW_UPDATE, handleCameraFollowUpdate);

  const buildMapVisual = (map: MapDef): MapVisual => {
    const terrain = terrainStyle(map);
    const backgrounds: Phaser.GameObjects.TileSprite[] = [];
    const layers = [
      scene.add.container(0, 0).setDepth(WORLD_DEPTH.terrain),
      scene.add.container(0, 0).setDepth(WORLD_DEPTH.foreground),
      scene.add.container(0, 0).setDepth(WORLD_DEPTH.effect),
    ];
    const terrainLayer = layers[0]!;
    const foregroundLayer = layers[1]!;
    const effectLayer = layers[2]!;
    const decorationKey = terrainDecorationKey(map);
    if (decorationKey) {
      const decorations = scene.add.container(0, 0).setDepth(WORLD_DEPTH.terrain - 1);
      layers.push(decorations);
    }
    const environmentTextureKeys = new Set<string>();
    const portalVisuals: MapVisual['portalVisuals'] = new Map();
    const npcSprites: MapVisual['npcSprites'] = new Map();

    try {
    if (decorationKey) {
      addTerrainPieces(layers[3]!, decorationKey, terrainDecorationPieces(map), 64, 64, 4);
      environmentTextureKeys.add(decorationKey);
    }
    for (const { name, depth } of BACKGROUND_LAYERS) {
      const key = backgroundImageKey(map, name);
      const image = assets.images.get(key)!;
      const background = scene.add.tileSprite(0, 0, BASE_WIDTH, BASE_HEIGHT, key).setOrigin(0, 0).setDepth(depth);
      background.setScrollFactor(0);
      const scale = textureDisplayScale(image);
      const themeScaleY = BACKGROUND_THEME_TILE_SCALE_Y[map.themeKey]?.[name] ?? 1;
      background.setTileScale(scale.x, scale.y * themeScaleY);
      if (themeScaleY !== 1) {
        background.tilePositionY = tileSpriteBottomAnchoredTilePositionY(tileSpriteWithDisplayFrame(background), background.height);
      }
      backgrounds.push(background);
      environmentTextureKeys.add(key);
    }
    const atmosphere = MAP_ATMOSPHERE[map.id];
    if (atmosphere) {
      const wash = scene.add.container(0, 0).setDepth(WORLD_DEPTH.mid + 0.5).setScrollFactor(0);
      wash.add(scene.add.rectangle(-BASE_WIDTH, -BASE_HEIGHT, BASE_WIDTH * 3, BASE_HEIGHT * 3, atmosphere.color, atmosphere.alpha).setOrigin(0, 0));
      layers.push(wash);
    }

    for (const foothold of map.footholds) {
      if (foothold.dropThrough && terrain.segmented) {
        addTerrainPieces(terrainLayer, terrain.platformKey, themedPlatformPieces(foothold),
          THEMED_PLATFORM_WIDTH, THEMED_PLATFORM_HEIGHT, 5);
        environmentTextureKeys.add(terrain.platformKey);
        continue;
      }
      const isSlope = foothold.y1 !== foothold.y2;
      const key = foothold.dropThrough
        ? 'env:tile-platform'
        : isSlope ? 'env:tile-slope' : terrain.groundKey;
      const image = assets.images.get(key)!;
      if (key === terrain.groundKey) {
        if (image.displayWidth <= GROUND_TILE_OVERLAP) {
          throw new RendererAssetError(`Ground tile display width must exceed its ${GROUND_TILE_OVERLAP}px overlap`, [key]);
        }
        for (const position of groundTilePositions(foothold, image.displayWidth, GROUND_TILE_OVERLAP)) {
          const tile = scene.add.sprite(position.x, position.y, key, frameKey(key, 0));
          tile.setDisplaySize(image.displayWidth, image.displayHeight).setOrigin(0, 0);
          terrainLayer.add(tile);
        }
      } else if (key === 'env:tile-platform') {
        if (image.displayWidth !== PLATFORM_TILE_DISPLAY_WIDTH || image.displayHeight !== PLATFORM_TILE_DISPLAY_HEIGHT) {
          throw new RendererAssetError(
            `Platform tile display size must be ${PLATFORM_TILE_DISPLAY_WIDTH}x${PLATFORM_TILE_DISPLAY_HEIGHT}`,
            [key],
          );
        }
        for (const position of platformTilePositions(foothold)) {
          const tile = scene.add.sprite(position.x, position.y, key, frameKey(key, 0));
          tile.setDisplaySize(image.displayWidth, image.displayHeight).setOrigin(0, 0);
          terrainLayer.add(tile);
        }
      } else {
        const geometry = segmentTileGeometry(foothold, image.displayHeight);
        const tile = scene.add.tileSprite(
          geometry.x,
          geometry.y,
          geometry.width,
          geometry.height,
          key,
        );
        const scale = textureDisplayScale(image);
        tile.setOrigin(geometry.originX, geometry.originY)
          .setRotation(geometry.rotation)
          .setTileScale(scale.x, scale.y);
        terrainLayer.add(tile);
      }
      environmentTextureKeys.add(key);
    }
    for (const ladder of map.ladders) {
      if (terrain.segmented) {
        addTerrainPieces(terrainLayer, terrain.climbKey, themedClimbPieces(ladder),
          THEMED_CLIMB_SIZE, THEMED_CLIMB_SIZE, 3);
        environmentTextureKeys.add(terrain.climbKey);
        continue;
      }
      const image = assets.images.get('env:ladder')!;
      const geometry = ladderSpriteGeometry(ladder, image.displayWidth);
      if (geometry.height <= 0) throw new RendererAssetError(`Ladder 高度必須為正：${ladder.id}`, ['env:ladder']);
      const sprite = addStaticSprite(terrainLayer, 'env:ladder', geometry.x, geometry.y);
      sprite.setOrigin(geometry.originX, geometry.originY).setDisplaySize(geometry.width, geometry.height);
      environmentTextureKeys.add('env:ladder');
    }
    for (const portal of map.portals) {
      const anchor = portalFootAnchor(portal);
      const sprite = addStaticSprite(terrainLayer, 'env:portal', anchor.x, anchor.y).setOrigin(anchor.originX, anchor.originY);
      const portalImage = assets.images.get('env:portal')!;
      const labelY = anchor.y - portalImage.displayHeight - 8;
      let label: Phaser.GameObjects.Text | undefined;
      const destination = catalog.world.maps[portal.targetMapId];
      if (destination) {
        label = scene.add.text(
          anchor.x,
          labelY,
          `前往${destination.name}`,
          {
            resolution: WORLD_TEXT_RESOLUTION,
            color: '#fff4d4',
            fontFamily: 'system-ui, sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            stroke: '#27323a',
            strokeThickness: 3,
          },
        ).setOrigin(0.5, 1);
        const halfWidth = label.width / 2;
        label.x = Math.max(halfWidth + 8, Math.min(anchor.x, map.width - halfWidth - 8));
        foregroundLayer.add(label);
        label.setDepth(anchor.y + 0.1);
      }
      portalVisuals.set(portal.id, { sprite, label, labelY, markerY: labelY - 30 });
      environmentTextureKeys.add('env:portal');
    }
    for (const placement of map.npcs) {
      const npc = catalog.world.npcs[placement.npcId];
      if (!npc) continue;
      const image = assets.images.get(npc.actorKey)!;
      const nameGeometry = npcNameGeometry(placement, image.displayHeight);
      const text = scene.add.text(nameGeometry.x, nameGeometry.y, npc.name, {
        resolution: WORLD_TEXT_RESOLUTION,
        color: '#fff4d4',
        fontFamily: 'system-ui, sans-serif',
        fontSize: '14px',
        stroke: '#27323a',
        strokeThickness: 3,
      }).setOrigin(nameGeometry.originX, nameGeometry.originY).setVisible(false);
      foregroundLayer.add(text);
      npcSprites.set(placement.npcId, { imageKey: npc.actorKey, nameText: text });
      text.setDepth(placement.y + 0.1);
    }
    void effectLayer;
    return { map, backgrounds, environmentLayers: layers, environmentTextureKeys, portalVisuals, npcSprites };
    } catch (error) {
      for (const background of backgrounds) background.destroy();
      for (const layer of layers) layer.destroy(true);
      throw error;
    }
  };

  const actorAnimationStart = (key: string, animationKey: string, nowMs: number, startedAtMs?: number): number => {
    const previous = actorAnimationClocks.get(key);
    const start = startedAtMs ?? (previous?.animationKey === animationKey ? previous.startedAtMs : nowMs);
    if (previous?.animationKey !== animationKey || previous.startedAtMs !== start) {
      actorAnimationClocks.set(key, { animationKey, startedAtMs: start });
    }
    return start;
  };

  const setActorDepth = (actor: Phaser.GameObjects.Sprite | Phaser.GameObjects.Text, depth: number): void => {
    if (actor.depth === depth) return;
    actor.setDepth(depth);
    actorOrderDirty = true;
  };

  const showWorldObject = (visual: FrameVisual): void => {
    if (!visual.visible) visual.setVisible(true).setActive(true);
    drawnWorldObjects.add(visual);
  };

  const drawActor = (
    key: string,
    imageKey: string,
    animationKey: string,
    position: Vec2,
    facing: -1 | 1,
    nowMs: number,
    startedAtMs?: number,
    totalDurationMs?: number,
    frameOverride?: number,
    depth = position.y,
  ): DrawnActor => {
    const image = assets.images.get(imageKey);
    if (!image) throw new RendererAssetError(`Snapshot 引用未載入角色圖：${imageKey}`, [imageKey]);
    let sprite = actorSprites.get(key);
    if (!sprite) {
      sprite = scene.add.sprite(position.x, position.y, imageKey, frameKey(imageKey, 0));
      actorsLayer.add(sprite);
      actorOrderDirty = true;
      actorSprites.set(key, sprite);
    }
    let frame = frameOverride ?? 0;
    if (animationKey) {
      const animationStartedAtMs = actorAnimationStart(key, animationKey, nowMs, startedAtMs);
      if (frameOverride === undefined) {
        frame = pickAnimationFrame(animationFor(assets, imageKey, animationKey), nowMs, animationStartedAtMs, totalDurationMs);
      }
    }
    const footOffsetY = imageKey.startsWith('actor:') ? actorFootOffsets.get(imageKey)?.[frame] ?? 0 : 0;
    setImageFrame(sprite, image, frame);
    sprite.setPosition(position.x, position.y + footOffsetY).setFlipX(facing < 0);
    setActorDepth(sprite, depth);
    showWorldObject(sprite);
    return { sprite, frame, footOffsetY };
  };

  const drawEquipment = (
    slot: 'weapon' | 'hat',
    itemId: Id | null,
    position: Vec2,
    facing: -1 | 1,
    depth: number,
    rotation = 0,
  ): void => {
    if (!itemId) return;
    const item = catalog.rules.items[itemId];
    const image = item?.visualKey ? assets.images.get(item.visualKey) : undefined;
    if (!image) return;
    let sprite = gearSprites.get(slot);
    if (!sprite) {
      sprite = scene.add.sprite(position.x, position.y, image.key, frameKey(image.key, 0));
      actorsLayer.add(sprite);
      actorOrderDirty = true;
      gearSprites.set(slot, sprite);
    }
    setImageFrame(sprite, image, 0);
    sprite
      // flipX mirrors the texture inside its frame but keeps the origin, so mirror the
      // pivot too; otherwise off-centre grips (swords) detach from the hand facing left.
      .setOrigin(facing < 0 ? 1 - image.pivotX : image.pivotX, image.pivotY)
      .setPosition(position.x, position.y)
      .setFlipX(facing < 0)
      .setRotation(rotation);
    setActorDepth(sprite, depth + 0.05);
    showWorldObject(sprite);
  };

  const drawSnapshot = (snapshot: WorldSnapshot): void => {
    if (!activeVisual) throw new RendererAssetError('請先成功呼叫 loadMap(map)');
    if (snapshot.mapId !== activeVisual.map.id) throw new RendererAssetError(`Snapshot mapId ${snapshot.mapId} 與已載入地圖 ${activeVisual.map.id} 不一致`);

    drawnWorldObjects.clear();
    hpGraphics.clear();
    steleGlowGraphics.clear();
    guidanceGraphics.clear();
    const trackedId = snapshot.trackedQuestId ?? null;
    if (questGuide?.views !== snapshot.questViews || questGuide.trackedId !== trackedId || questGuide.mapId !== snapshot.mapId) {
      const quest = selectTrackerQuest(snapshot.questViews, trackedId);
      const steleQuest = snapshot.questViews.find(({ questId }) => questId === 'q17');
      const tunedSteles = steleQuest?.status === 'claimed' ? STELE_NPC_IDS : new Set(steleQuest?.objectives
        .filter(({ type, current, required }) => type === 'inspect' && current >= required)
        .map(({ targetId }) => targetId));
      const npcStatus = quest?.status === 'available' || quest?.status === 'ready' ? quest.status : undefined;
      const targets = questTargets(quest, catalog, { includeReachAlternatives: true });
      const climbRoutes = questLadderRoutes(activeVisual.map, catalog.rules.movement, targets);
      questGuide = { views: snapshot.questViews, trackedId, targets, npcStatus,
        mapId: snapshot.mapId, climbRoutes, markers: questMarkerStates(snapshot.questViews, catalog.world.quests), tunedSteles };
    }
    const { targets, markers, tunedSteles, npcStatus } = questGuide;
    attacksBySource.clear();
    for (const attack of snapshot.attacks) attacksBySource.set(attack.sourceId, attack);
    telegraphGraphics.clear();
    attackGraphics.clear();
    if (snapshot.smoke && snapshot.nowMs < snapshot.smoke.expiresAtMs) {
      const {x,y}=snapshot.smoke.position;
      attackGraphics.fillStyle(0x9c83bd,.15).fillEllipse(x,y-30,210,80);
      attackGraphics.lineStyle(2,0xc6b0e8,.65).strokeEllipse(x,y-30,210,80);
      for(let i=0;i<5;i++) attackGraphics.fillStyle(0xb3a3c7,.1).fillCircle(x-75+i*38,y-32-Math.sin(snapshot.nowMs/260+i)*8,24);
    }
    if (snapshot.player.rhythmStacks) {
      for(let i=0;i<3;i++) attackGraphics.fillStyle(i<snapshot.player.rhythmStacks?0xffd56b:0x675877,.95)
        .fillCircle(snapshot.player.movement.position.x-10+i*10,snapshot.player.movement.position.y-83,3);
    }
    for (const id of snapshot.poisonedIds ?? []) {
      const target = snapshot.monsters.find((monster) => monster.id === id && monster.hp > 0);
      if (target) attackGraphics.fillStyle(0x9edb78,.8).fillCircle(target.movement.position.x,
        target.movement.position.y-target.height-8+Math.sin(snapshot.nowMs/160)*3,3);
    }
    for (const label of dropLabels.values()) label.setVisible(false);

    const basePlayerKey = actorImageKey(snapshot.player.visual.body, catalog);
    const playerAttack = attacksBySource.get(snapshot.player.id);
    const bowSkill = playerAttack ? catalog.rules.skills[playerAttack.skillId] : undefined;
    const casting = Boolean(playerAttack && (bowSkill?.requiredJob === 'mage' || bowSkill?.id === 'wand-basic')
      && snapshot.player.hp > 0 && snapshot.player.movement.knockbackUntilMs <= snapshot.nowMs);
    const stabbing = Boolean(playerAttack && (bowSkill?.requiredJob === 'rogue' || bowSkill?.id === 'dagger-basic')
      && snapshot.player.hp > 0 && snapshot.player.movement.knockbackUntilMs <= snapshot.nowMs);
    const shooting = Boolean(!casting && !stabbing && bowSkill?.projectile && playerAttack && snapshot.player.hp > 0
      && snapshot.player.movement.knockbackUntilMs <= snapshot.nowMs);
    const outfit = basePlayerKey.slice('actor:hero-'.length) as HeroAnchorOutfit;
    const playerFacing = shooting || casting || stabbing ? playerAttack!.facing : snapshot.player.movement.facing;
    const playerKey = stabbing ? `actor:rogue-${outfit}` : casting ? `actor:mage-${outfit}` : shooting ? `actor:archer-${outfit}` : basePlayerKey;
    const shootFrame = (shooting || casting || stabbing) && playerAttack && bowSkill
      ? archeryFrame(snapshot.nowMs - playerAttack.startedAtMs, bowSkill.windupMs, bowSkill.projectile?.shotOffsetsMs ?? [0]) : undefined;
    const playerAnimation = selectHeroAnimation(
      snapshot.player.movement,
      snapshot.player.hp,
      snapshot.nowMs,
      playerAttack !== undefined,
      snapshot.player.animationKey,
    );
    const jumpAnimation = playerAnimation === 'jump' ? animationFor(assets, playerKey, 'jump') : undefined;
    const jumpFrame = jumpAnimation?.frames.length && playerAnimation === 'jump'
      ? jumpAnimation.frames[snapshot.player.movement.velocity.y < 0 ? 0 : 1]
      : undefined;
    const playerAnimationStartedAt = playerAnimation === 'attack' ? playerAttack?.startedAtMs : undefined;
    const playerAnimationDuration = playerAnimation === 'attack' && playerAttack
      ? skillDuration(playerAttack, catalog)
      : undefined;
    const playerPosition = snapshot.player.movement.position;
    const boss = activeVisual.map.boss
      ? snapshot.monsters.find(({ monsterId }) => isBossMonster(monsterId))
      : undefined;
    // Keep the hero and equipment in front of the boss when their sprites overlap.
    const playerDepth = boss ? Math.max(playerPosition.y, boss.movement.position.y + 0.2) : playerPosition.y;
    const drawnPlayer = drawActor(
      'player',
      playerKey,
      playerAnimation,
      playerPosition,
      playerFacing,
      snapshot.nowMs,
      playerAnimationStartedAt,
      playerAnimationDuration,
      shootFrame ?? jumpFrame,
      playerDepth,
    );
    const playerSprite = drawnPlayer.sprite;
    if (followedPlayerId !== snapshot.player.id) {
      camera.startFollow(playerSprite, true, 0.12, 0.12);
      followedPlayerId = snapshot.player.id;
    }
    if (heroAnchors) {
      const heroImage = assets.images.get(playerKey)!;
      const heroAnimation = animationFor(assets, playerKey, playerAnimation);
      const animationFrame = Math.max(0, heroAnimation?.frames.indexOf(drawnPlayer.frame) ?? 0);
      const anchorFrame = stabbing && shootFrame !== undefined && heroAnchors.dagger
        ? heroAnchors.dagger.cast[outfit][shootFrame]!
        : casting && shootFrame !== undefined && heroAnchors.casting
        ? heroAnchors.casting.cast[outfit][shootFrame]!
        : shooting && shootFrame !== undefined && heroAnchors.archery
        ? heroAnchors.archery.shoot[outfit][shootFrame]!
        : heroAnchors.heroes[outfit][playerAnimation][animationFrame]!;
      const worldAnchor = (point: typeof anchorFrame.head | typeof anchorFrame.hand): Vec2 =>
        heroAnchorPosition(
          snapshot.player.movement.position,
          heroImage,
          point,
          heroAnchors.coordinateSpace,
          playerFacing,
          drawnPlayer.footOffsetY,
        );
      const hand = worldAnchor(anchorFrame.hand);
      const head = worldAnchor(anchorFrame.head);
      drawEquipment(
        'weapon',
        snapshot.player.visual.weapon,
        hand,
        playerFacing,
        playerSprite.depth,
        catalog.rules.items[snapshot.player.visual.weapon ?? '']?.allowedJobs?.includes('mage') ? 0
        : !shooting && catalog.rules.items[snapshot.player.visual.weapon ?? '']?.allowedJobs?.includes('archer')
          ? playerFacing * Math.PI / 2 : heroAnchorRotation(anchorFrame.hand.rotationDeg, playerFacing) * Math.PI / 180,
      );
      drawEquipment('hat', snapshot.player.visual.hat, head, playerFacing, playerSprite.depth);
      // A nocked shaft ends at the same muzzle used by the simulation; release removes it.
      if (shooting && shootFrame !== undefined && shootFrame < 2) {
        const muzzle = archerMuzzle(snapshot.player.movement.position, playerFacing);
        const rear = 'rearHand' in anchorFrame ? worldAnchor(anchorFrame.rearHand as { x: number; y: number }) : hand;
        attackGraphics.lineStyle(1, 0xf2d99b, .9).beginPath().moveTo(rear.x, muzzle.y)
          .lineTo(muzzle.x, muzzle.y).strokePath();
      }
    }
    if (snapshot.player.aimReady) {
      const muzzle = archerMuzzle(snapshot.player.movement.position, playerFacing);
      attackGraphics.lineStyle(1.5, 0xcfeaa0, .85).strokeCircle(muzzle.x, muzzle.y, 6);
    }
    if (playerAttack?.skillId === 'archer-retreat-shot') {
      const p = snapshot.player.movement.position;
      attackGraphics.lineStyle(2, 0x9fd8c6, .5).beginPath().moveTo(p.x + playerFacing * 18, p.y - 8)
        .lineTo(p.x + playerFacing * 40, p.y - 8).strokePath();
    }
    if (casting && playerAttack && bowSkill) {
      const age = snapshot.nowMs - playerAttack.startedAtMs;
      const p = snapshot.player.movement.position;
      if (age < bowSkill.windupMs) attackGraphics.lineStyle(1.5,0x91cfef,.65)
        .strokeCircle(p.x + playerFacing*22,p.y-32,3+5*Math.min(1,age/Math.max(1,bowSkill.windupMs)));
      if ((playerAttack.skillId === 'mage-frost-ring' || playerAttack.skillId === 'elementalist-nova') && age >= bowSkill.windupMs && age < bowSkill.windupMs+350) {
        const progress=(age-bowSkill.windupMs)/350;
        attackGraphics.lineStyle(3,0xa8e7ef,.75*(1-progress)).strokeCircle(playerAttack.origin.x,playerAttack.origin.y-24,bowSkill.reach*Math.min(1,.3+progress*2));
        attackGraphics.lineStyle(1,0xd6f5ff,.6*(1-progress)).strokeCircle(playerAttack.origin.x,playerAttack.origin.y-24,(bowSkill.reach-10)*Math.min(1,.3+progress*2));
      }
      if (playerAttack.skillId === 'mage-blink' && age >=100) {
        attackGraphics.lineStyle(3,0xa1e3ed,.6*Math.max(0,1-(age-100)/250)).beginPath()
          .moveTo(playerAttack.origin.x,playerAttack.origin.y-28).lineTo(p.x,p.y-28).strokePath();
      }
    }
    // Flicker through the post-hit grace period so the player can see they can't be hit again yet.
    const graceLeftMs = (snapshot.player.invulnerableUntilMs ?? 0) - snapshot.nowMs;
    const heroAlpha = snapshot.player.hp > 0 && graceLeftMs > 0 && Math.floor(graceLeftMs / 100) % 2 === 0 ? 0.35 : 1;
    playerSprite.setAlpha(heroAlpha);
    for (const sprite of gearSprites.values()) sprite.setAlpha(heroAlpha);
    const viewport = cameraWorldViewport(camera);
    const margin = 180;
    const left = viewport.x - margin;
    const top = viewport.y - margin;
    const right = viewport.x + viewport.width + margin;
    const bottom = viewport.y + viewport.height + margin;
    const isInViewport = ({ x, y }: Vec2): boolean => x >= left && x <= right && y >= top && y <= bottom;
    const occupiedLabels: CombatLabelBounds[] = [];
    const heroFeet = snapshot.player.movement.position;
    let heroInWarning = false;
    for (const telegraph of snapshot.telegraphs) {
      const source = snapshot.monsters.find((monster) => monster.id === telegraph.sourceId);
      const bossTelegraph = source ? isBossMonster(source.monsterId) : false;
      const cue = telegraphCueGeometry(telegraph, snapshot.nowMs, source?.lastAttackAtMs, bossTelegraph);
      if (!cue) continue;
      heroInWarning ||= snapshot.player.hp > 0 && bodyOverlapsTelegraph(heroFeet, catalog.rules.movement, cue.rect);
      const { x, y, width, height } = cue.rect;
      if (x + width < left || x > right || y + height < top || y > bottom) continue;
      const fillColor = bossTelegraph ? 0xd94442 : 0xef6459;
      const borderColor = bossTelegraph ? 0xffd071 : 0xff8a73;
      telegraphGraphics.fillStyle(fillColor, cue.fillAlpha).fillRect(x, y, width, height);
      telegraphGraphics.lineStyle(cue.borderWidth + 3, 0x2b1e25, .84).strokeRect(x, y, width, height);
      telegraphGraphics.lineStyle(cue.borderWidth, borderColor, cue.borderAlpha).strokeRect(x, y, width, height);
      if (cue.progressWidth !== null && cue.progressWidth > 0) {
        telegraphGraphics.fillStyle(borderColor, cue.borderAlpha).fillRect(x, y, cue.progressWidth, Math.min(4, height));
      }
    }
    if (heroInWarning) {
      const { x } = heroFeet;
      const y = heroFeet.y - playerSprite.displayHeight - 15;
      occupiedLabels.push({ x: x - 15, y: y - 13, width: 30, height: 25 });
      telegraphGraphics.fillStyle(0x40291d, .96).fillTriangle(x, y - 11, x + 13, y + 10, x - 13, y + 10);
      telegraphGraphics.lineStyle(2, 0xffe394, 1).strokeTriangle(x, y - 11, x + 13, y + 10, x - 13, y + 10);
      telegraphGraphics.fillStyle(0xffe394, 1).fillRect(x - 1.5, y - 3, 3, 7).fillCircle(x, y + 7, 1.5);
    }
    visibleQuestTargets.clear();
    nearestQuestTargets.clear();
    let mentorEdge: Pick<QuestEdgeTarget, 'label' | 'cue'> | undefined;
    let healerEdge: Pick<QuestEdgeTarget, 'label' | 'cue'> | undefined;
    const lowHealth = isLowHealth(snapshot.player.hp, snapshot.player.maxHp);
    const healerNeeded = activeVisual.map.safe && (lowHealth || snapshot.player.lowMageMana === true);
    let visibleQuestDrop = false;
    const guideTarget = (kind: QuestTargetKind, id: string, label: string, imageKey: string, point: Vec2, marker = point): boolean => {
      const targetKey = kind + ':' + id;
      const edge = questEdgeCue(point, viewport, snapshot);
      if (!edge) {
        visibleQuestTargets.add(targetKey);
        visibleQuestDrop ||= kind === 'item';
        drawQuestCue(guidanceGraphics, kind, marker.x, marker.y, undefined, npcStatus);
        return true;
      }
      const distance = vectorDistanceSquared(point, snapshot.player.movement.position);
      const nearest = nearestQuestTargets.get(targetKey);
      if (!nearest || distance < nearest.distance) nearestQuestTargets.set(targetKey, { kind, targetKey, label, imageKey, cue: edge, distance });
      return false;
    };
    const contextKey = snapshot.contextTargetKey;
    const pickupKey = snapshot.contextPickupKey ?? contextKey;
    const pickupFocus = pickupKey?.startsWith('pickup:') ? pickupKey.slice('pickup:'.length) : null;
    const npcIdleStartedAtMs = activeVisual.npcIdleStartedAtMs ??= snapshot.nowMs;
    const markerImage = assets.images.get('marker:quest')!;
    for (const placement of activeVisual.map.npcs) {
      const npc = catalog.world.npcs[placement.npcId];
      const npcVisual = activeVisual.npcSprites.get(placement.npcId);
      if (!npc || !npcVisual) continue;
      const image = assets.images.get(npcVisual.imageKey)!;
      const markerGeometry = questMarkerGeometry(placement, image.displayHeight, markerImage.displayHeight);
      const questTarget = targets.npcs.has(placement.npcId);
      const isMentor = placement.npcId === snapshot.specializationMentorId;
      const healerGuide = npc.role === 'healer' && healerNeeded;
      const serviceLabel = healerGuide && !lowHealth ? npc.name + ' · 補充 MP' : npc.name;
      const inViewport = isInViewport(placement);
      const questState = markers.get(placement.npcId);
      const name = npcVisual.nameText;
      let profileOffsetY = 0;
      if (inViewport) {
        const questLabel = questState === 'ready' ? '  ✓ 可交付' : questState === 'available' ? '  ! 可接取' : '';
        const label = serviceLabel + questLabel;
        const color = questState === 'ready' ? '#c7f8c5' : '#fff4d4';
        if (name.text !== label) name.setText(label);
        if (name.style.color !== color) name.setColor(color);
        const anchor = npcNameGeometry(placement, image.displayHeight);
        const naturalBounds = {
          x: anchor.x - name.width * anchor.originX, y: anchor.y - name.height * anchor.originY,
          width: name.width, height: name.height,
        };
        const baseY = combatTrialActions.has(placement.npcId)
          ? trainingLabelY(naturalBounds, occupiedLabels, viewport, snapshot.rightHudBounds) : naturalBounds.y;
        const y = combatLabelYAboveHud({ ...naturalBounds, y: baseY }, occupiedLabels, viewport, snapshot.profileHudBounds);
        profileOffsetY = y - baseY;
        const nameY = y + name.height * anchor.originY;
        if (name.y !== nameY) name.setY(nameY);
      }
      const markerY = markerGeometry.y + profileOffsetY;
      let questMarkerVisible = false;
      if (questTarget) {
        if (npc.actorKey === INSPECTION_ACTOR_KEY) {
          const point = { x: placement.x, y: placement.y - image.displayHeight * .34 };
          const offset = image.displayWidth / 2 + 10;
          const beside = point.x + offset > viewport.x + viewport.width - 16 ? point.x - offset : point.x + offset;
          questMarkerVisible = guideTarget('inspect', placement.npcId, npc.name, npcVisual.imageKey, point, { x: beside, y: point.y + profileOffsetY });
        } else {
          questMarkerVisible = guideTarget(combatTrialActions.has(placement.npcId) ? 'monster' : 'npc', placement.npcId,
            npc.name, npcVisual.imageKey, markerGeometry, { x: markerGeometry.x, y: markerY });
        }
      }
      if ((isMentor || healerGuide) && !questTarget) {
        const cue = questEdgeCue(markerGeometry, viewport, snapshot);
        if (cue) {
          if (isMentor) mentorEdge = { label: npc.name, cue };
          else healerEdge = { label: serviceLabel, cue };
        }
      }
      if (!inViewport) continue;
      const npcKey = 'npc:' + placement.npcId;
      drawActor(npcKey, npcVisual.imageKey, `npc:${npc.id}:idle`, placement, 1, snapshot.nowMs, npcIdleStartedAtMs);
      if (STELE_NPC_IDS.has(placement.npcId) && tunedSteles.has(placement.npcId)) {
        const glowY = placement.y - image.displayHeight * 0.58;
        steleGlowGraphics.fillStyle(0xffd979, 0.2).fillCircle(placement.x, glowY, 16);
        steleGlowGraphics.lineStyle(2, 0xffe9a8, 0.72).strokeCircle(placement.x, glowY, 16);
      }
      if (npcKey === contextKey) drawContextFocus(guidanceGraphics, placement, 46);
      if (!questTarget || questMarkerVisible) {
        showWorldObject(name);
        occupiedLabels.push(name.getBounds());
      }
      const showMarker = !questTarget && questState !== undefined;
      if (showMarker) drawQuestCue(guidanceGraphics, 'npc', markerGeometry.x, markerY, undefined, questState);
      const offset = questTarget || showMarker ? 24 : 0;
      const markerX = markerGeometry.x + offset;
      if (isMentor && !mentorEdge) {
        drawSpecializationCue(guidanceGraphics, markerX, markerY);
      } else if (npc.role === 'merchant' || npc.role === 'healer') {
        drawServiceCue(guidanceGraphics, npc.role, markerX, markerY);
      }
    }
    for (const monster of snapshot.monsters) {
      const definition = catalog.rules.monsters[monster.monsterId];
      if (!definition) continue;
      const attack = attacksBySource.get(monster.id);
      const animationKey = selectMonsterAnimation(monster, snapshot.nowMs, attack !== undefined);
      const dead = monster.mode === 'dead' || monster.movement.mode === 'dead';
      const monsterIsAttacking = animationKey.endsWith(':attack') || animationKey.endsWith(':attack-sweep');
      const key = `monster:${monster.spawnId}`;
      const position = monster.movement.position;
      const startedAtMs = dead ? monster.deadAtMs ?? snapshot.nowMs : monsterIsAttacking ? attack?.startedAtMs : undefined;
      if (!isInViewport(position)) {
        actorAnimationStart(key, animationKey, snapshot.nowMs, startedAtMs);
        if (!dead && isQuestMonsterTarget(targets, snapshot.mapId, monster.monsterId)) {
          guideTarget('monster', monster.monsterId, definition.name, definition.actorKey, { x: position.x, y: position.y - monster.height - 28 });
        }
        continue;
      }
      const isNamedBoss = activeVisual.map.boss && isBossMonster(monster.monsterId);
      drawActor(
        key,
        definition.actorKey,
        animationKey,
        position,
        monster.movement.facing,
        snapshot.nowMs,
        startedAtMs,
        // These four-frame attacks use authored frame times so the active pose matches the 100 ms hit window.
        monsterIsAttacking && attack && !AUTHORED_ATTACK_FRAME_MONSTER_IDS.has(monster.monsterId)
          ? skillDuration(attack, catalog)
          : undefined,
      );
      if (monster.monsterId === 'ruins-bell-keeper' && monster.mode === 'phase-transition') {
        const glowY = monster.movement.position.y - (actorContentSizes.get(definition.actorKey)?.height ?? definition.height) * 0.55;
        steleGlowGraphics.fillStyle(0x81d8d5, 0.14).fillCircle(monster.movement.position.x, glowY, 34);
        steleGlowGraphics.lineStyle(2, 0xd0f6e7, 0.64).strokeCircle(monster.movement.position.x, glowY, 36);
      }
      if (!dead) {
        const image = assets.images.get(definition.actorKey);
        const content = actorContentSizes.get(definition.actorKey);
        const bar = monsterHealthBarGeometry(
          monster.movement.position,
          monster.hp,
          definition.maxHp,
          content?.width ?? image?.displayWidth ?? Math.max(monster.width, definition.width),
          content?.height ?? image?.displayHeight ?? Math.max(monster.height, definition.height),
          isNamedBoss,
        );
        const questMonster = isQuestMonsterTarget(targets, snapshot.mapId, monster.monsterId);
        const markerAnchor = { x: bar.x + bar.width / 2, y: bar.y + bar.height / 2 };
        const showName = isNamedBoss || Math.abs(position.x - heroFeet.x) <= MONSTER_NAME_RANGE_PX
          || (questMonster && !questEdgeCue(markerAnchor, viewport));
        const nameText = isNamedBoss ? bossNameText : showName ? monsterNameText(monster.spawnId) : null;
        const nameGap = isNamedBoss ? 3 : 2;
        if (nameText) {
          const label = `${definition.name}${isNamedBoss ? '  ' : ' '}Lv.${definition.level}`;
          if (nameText.text !== label) nameText.setText(label);
        }
        const nameHeight = nameText ? nameText.height + nameGap : 0;
        const width = Math.max(bar.width + (questMonster ? 48 : 0), nameText?.width ?? 0);
        const bounds = {
          x: markerAnchor.x - width / 2, y: bar.y - nameHeight, width, height: nameHeight + bar.height,
        };
        const labelY = monsterLabelY(bounds, occupiedLabels, viewport, position.y,
          isNamedBoss ? undefined : snapshot.rightHudBounds, isNamedBoss ? undefined : snapshot.profileHudBounds);
        const lift = bounds.y - labelY;
        occupiedLabels.push({ ...bounds, y: labelY });
        bar.y -= lift;
        bar.fillY -= lift;
        hpGraphics.fillStyle(0x261f2a, 0.88).fillRect(bar.x - 1, bar.y - 1, bar.width + 2, bar.height + 2);
        hpGraphics.fillStyle(0x342e32, 0.95).fillRect(bar.x, bar.y, bar.width, bar.height);
        hpGraphics.fillStyle(bar.ratio > 0.35 ? 0x76c36d : 0xe2625c, 1)
          .fillRect(bar.fillX, bar.fillY, bar.fillWidth, bar.fillHeight);
        hpGraphics.lineStyle(isNamedBoss ? 2 : 1, isNamedBoss ? 0xffd884 : 0x17151b, 0.95)
          .strokeRect(bar.x, bar.y, bar.width, bar.height);
        if (questMonster) {
          const y = bar.y + bar.height / 2;
          const beside = bar.x - 15 < viewport.x + 12 ? bar.x + bar.width + 15 : bar.x - 15;
          guideTarget('monster', monster.monsterId, definition.name, definition.actorKey, markerAnchor, { x: beside, y });
        }
        if (nameText) {
          nameText.setPosition(markerAnchor.x, bar.y - nameGap);
          showWorldObject(nameText);
        }
      }
    }

    const dropObserver = snapshot.player.movement.position;
    if (!dropDrawList || dropDrawList.source !== snapshot.drops
      || snapshot.nowMs < dropDrawList.nowMs || snapshot.nowMs >= dropDrawList.expiresAtMs
      || (dropDrawList.limited && (dropObserver.x !== dropDrawList.x || dropObserver.y !== dropDrawList.y))) {
      const drops = snapshot.drops.filter((drop) => drop.expiresAtMs > snapshot.nowMs);
      const limited = drops.length > DROP_DRAW_LIMIT;
      if (limited) {
        drops.sort((a, b) => vectorDistanceSquared(a.position, dropObserver) - vectorDistanceSquared(b.position, dropObserver));
        drops.length = DROP_DRAW_LIMIT;
      }
      dropDrawList = {
        source: snapshot.drops,
        x: dropObserver.x, y: dropObserver.y, nowMs: snapshot.nowMs,
        expiresAtMs: drops.reduce((earliest, drop) => Math.min(earliest, drop.expiresAtMs), Infinity),
        drops, ids: new Set(drops.map((drop) => drop.id)), limited,
      };
    }
    const { drops: visibleDrops, ids: visibleDropIds } = dropDrawList;
    for (const [dropId, sprite] of dropSprites) {
      if (!visibleDropIds.has(dropId)) {
        sprite.destroy();
        dropSprites.delete(dropId);
        actorSprites.delete(`drop:${dropId}`);
        actorAnimationClocks.delete(`drop:${dropId}`);
      }
    }
    for (const [dropId, label] of dropLabels) {
      if (!visibleDropIds.has(dropId)) {
        label.destroy();
        dropLabels.delete(dropId);
      }
    }
    const occupiedCoinLabels: CombatLabelBounds[] = [];
    const coinLabelLayout = { viewport, profileHud: snapshot.profileHudBounds, rightHud: snapshot.rightHudBounds, actorLabels: occupiedLabels };
    for (const drop of visibleDrops) {
      const item = drop.itemId ? catalog.rules.items[drop.itemId] : undefined;
      const image = item && assets.images.get(item.iconKey);
      const inViewport = isInViewport(drop.position);
      if (item && image && targets.items.has(item.id)) {
        guideTarget('item', item.id, item.name, image.key, { x: drop.position.x, y: drop.position.y - image.displayHeight - 12 });
        if (inViewport && drop.id !== pickupFocus) {
          drawContextFocus(guidanceGraphics, drop.position, 30, questCueAppearance.item.color);
        }
      }
      if (!inViewport) continue;
      if (image) {
        const sprite = drawActor(`drop:${drop.id}`, image.key, '', drop.position, 1, snapshot.nowMs).sprite;
        dropSprites.set(drop.id, sprite);
      } else if (drop.coins > 0) {
        drawDropLabel(drop.id, `${drop.coins} 金幣`, drop.position, occupiedCoinLabels, coinLabelLayout);
      }
      if (drop.id === pickupFocus) {
        drawContextFocus(guidanceGraphics, drop.position, 32, questCueAppearance.item.color);
      }
    }

    const contextPortal = contextKey?.startsWith('portal:') && activeVisual.map.portals.find(({ id }) => 'portal:' + id === contextKey);
    if (contextPortal && isInViewport(contextPortal)) drawContextFocus(guidanceGraphics, contextPortal, 50);

    let questExitCaptionOffset = 0;
    for (const portal of activeVisual.map.portals) {
      const locked = snapshot.lockedPortalIds?.includes(portal.id) === true;
      const { sprite, label, labelY, markerY } = activeVisual.portalVisuals.get(portal.id)!;
      const alpha = locked ? .58 : 1;
      if (sprite.alpha !== alpha) sprite.setAlpha(alpha);
      let captionOffset = 0;
      if (label) {
        if (snapshot.profileHudBounds || snapshot.leftActionBounds || snapshot.rightHudBounds) {
          const bounds = { x: label.x - label.width / 2, y: labelY - label.height, width: label.width, height: label.height };
          const profileOffset = portalCaptionOffset(bounds, markerY, viewport, snapshot.profileHudBounds);
          const leftOffset = profileOffset + portalCaptionOffset({ ...bounds, y: bounds.y + profileOffset },
            markerY + profileOffset, viewport, snapshot.leftActionBounds);
          captionOffset = leftOffset + portalCaptionOffset({ ...bounds, y: bounds.y + leftOffset },
            markerY + leftOffset, viewport, snapshot.rightHudBounds, 'below');
        }
        const y = labelY + captionOffset;
        if (label.y !== y) label.setY(y);
      }
      if (portal.id === snapshot.questExitId) questExitCaptionOffset = captionOffset;
      else if (label && !label.visible) label.setVisible(true);
      if (!locked || !isInViewport(portal)) continue;
      drawPortalLock(guidanceGraphics, portal.x, markerY + captionOffset);
    }

    const showEdgeLabel = (label: string, { x, y, direction }: QuestEdgeTarget['cue'], text = questEdgeLabel): void => {
      if (text.text !== label) text.setText(label);
      if (direction === 'left' || direction === 'right') {
        text.setOrigin(direction === 'left' ? 0 : 1, .5).setPosition(x + (direction === 'left' ? 15 : -15), y);
      } else {
        const inset = text.width / 2 + 4;
        const labelX = Math.max(viewport.x + inset, Math.min(viewport.x + viewport.width - inset, x));
        text.setOrigin(.5, .5).setPosition(labelX, y + (direction === 'up' ? 18 : -18));
      }
      showWorldObject(text);
    };
    const showEdgeTarget = ({ label, kind, cue, imageKey }: QuestEdgeTarget, text = questEdgeLabel): void => {
      const image = imageKey ? assets.images.get(imageKey) : undefined;
      const portraitSize = kind === 'item' ? 13 : 19;
      drawQuestCue(guidanceGraphics, kind, cue.x, cue.y, cue.direction, npcStatus, image && Math.ceil(portraitSize / 2) + 1);
      if (image) {
        let icon = questEdgeIcons.get(text);
        if (!icon) {
          icon = scene.add.sprite(cue.x, cue.y, image.key, frameKey(image.key, 0)).setDepth(WORLD_DEPTH.health + 0.1);
          questEdgeIcons.set(text, icon);
        }
        setImageFrame(icon, image, 0);
        const scale = portraitSize / Math.max(image.displayWidth, image.displayHeight);
        icon.setOrigin(.5, .5).setDisplaySize(image.displayWidth * scale, image.displayHeight * scale).setPosition(cue.x, cue.y);
        showWorldObject(icon);
      }
      const status = kind !== 'npc' ? '' : npcStatus === 'ready' ? ' · 可交付' : npcStatus === 'available' ? ' · 可接取' : '';
      showEdgeLabel(label + status, cue, text);
    };
    let questEdgeDirection: QuestEdgeTarget['cue']['direction'] | undefined;
    let hasSecondQuestEdge = false;
    const questExit = snapshot.questExitId && activeVisual.map.portals.find(({ id }) => id === snapshot.questExitId);
    const climb = !questExit && closestDirectLadder(questGuide.climbRoutes, snapshot.player.movement);
    const climbEntrance = climb && {
      x: climb.ladder.x + 22,
      y: (climb.direction === 'up' ? climb.ladder.bottomY : climb.ladder.topY) - 18,
    };
    const climbEdge = climbEntrance && questEdgeCue(climbEntrance, viewport, snapshot);
    if (questExit) {
      const { label, markerY } = activeVisual.portalVisuals.get(questExit.id)!;
      const point = { x: questExit.x, y: markerY + questExitCaptionOffset };
      const cue = questExitCue(point, viewport, snapshot);
      const usesEdgeCue = cue.x !== point.x || cue.y !== point.y;
      if (label && label.visible === usesEdgeCue) label.setVisible(!usesEdgeCue);
      drawQuestCue(guidanceGraphics, 'portal', cue.x, cue.y, cue.direction);
      const destination = catalog.world.maps[questExit.targetMapId];
      if (usesEdgeCue) {
        questEdgeDirection = cue.direction;
        if (destination) showEdgeLabel(destination.name, cue);
      }
    } else if (climbEdge) {
      questEdgeDirection = climbEdge.direction;
      drawQuestLadderCue(guidanceGraphics, climbEdge.x, climbEdge.y, climbEdge.direction);
      showEdgeLabel('任務梯口', climbEdge);
    } else {
      const target = selectQuestEdgeTarget(nearestQuestTargets.values(), visibleQuestTargets, visibleQuestDrop);
      if (target) {
        showEdgeTarget(target);
        questEdgeDirection = target.cue.direction;
      }
    }
    if (!questExit && (questEdgeDirection === 'left' || questEdgeDirection === 'right')) {
      const other = selectQuestEdgeTarget(nearestQuestTargets.values(), visibleQuestTargets, visibleQuestDrop,
        questEdgeDirection === 'left' ? 'right' : 'left');
      if (other) {
        showEdgeTarget(other, oppositeQuestEdgeLabel);
        hasSecondQuestEdge = true;
      }
    }
    if (!hasSecondQuestEdge && (healerEdge || mentorEdge)) {
      const freeEdge = ({ direction }: QuestEdgeTarget['cue']) => !questEdgeDirection
        || (questEdgeDirection === 'left' && direction === 'right')
        || (questEdgeDirection === 'right' && direction === 'left');
      const healerOnFreeEdge = healerEdge && freeEdge(healerEdge.cue) ? healerEdge : undefined;
      const assistance = healerOnFreeEdge ?? (mentorEdge && freeEdge(mentorEdge.cue) ? mentorEdge : undefined);
      if (assistance) {
        const { x, y, direction } = assistance.cue;
        if (healerOnFreeEdge) drawServiceCue(guidanceGraphics, 'healer', x, y, direction);
        else drawSpecializationCue(guidanceGraphics, x, y, direction);
        showEdgeLabel(assistance.label, assistance.cue, questEdgeDirection ? oppositeQuestEdgeLabel : questEdgeLabel);
      }
    }
    if (climb && climbEntrance && !climbEdge
      && !(snapshot.movementGuide?.kind === 'climb' && snapshot.movementGuide.ladder.id === climb.ladder.id)) {
      const { ladder, direction } = climb;
      const entranceY = direction === 'up' ? ladder.bottomY : ladder.topY;
      drawMovementGuide(guidanceGraphics, {
        kind: 'climb', targetKey: 'climb:' + ladder.id, attached: false, direction, ladder,
      }, entranceY, questCueAppearance.portal.color);
    }
    if (snapshot.movementGuide) drawMovementGuide(guidanceGraphics, snapshot.movementGuide, snapshot.player.movement.position.y);

    if (attackEffectSprites.size > 0) {
      const visibleAttackIds = new Set(snapshot.attacks.map((attack) => attack.id));
      for (const [attackId, sprite] of attackEffectSprites) {
        if (!visibleAttackIds.has(attackId)) {
          sprite.destroy();
          attackEffectSprites.delete(attackId);
        }
      }
    }
    for (const attack of snapshot.attacks) {
      drawAttackCue(attack, snapshot.nowMs, attackGraphics);
      drawSkillEffect(attack, snapshot.nowMs);
    }
    for (const [index, arrow] of (snapshot.projectiles ?? []).entries()) {
      const { x, y } = arrow.position;
      if (arrow.skillId === 'thrower-shuriken') {
        const angle = snapshot.nowMs / 65;
        attackGraphics.lineStyle(2, 0xd6e7f2, .95);
        for (let tip = 0; tip < 4; tip++) {
          const a = angle + tip * Math.PI / 2;
          attackGraphics.beginPath().moveTo(x, y).lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7).strokePath();
        }
        attackGraphics.fillStyle(0x927bc2, 1).fillCircle(x, y, 2); continue;
      }
      if (arrow.skillId === 'wand-basic' || arrow.skillId === 'mage-mana-bolt' || arrow.skillId === 'arcanist-siphon') {
        const strong=arrow.skillId === 'mage-mana-bolt';
        attackGraphics.lineStyle(strong?4:2,strong?0xbba7ef:0x86daed,.6).beginPath()
          .moveTo(x-arrow.facing*(strong?26:14),y).lineTo(x,y).strokePath();
        attackGraphics.fillStyle(strong?0xdbc9ff:0xc7f7ff,.9).fillCircle(x,y,strong?6:4);
        continue;
      }
      drawActor(`arrow-pool:${index}`, 'vfx:arrow', 'fly', { x, y }, arrow.facing, snapshot.nowMs, undefined, undefined, 0);
      if (arrow.skillId === 'archer-piercing-shot' || arrow.skillId === 'marksman-snipe') {
        attackGraphics.lineStyle(3, 0x81dbe3, .45).beginPath().moveTo(x - arrow.facing * 42, y).lineTo(x, y).strokePath();
      }
    }
    const { hp, maxHp } = snapshot.player;
    if (lowHealth) {
      const x = heroFeet.x - 19;
      const y = heroFeet.y + 9;
      hpGraphics.fillStyle(0x292126, .96).fillRoundedRect(x, y, 38, 7, 2);
      hpGraphics.lineStyle(1, 0xffa091, 1).strokeRoundedRect(x, y, 38, 7, 2);
      hpGraphics.fillStyle(0xff756b, 1).fillRect(x + 2, y + 2, Math.max(1, 34 * hp / maxHp), 3);
    }
    for (const event of snapshot.effects) {
      processVisualEvent(event, snapshot.nowMs, occupiedLabels, viewport, snapshot.profileHudBounds, snapshot.rightHudBounds);
    }
    prunePlayedVisualEventIds(playedVisualEventIds, snapshot.effects);
    pruneEvents(snapshot.nowMs);
    for (const visual of visibleWorldObjects) {
      if (!drawnWorldObjects.has(visual) && visual.scene) visual.setVisible(false).setActive(false);
    }
    const previousObjects = visibleWorldObjects;
    visibleWorldObjects = drawnWorldObjects;
    drawnWorldObjects = previousObjects;
    if (actorOrderDirty) {
      actorsLayer.sort('depth');
      actorOrderDirty = false;
    }
  };

  const skillDuration = (attack: AttackInstance, sourceCatalog: ContentCatalog): number => {
    const skill = sourceCatalog.rules.skills[attack.skillId];
    return skillAnimationDuration(skill);
  };

  const drawAttackCue = (attack: AttackInstance, nowMs: number, graphics: Phaser.GameObjects.Graphics): void => {
    const skill = catalog.rules.skills[attack.skillId];
    if (skill?.kind === 'zone') return;
    if (skill?.meleeWindows) {
      for (const window of skill.meleeWindows) {
        const start=attack.startedAtMs+skill.windupMs+window.offsetMs;
        if(nowMs>=start && nowMs<start+110) {
          graphics.lineStyle(3,0xe4d2ff,.9).beginPath().moveTo(attack.origin.x,attack.origin.y-30)
            .lineTo(attack.origin.x+attack.facing*skill.reach,attack.origin.y-35+(window.offsetMs?12:0)).strokePath();
        }
      }
      return;
    }
    const visibleMs = Math.max(skill?.activeMs ?? 0, 140);
    if (!skill || skill.projectile || skill.requiredJob === 'mage' || nowMs < attack.startedAtMs + skill.windupMs || nowMs >= attack.startedAtMs + skill.windupMs + visibleMs) return;
    // Skills with their own VFX strip already show the hit; drawing the hit box on top looked like a debug overlay.
    if (skill.effectKey && assets.images.has(skill.effectKey)) return;
    // Otherwise draw a short slash arc across the reach instead of a raw rectangle.
    const progress = (nowMs - attack.startedAtMs - skill.windupMs) / visibleMs;
    const radius = Math.max(18, skill.reach * 0.75);
    const centerX = attack.origin.x;
    const centerY = attack.origin.y - skill.height * 0.5;
    const sweep = Phaser.Math.DegToRad(100);
    const start = attack.facing > 0 ? -sweep / 2 : Math.PI - sweep / 2;
    const alpha = 0.85 * (1 - progress * 0.6);
    graphics.lineStyle(5, 0xfff1c2, alpha * 0.45).beginPath()
      .arc(centerX, centerY, radius, start, start + sweep, false).strokePath();
    graphics.lineStyle(2, 0xffffff, alpha).beginPath()
      .arc(centerX, centerY, radius, start, start + sweep, false).strokePath();
  };

  const drawSkillEffect = (attack: AttackInstance, nowMs: number): void => {
    const skill = catalog.rules.skills[attack.skillId];
    if (!skill?.effectKey) return;
    const image = assets.images.get(skill.effectKey);
    const animation = image ? animationFor(assets, image.key, skill.effectKey) : undefined;
    if (!image || !animation) {
      throw new RendererAssetError(`攻擊引用缺少效果資產或 animation：${skill.effectKey}`, [skill.effectKey]);
    }
    const frame = pickSkillEffectFrame(animation, nowMs, attack.startedAtMs, skill.windupMs);
    if (frame === null) return;
    let sprite = attackEffectSprites.get(attack.id);
    if (!sprite) {
      sprite = scene.add.sprite(0, 0, image.key, frameKey(image.key, 0)).setDepth(WORLD_DEPTH.effect);
      attackEffectSprites.set(attack.id, sprite);
    }
    const position = {
      x: attack.origin.x + attack.facing * skill.reach / 2,
      y: attack.origin.y - skill.height / 2,
    };
    setImageFrame(sprite, image, frame);
    sprite.setPosition(position.x, position.y).setFlipX(attack.facing < 0);
    showWorldObject(sprite);
  };

  const drawDropLabel = (
    id: string, content: string, { x, y }: Vec2, occupied: CombatLabelBounds[],
    layout: { viewport: HudBounds; profileHud?: HudBounds; rightHud?: HudBounds; actorLabels: CombatLabelBounds[] },
  ): void => {
    let object = dropLabels.get(id);
    if (!object) {
      object = scene.add.text(x, y - 8, content, {
        resolution: WORLD_TEXT_RESOLUTION,
        color: '#ffeaa5', fontFamily: 'system-ui, sans-serif', fontSize: '12px',
        stroke: '#342e32', strokeThickness: 3,
      }).setOrigin(0.5, 1);
      actorsLayer.add(object);
      actorOrderDirty = true;
      dropLabels.set(id, object);
    }
    if (object.text !== content) object.setText(content);
    const bounds = { x: x - object.width / 2, y: y - 8 - object.height, width: object.width, height: object.height };
    const baseY = combatLabelY(bounds, occupied);
    const label = { ...bounds, y: baseY };
    const { viewport, profileHud, rightHud, actorLabels } = layout;
    if (profileHud && labelYOutsideHud(label, viewport, profileHud, 'above') !== baseY) {
      label.y = combatLabelYAboveHud(label, [...occupied, ...actorLabels], viewport, profileHud);
    }
    if (rightHud && labelYOutsideHud(label, viewport, rightHud) !== label.y) {
      const y = combatLabelYBelowHud(label, [...occupied, ...actorLabels], viewport, rightHud);
      if (!profileHud || labelYOutsideHud({ ...label, y }, viewport, profileHud) === y) label.y = y;
    }
    if (label.y !== baseY) actorLabels.push(label);
    occupied.push(label);
    const bottom = label.y + object.height;
    if (object.x !== x || object.y !== bottom) object.setPosition(x, bottom);
    setActorDepth(object, y);
    showWorldObject(object);
  };

  const placeFloatingCombatText = (
    object: Phaser.GameObjects.Text, position: Vec2, occupiedLabels: readonly CombatLabelBounds[],
    viewport: HudBounds, profileHud?: HudBounds, rightHud?: HudBounds, nearbyText: readonly CombatLabelBounds[] = [],
  ): void => {
    // Place the largest frame once so the text can still rise and fade naturally.
    const initial = damageNumberGeometry(position, 0, 0)!;
    object.setScale(initial.scale);
    const bounds = object.getBounds();
    const raised = combatLabelY(bounds, nearbyText);
    const label = { ...bounds, y: raised >= viewport.y + 4 ? raised : bounds.y };
    if (profileHud && labelYOutsideHud(label, viewport, profileHud, 'above') !== label.y) {
      const labels = [...occupiedLabels, ...Array.from(eventTexts.values(), ({ object: text }) => text.getBounds())];
      label.y = combatLabelYAboveHud(label, labels, viewport, profileHud);
    }
    if (rightHud) label.y = floatingTextYBelowHud(label, [...occupiedLabels, ...nearbyText], viewport, rightHud);
    const offset = label.y - bounds.y;
    position.y += offset;
    object.y += offset;
  };

  const nearbyDamageText = (event: VisualEvent): TextEffect[] => [...eventTexts.values()].filter((entry) =>
    isDamageNumberEvent(entry.kind) && event.atMs - entry.startedAtMs < DAMAGE_STACK_WINDOW_MS
    && Math.abs(entry.anchorX - event.position.x) < DAMAGE_STACK_RADIUS);

  const processVisualEvent = (
    event: VisualEvent, nowMs: number, occupiedLabels: readonly CombatLabelBounds[],
    viewport: HudBounds, profileHud?: HudBounds, rightHud?: HudBounds,
  ): void => {
    if (playedVisualEventIds.has(event.id)) return;
    const textLifetimeMs = event.kind === 'levelup' ? 1500 : EVENT_LIFETIME_MS;
    if (event.atMs + Math.max(textLifetimeMs, EVENT_LIFETIME_MS) <= nowMs) {
      claimVisualEventPlayback(event.id, playedVisualEventIds);
      return;
    }
    const effectKey = visualEventEffectKey(event, catalog.rules.skills['iron-guard']?.effectKey);
    let animation: AssetAnimation | undefined;
    if (effectKey) {
      if (!assets.images.has(effectKey)) {
        throw new RendererAssetError(`Snapshot 引用未載入視覺特效圖：${effectKey}`, [effectKey]);
      }
      animation = animationFor(assets, effectKey, effectKey);
      if (!animation) throw new RendererAssetError(`缺少視覺特效 animation：${effectKey}`, [effectKey]);
    }
    const spriteLifetimeMs = animation?.frameMs.reduce((sum, frameMs) => sum + frameMs, 0) ?? 0;
    const expiresAtMs = event.atMs + Math.max(textLifetimeMs, spriteLifetimeMs);
    if (expiresAtMs <= nowMs) {
      claimVisualEventPlayback(event.id, playedVisualEventIds);
      return;
    }
    if (playedVisualEventIds.has(event.id)) return;
    if (isDamageNumberEvent(event.kind)) {
      const oldestDamage = [...eventTexts.entries()].find(([, entry]) => isDamageNumberEvent(entry.kind));
      const damageTextCount = [...eventTexts.values()].filter((entry) => isDamageNumberEvent(entry.kind)).length;
      if (damageTextCount >= DAMAGE_TEXT_LIMIT && oldestDamage) {
        oldestDamage[1].object.destroy();
        eventTexts.delete(oldestDamage[0]);
      }
      const nearby = nearbyDamageText(event);
      const stackIndex = nearby.length % DAMAGE_STACK_DEPTH;
      const position = {
        x: event.position.x + (stackIndex % 2 === 0 ? 0 : stackIndex % 4 === 1 ? 10 : -10),
        y: event.position.y - stackIndex * DAMAGE_STACK_STEP,
      };
      const critical = event.kind === 'hit' && event.critical === true;
      const object = scene.add.text(position.x, position.y - 20, (critical ? '暴擊 ' : '') + formatDamageNumber(event.value), {
        resolution: WORLD_TEXT_RESOLUTION,
        color: event.kind === 'damage' ? '#ffaaa3' : critical ? '#ffc23a' : '#fff0be',
        fontFamily: 'system-ui, sans-serif', fontSize: critical ? '23px' : '18px', fontStyle: 'bold',
        stroke: critical ? '#5a2a10' : '#502c35', strokeThickness: critical ? 5 : 4,
      }).setOrigin(0.5, 1).setDepth(WORLD_DEPTH.text);
      placeFloatingCombatText(object, position, occupiedLabels, viewport, profileHud, rightHud,
        nearby.map(({ object: text }) => text.getBounds()));
      eventTexts.set(event.id, {
        object,
        expiresAtMs: event.atMs + textLifetimeMs,
        position,
        anchorX: event.position.x,
        startedAtMs: event.atMs,
        kind: event.kind,
      });
    } else if (event.kind === 'exp') {
      // Check the actual size of the killing blow, including a critical hit's larger text.
      const position = { x: event.position.x, y: event.position.y - 26 };
      const object = scene.add.text(position.x, position.y - 20, 'EXP +' + formatDamageNumber(event.value), {
        resolution: WORLD_TEXT_RESOLUTION,
        color: '#d8f39a', fontFamily: 'system-ui, sans-serif', fontSize: '14px', fontStyle: 'bold',
        stroke: '#2c3a1d', strokeThickness: 3,
      }).setOrigin(0.5, 1).setDepth(WORLD_DEPTH.text);
      const hits = nearbyDamageText(event)
        .filter((entry) => entry.kind === 'hit')
        .map(({ object: text }) => text.getBounds());
      placeFloatingCombatText(object, position, occupiedLabels, viewport, profileHud, rightHud, hits);
      eventTexts.set(event.id, {
        object,
        expiresAtMs: event.atMs + textLifetimeMs,
        position,
        anchorX: event.position.x,
        startedAtMs: event.atMs,
        kind: event.kind,
      });
    } else if (event.kind === 'levelup') {
      const object = scene.add.text(event.position.x, event.position.y - 92, 'LEVEL UP!', {
        resolution: WORLD_TEXT_RESOLUTION,
        color: '#fff4a8', fontFamily: 'system-ui, sans-serif', fontSize: '24px', fontStyle: 'bold',
        stroke: '#523c2b', strokeThickness: 4,
      }).setOrigin(0.5, 1).setDepth(WORLD_DEPTH.text);
      const bounds = object.getBounds();
      object.y += combatLabelY(bounds, occupiedLabels) - bounds.y;
      eventTexts.set(event.id, {
        object,
        expiresAtMs: event.atMs + textLifetimeMs,
        position: { ...event.position },
        anchorX: event.position.x,
        startedAtMs: event.atMs,
        kind: event.kind,
      });
    }
    if (effectKey && animation && eventSprites.size < PARTICLE_LIMIT) {
      const image = assets.images.get(effectKey)!;
      const sprite = scene.add.sprite(event.position.x, event.position.y, image.key, frameKey(image.key, 0)).setDepth(WORLD_DEPTH.effect);
      sprite.setDisplaySize(image.displayWidth, image.displayHeight).setOrigin(image.pivotX, image.pivotY);
      eventSprites.set(event.id, { object: sprite, imageKey: image.key, animationKey: effectKey, startedAtMs: event.atMs, expiresAtMs: event.atMs + spriteLifetimeMs });
    }
    claimVisualEventPlayback(event.id, playedVisualEventIds);
  };

  const pruneEvents = (nowMs: number): void => {
    for (const [id, entry] of eventTexts) {
      if (entry.expiresAtMs <= nowMs) {
        entry.object.destroy();
        eventTexts.delete(id);
        continue;
      }
      if (isDamageNumberEvent(entry.kind) || entry.kind === 'exp') {
        const geometry = damageNumberGeometry(entry.position, entry.startedAtMs, nowMs);
        if (geometry) {
          entry.object.setPosition(geometry.x, geometry.y).setAlpha(geometry.alpha).setScale(geometry.scale);
        }
      }
    }
    for (const [id, entry] of eventSprites) {
      if (entry.expiresAtMs <= nowMs) {
        entry.object.destroy();
        eventSprites.delete(id);
        continue;
      }
      const image = assets.images.get(entry.imageKey)!;
      const animation = animationFor(assets, image.key, entry.animationKey);
      setImageFrame(entry.object, image, pickAnimationFrame(animation, nowMs - entry.startedAtMs));
    }
  };

  const renderer: WorldRenderer = {
    async loadMap(map, onProgress, job, playerLevel): Promise<void> {
      if (disposed) throw new RendererAssetError('Renderer 已 dispose，不能載入地圖');
      const missingCatalogRefs = [
        ...map.npcs.filter((placement) => !catalog.world.npcs[placement.npcId]).map((placement) => `npc:${placement.npcId}`),
        ...map.monsters.filter((spawn) => !catalog.rules.monsters[spawn.monsterId]).map((spawn) => `monster:${spawn.monsterId}`),
      ];
      if (missingCatalogRefs.length > 0) throw new RendererAssetError(`地圖引用未知內容：${missingCatalogRefs.join(', ')}`, missingCatalogRefs);
      const { keys: requestedKeys, encounterKeys } = imageKeysForMap(map, catalog, job, playerLevel);
      const requestedImages = requireImages(requestedKeys);
      const missingAnimations = missingRequiredAnimations(map, catalog, assets);
      if (missingAnimations.length > 0) {
        throw new RendererAssetError(`缺少或不符合規格的 animation manifest key：${missingAnimations.join(', ')}。修正動畫 metadata 後可重試。`, missingAnimations);
      }

      let newlyLoaded = new Set<string>();
      try {
        newlyLoaded = await loadImages(requestedImages, onProgress);
        const candidate = buildMapVisual(map);
        const old = activeVisual;
        activeVisual = candidate;
        parallaxMotion.resetForMap();
        for (const visual of visibleWorldObjects) {
          if (visual.scene) visual.setVisible(false).setActive(false);
        }
        visibleWorldObjects.clear();
        drawnWorldObjects.clear();
        if (old) {
          for (const [key, sprite] of actorSprites) {
            if (key !== 'player') {
              sprite.destroy();
              actorSprites.delete(key);
            actorAnimationClocks.delete(key);
            }
          }
        }
        dropSprites.clear();
        dropDrawList = undefined;
        clearQuestEdgeIcons();
        for (const label of dropLabels.values()) label.destroy();
        dropLabels.clear();
        destroyMonsterNames();
        for (const effect of eventTexts.values()) effect.object.destroy();
        eventTexts.clear();
        for (const effect of eventSprites.values()) effect.object.destroy();
        eventSprites.clear();
        for (const sprite of attackEffectSprites.values()) sprite.destroy();
        attackEffectSprites.clear();
        hpGraphics.clear();
        steleGlowGraphics.clear();
        telegraphGraphics.clear();
        attackGraphics.clear();
        followedPlayerId = null;
        camera.stopFollow();
        camera.setBounds(0, 0, map.width, map.height, true).setDeadzone(200, 120);
        updateBackgroundPositions();
        updateBackgroundParallax(scene.cameras.main, 0);
        if (old) {
          destroyVisual(old);
          // Backtracking can reuse the last map's decoded textures without retaining its scene objects.
          for (const key of previousEnvironmentKeys) {
            if (!old.environmentTextureKeys.has(key) && !requestedKeys.has(key) && ownedTextureKeys.has(key)) removeTexture(key);
          }
          previousEnvironmentKeys = old.environmentTextureKeys;
        }
        // Keep the last area's actors and loot warm for backtracking, then release textures no longer used.
        for (const key of previousEncounterKeys) {
          if (!activeEncounterKeys.has(key) && !requestedKeys.has(key) && ownedTextureKeys.has(key)) removeTexture(key);
        }
        previousEncounterKeys = activeEncounterKeys;
        activeEncounterKeys = encounterKeys;
      } catch (error) {
        for (const key of newlyLoaded) removeTexture(key);
        if (error instanceof Error) throw error;
        throw new RendererAssetError(String(error));
      }
    },
    render(snapshot): void {
      if (disposed) return;
      drawSnapshot(snapshot);
    },
    resize(width, height): void {
      const viewport = rendererViewportGeometry(width, height, BASE_WIDTH, BASE_HEIGHT);
      if (disposed || !viewport || (camera.width === width && camera.height === height && camera.zoom === viewport.zoom)) return;
      const { x, y } = camera.midPoint;
      camera.setViewport(0, 0, width, height);
      camera.setZoom(viewport.zoom);
      camera.centerOn(x, y);
      updateBackgroundPositions();
      updateBackgroundParallax(camera);
    },
    setBackgroundMotion(enabled): void {
      if (parallaxMotion.enabled === enabled) return;
      parallaxMotion.setEnabled(enabled, cameraWorldViewport(scene.cameras.main).x);
      updateBackgroundParallax();
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      activeLoadCancel?.();
      if (activeVisual) {
        destroyVisual(activeVisual);
        for (const key of activeVisual.environmentTextureKeys) {
          if (ownedTextureKeys.has(key)) removeTexture(key);
        }
      }
      for (const key of previousEnvironmentKeys) {
        if (ownedTextureKeys.has(key)) removeTexture(key);
      }
      activeVisual = null;
      for (const sprite of actorSprites.values()) sprite.destroy();
      actorSprites.clear();
      visibleWorldObjects.clear();
      drawnWorldObjects.clear();
      actorAnimationClocks.clear();
      dropSprites.clear();
      dropDrawList = undefined;
      for (const effect of eventTexts.values()) effect.object.destroy();
      eventTexts.clear();
      hpGraphics.destroy();
      steleGlowGraphics.destroy();
      guidanceGraphics.destroy();
      bossNameText.destroy();
      clearQuestEdgeIcons();
      questEdgeLabel.destroy();
      oppositeQuestEdgeLabel.destroy();
      destroyMonsterNames();
      telegraphGraphics.destroy();
      attackGraphics.destroy();
      scene.cameras.main.off(Phaser.Cameras.Scene2D.Events.FOLLOW_UPDATE, handleCameraFollowUpdate);
      scene.cameras.main.stopFollow();
      for (const label of dropLabels.values()) label.destroy();
      dropLabels.clear();
      gearSprites.clear();
      actorsLayer.destroy(true);
      for (const effect of eventSprites.values()) effect.object.destroy();
      eventSprites.clear();
      for (const sprite of attackEffectSprites.values()) sprite.destroy();
      attackEffectSprites.clear();
      playedVisualEventIds.clear();
      for (const key of new Set([...activeEncounterKeys, ...previousEncounterKeys])) {
        if (ownedTextureKeys.has(key)) removeTexture(key);
      }
      // Shared hero, gear and interface textures stay in the Scene for reuse.
      ownedTextureKeys.clear();
      loadedImages.clear();
    },
  };

  return renderer;
}
