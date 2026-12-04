import Phaser from 'phaser';
import { GameApp } from './app/app.js';
import { createAppScenes } from './app/scenes.js';
import { createRootStatusView } from './app/root-ui.js';
import { playroomCloudPort } from './platform/index.js';
import type { StorageLike } from './contracts/ports.js';
import { BRIGHTWOOD_GAME_ID } from './persistence/index.js';
import { createAudio } from './audio/index.js';
import { createUi } from './ui/index.js';

const STARTUP_ASSET_TIMEOUT_MS = 30_000;

const gameRoot = document.querySelector<HTMLDivElement>('#game-root');
const uiRoot = document.querySelector<HTMLDivElement>('#ui-root');

if (!gameRoot || !uiRoot) {
  throw new Error('Required game and UI containers are missing from index.html.');
}

const statusView = createRootStatusView(uiRoot);
let initialLoading = document.getElementById('initial-loading');
let app: GameApp;
let hudUpdatePending = false;
const appStorage = browserStorage();
const ui = createUi(uiRoot, (command) => app.dispatchUi(command), {
  gameId: BRIGHTWOOD_GAME_ID,
  storage: appStorage,
});
app = new GameApp({
  baseUrl: import.meta.env.BASE_URL,
  fetcher: (url) => fetch(url, { signal: AbortSignal.timeout?.(STARTUP_ASSET_TIMEOUT_MS) }),
  gameId: BRIGHTWOOD_GAME_ID,
  storage: appStorage,
  cloud: playroomCloudPort,
  backgroundMotionDefault: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  audioFactory: createAudio,
  onStateChange: () => {
    if (hudUpdatePending) return;
    hudUpdatePending = true;
    queueMicrotask(() => {
      if (!hudUpdatePending) return;
      hudUpdatePending = false;
      statusView.update(app.state);
      const snapshot = app.uiSnapshot;
      if (snapshot) ui.render(snapshot);
      if (initialLoading && (snapshot || app.state.startupStatus === 'incomplete')) {
        initialLoading.remove();
        initialLoading = null;
      }
    });
  },
});
statusView.update(app.state);

const game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: gameRoot,
  // Let the host keep focus until the player enters the game.
  autoFocus: false,
  // Render at twice the 960x540 world baseline so detailed actor textures
  // survive desktop FIT scaling. The world renderer keeps the same field of view.
  width: 1920,
  height: 1080,
  backgroundColor: '#21323a',
  scene: createAppScenes(app, (title, details) => statusView.update(app.state, title, details), () => ui),
  // Preserve small actor contours at the 2x world density. CSS handles the
  // final FIT downscale separately so it does not impose a pixel grid on UI.
  render: { antialias: false },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
});

app.attachKeyboard(gameRoot, uiRoot);
app.setWindowFocused(document.hasFocus());

function browserStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    hudUpdatePending = false;
    app.dispose();
    ui.dispose();
    statusView.dispose();
    game.destroy(true);
  });
}
