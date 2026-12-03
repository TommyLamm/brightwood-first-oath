import { describe, expect, it, vi } from 'vitest';
import { legacySaveData } from './fixtures/legacy-save.js';
import type { GameProfile, CloudPort, CloudReady, CloudRecord, CloudSaveInput, CloudSaved, SaveData, StorageLike } from '../src/contracts/index.js';
import { rulesCatalog } from '../src/content/rules/index.js';
import { worldCatalog } from '../src/content/world/index.js';
import { applyProgressAction, createPlayer } from '../src/domain/progression/index.js';
import { getQuestView } from '../src/domain/quests/index.js';
import { BRIGHTWOOD_GAME_ID, createPersistence, LEGACY_GAME_ID, localSaveKeyForGame, SAVE_FORMAT_VERSION, profileFromLegacySave, validateSave } from '../src/persistence/index.js';
import type { PersistenceOptions } from '../src/persistence/index.js';

const catalog = { rules: rulesCatalog, world: worldCatalog };

function makeSave(): SaveData {
  return {
    player: createPlayer('晨芽', rulesCatalog),
    quests: {},
    visitedMaps: ['camp'],
    location: { mapId: 'camp', spawnId: 'start' },
    flags: { bossDefeated: false, chapterComplete: false },
    settings: { masterVolume: 0.8, musicVolume: 0.7, sfxVolume: 0.9, muted: false, bindings: {} },
  };
}

class MemoryStorage implements StorageLike {
  readonly entries = new Map<string, string>();
  readonly setItem = vi.fn((key: string, value: string) => this.entries.set(key, value));
  readonly getItem = vi.fn((key: string) => this.entries.get(key) ?? null);
  readonly removeItem = vi.fn((key: string) => this.entries.delete(key));
}

function cloudPort(overrides: Partial<CloudPort> = {}): CloudPort {
  const ready: CloudReady = { mode: 'authenticated', progressAvailable: true, capabilities: ['progress'] };
  return {
    ready: vi.fn(async () => ready),
    loadProgress: vi.fn(async () => null),
    saveProgress: vi.fn(async (input) => ({
      ...input,
      saved: true as const,
      gameVersion: 'test',
      updatedAt: new Date(0).toISOString(),
    })),
    ...overrides,
  };
}

async function waitForStatus(statuses: SaveStatus[], expected: SaveStatus): Promise<void> {
  await vi.waitFor(() => expect(statuses).toContain(expected));
}

import type { SaveStatus } from '../src/contracts/index.js';

describe('persistence', () => {
  it('uses the documented local key and accepts only a successful cloud null as new progress', async () => {
    expect(localSaveKeyForGame('maplewood-swordsman', false)).toBe('maplewood-swordsman:save:v1');
    expect(localSaveKeyForGame('maplewood-swordsman', true)).toBe('maplewood-swordsman:save:v1:dev');
    const cloud = cloudPort();
    const persistence = createPersistence({ gameId: 'maplewood-swordsman', storage: new MemoryStorage(), cloud, catalog });
    const outcome = await persistence.initialize();
    expect(outcome).toMatchObject({ mode: 'cloud', status: 'ready', data: null });
    expect(cloud.saveProgress).not.toHaveBeenCalled();
    persistence.checkpoint(makeSave());
    await vi.waitFor(() => expect(cloud.saveProgress).toHaveBeenCalledTimes(1));
    persistence.dispose();
  });

  it('moves an unreadable local save to a backup key only on request', async () => {
    const storage = new MemoryStorage();
    const key = localSaveKeyForGame('maplewood-swordsman');
    storage.entries.set(key, '{not json');
    const persistence = createPersistence({ gameId: 'maplewood-swordsman', storage, cloud: null, catalog });
    expect((await persistence.initialize()).status).toBe('loadError');
    expect(storage.entries.get(key)).toBe('{not json');
    expect(await persistence.discardUnreadableLocalSave?.()).toBe(true);
    expect(storage.entries.has(key)).toBe(false);
    expect(storage.entries.get(`${key}:unreadable-backup`)).toBe('{not json');
    persistence.invalidate();
    expect((await persistence.initialize()).status).toBe('ready');
    expect(await persistence.discardUnreadableLocalSave?.()).toBe(false);
    persistence.dispose();
  });

  it('refuses to discard a save that loaded or failed for non-local reasons', async () => {
    const cloud = cloudPort({ loadProgress: vi.fn(async () => { throw new Error('network down'); }) });
    const persistence = createPersistence({ gameId: 'maplewood-swordsman', storage: new MemoryStorage(), cloud, catalog });
    expect((await persistence.initialize()).status).toBe('loadError');
    expect(await persistence.discardUnreadableLocalSave?.()).toBe(false);
    persistence.dispose();
  });

  it('does not create or upload an initial save after cloud load failure', async () => {
    const cloud = cloudPort({ loadProgress: vi.fn(async () => { throw new Error('network down'); }) });
    const persistence = createPersistence({ gameId: 'maplewood-swordsman', storage: new MemoryStorage(), cloud, catalog });
    const outcome = await persistence.initialize();
    persistence.checkpoint(makeSave());
    expect(outcome).toMatchObject({ mode: 'memory', status: 'loadError', data: null });
    expect(cloud.saveProgress).not.toHaveBeenCalled();
    persistence.dispose();
  });

  it('reports expired cloud authentication without copying the SDK error into the startup message', async () => {
    const cloud = cloudPort({ loadProgress: vi.fn().mockRejectedValue(Object.assign(new Error('SDK_AUTH_LOST'), { code: 401 })) });
    const persistence = createPersistence({ gameId: BRIGHTWOOD_GAME_ID, storage: new MemoryStorage(), cloud, catalog });
    const outcome = await persistence.initialize();
    expect(outcome).toMatchObject({ mode: 'memory', status: 'authLost', data: null });
    expect(outcome.message).toBeUndefined();
    expect(cloud.saveProgress).not.toHaveBeenCalled();
    persistence.dispose();
  });

  it('explains that progress stays in the current tab when cloud saving loses authentication', async () => {
    const cloud = cloudPort({ saveProgress: vi.fn().mockRejectedValue(Object.assign(new Error('SDK_AUTH_LOST'), { code: 401 })) });
    const storage = new MemoryStorage();
    const onStatus = vi.fn();
    const persistence = createPersistence({ gameId: BRIGHTWOOD_GAME_ID, storage, cloud, catalog, onStatus });
    await persistence.initialize();

    persistence.checkpoint(makeSave());
    await expect(persistence.flush()).resolves.toBe(false);
    expect(onStatus).toHaveBeenLastCalledWith('authLost', 'Playroom 登入已失效。最新進度暫時只保留在這個分頁。', false);
    expect(storage.setItem).not.toHaveBeenCalled();
    persistence.dispose();
  });

  it('preserves corrupt local bytes and never clears the original record', async () => {
    const storage = new MemoryStorage();
    const key = localSaveKeyForGame('maplewood-swordsman', import.meta.env.DEV);
    const raw = '{not valid json';
    storage.entries.set(key, raw);
    const persistence = createPersistence({ gameId: 'maplewood-swordsman', storage, cloud: null, catalog });
    const outcome = await persistence.initialize();
    expect(outcome.status).toBe('loadError');
    expect(storage.entries.get(key)).toBe(raw);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.removeItem).not.toHaveBeenCalled();
    persistence.dispose();
  });

  it('requires the exact local envelope schema and preserves unsupported versions', async () => {
    const storage = new MemoryStorage();
    const key = localSaveKeyForGame('maplewood-swordsman', import.meta.env.DEV);
    const malformed = JSON.stringify({ formatVersion: 1, data: makeSave() });
    storage.entries.set(key, malformed);
    const malformedPersistence = createPersistence({ gameId: 'maplewood-swordsman', storage, cloud: null, catalog });
    const malformedOutcome = await malformedPersistence.initialize();
    expect(malformedOutcome.status).toBe('loadError');
    expect(storage.entries.get(key)).toBe(malformed);
    malformedPersistence.dispose();

    const unsupported = JSON.stringify({ formatVersion: SAVE_FORMAT_VERSION + 1, data: makeSave(), savedAt: new Date(0).toISOString() });
    storage.entries.set(key, unsupported);
    const unsupportedPersistence = createPersistence({ gameId: 'maplewood-swordsman', storage, cloud: null, catalog });
    const unsupportedOutcome = await unsupportedPersistence.initialize();
    expect(unsupportedOutcome.status).toBe('incompatible');
    expect(storage.entries.get(key)).toBe(unsupported);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.removeItem).not.toHaveBeenCalled();
    unsupportedPersistence.dispose();
  });

  it('writes and reloads a valid local envelope through the injected storage adapter', async () => {
    const storage = new MemoryStorage();
    const persistence = createPersistence({ gameId: 'maplewood-swordsman', storage, cloud: null, catalog });
    await persistence.initialize();
    const savedData = makeSave();
    persistence.checkpoint(savedData);
    await vi.waitFor(() => expect(storage.setItem).toHaveBeenCalledTimes(1));

    const key = localSaveKeyForGame('maplewood-swordsman', import.meta.env.DEV);
    const raw = storage.entries.get(key);
    expect(raw).toBeDefined();
    const envelope = JSON.parse(raw!) as { formatVersion: number; data: GameProfile; savedAt: string };
    expect(Object.keys(envelope).sort()).toEqual(['data', 'formatVersion', 'savedAt']);
    expect(envelope).toMatchObject({ formatVersion: SAVE_FORMAT_VERSION, data: profileFromLegacySave(savedData) });
    expect(typeof envelope.savedAt).toBe('string');
    persistence.dispose();

    const restored = createPersistence({ gameId: 'maplewood-swordsman', storage, cloud: null, catalog });
    const outcome = await restored.initialize();
    expect(outcome).toMatchObject({ mode: 'local', status: 'ready', data: savedData });
    restored.dispose();
  });

  it('checkpoints a permanent job branch ahead of a pending ordinary save', async () => {
    const storage = new MemoryStorage();
    const gameId = BRIGHTWOOD_GAME_ID;
    const persistence = createPersistence({ gameId, storage, cloud: null, catalog });
    try {
      await persistence.initialize();
      const save = makeSave();
      save.player = { ...save.player, job: 'swordsman', level: 20, ap: 95 };
      save.quests = { q01: { status: 'claimed', counters: { snail: 3 } }, q02: { status: 'claimed', counters: { town: 1 } } };
      save.visitedMaps.push('town');
      save.location = { mapId: 'town', spawnId: 'center' };
      persistence.checkpoint(save);
      await vi.waitFor(() => expect(storage.setItem).toHaveBeenCalledTimes(1));

      const wounded = { ...save, player: { ...save.player, hp: save.player.hp - 1 } };
      persistence.checkpoint(wounded);
      expect(storage.setItem).toHaveBeenCalledTimes(1);
      const branch = applyProgressAction(wounded.player, { type: 'advanceJob', specialization: 'guardian' }, rulesCatalog);
      if (!branch.ok) throw new Error(branch.message);
      persistence.checkpoint({ ...wounded, player: branch.value });

      await vi.waitFor(() => expect(storage.setItem).toHaveBeenCalledTimes(2));
      const stored = storage.entries.get(localSaveKeyForGame(gameId));
      const { data } = JSON.parse(stored!) as { data: GameProfile };
      expect(data.characters[data.activeCharacterId!]!.player).toMatchObject({
        hp: wounded.player.hp, specialization: 'guardian', advancedSkillEquipped: true,
      });
    } finally {
      persistence.dispose();
    }
  });

  it.each([
    ['key bindings', { bindings: { moveRight: 'KeyD', interact: 'KeyF' } }],
    ['master volume', { masterVolume: 0.45 }],
    ['music volume', { musicVolume: 0.2 }],
    ['sound effect volume', { sfxVolume: 0 }],
    ['mute', { muted: true }],
  ] as const)('writes local %s changes and resets inside the ordinary save interval', async (_label, patch) => {
    const storage = new MemoryStorage();
    const gameId = BRIGHTWOOD_GAME_ID;
    const persistence = createPersistence({ gameId, storage, cloud: null, catalog });
    const key = localSaveKeyForGame(gameId);
    const readSettings = () => (JSON.parse(storage.entries.get(key)!) as { data: GameProfile }).data.settings;
    try {
      await persistence.initialize();
      const save = makeSave();
      persistence.checkpoint(save);
      await vi.waitFor(() => expect(storage.setItem).toHaveBeenCalledTimes(1));

      const settings = { ...save.settings, ...patch };
      persistence.checkpoint({ ...save, settings });
      await Promise.resolve();
      expect(readSettings()).toEqual(settings);

      persistence.checkpoint(save);
      await Promise.resolve();
      expect(readSettings()).toEqual(save.settings);
    } finally {
      persistence.dispose();
    }
  });

  it.each([1, 2, 3, 4, 5])('requires explicit, verified backup before upgrading local format %i', async (formatVersion) => {
    const storage = new MemoryStorage();
    const key = localSaveKeyForGame('maplewood-swordsman', import.meta.env.DEV);
    const oldData = makeSave();
    oldData.player.name = `format-${formatVersion}`;
    oldData.quests = { q01: { status: 'active', counters: { snail: 2 } } };
    const raw = JSON.stringify({ formatVersion, data: legacySaveData(oldData), savedAt: '2025-01-01T00:00:00.000Z' });
    storage.entries.set(key, raw);
    const statuses: SaveStatus[] = [];
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage, cloud: null, catalog,
      onStatus: (status) => statuses.push(status),
    });

    const loaded = await persistence.initialize();
    expect(loaded).toMatchObject({
      mode: 'local',
      status: 'upgradeRequired',
      data: oldData,
      saveUpgrade: { formatVersion, source: 'local' },
    });
    persistence.checkpoint({ ...oldData, player: { ...oldData.player, coins: oldData.player.coins + 1 } });
    expect(storage.entries.get(key)).toBe(raw);
    expect(storage.setItem).not.toHaveBeenCalled();

    persistence.confirmSaveUpgrade();
    const backupKey = `${key}:format${formatVersion}-backup`;
    expect(storage.entries.get(backupKey)).toBe(raw);
    const upgraded = JSON.parse(storage.entries.get(key)!) as { formatVersion: number; data: GameProfile };
    expect(upgraded.formatVersion).toBe(SAVE_FORMAT_VERSION);
    expect(upgraded.data).toEqual(profileFromLegacySave(oldData));
    expect(statuses).toContain('localSaved');
    persistence.dispose();
  });

  it('stops local upgrade when the format backup key contains different bytes', async () => {
    const storage = new MemoryStorage();
    const key = localSaveKeyForGame('maplewood-swordsman', import.meta.env.DEV);
    const oldData = makeSave();
    const raw = JSON.stringify({ formatVersion: 4, data: legacySaveData(oldData), savedAt: '2025-01-01T00:00:00.000Z' });
    const backupKey = `${key}:format4-backup`;
    storage.entries.set(key, raw);
    storage.entries.set(backupKey, 'different backup bytes');
    const statuses: SaveStatus[] = [];
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage, cloud: null, catalog,
      onStatus: (status) => statuses.push(status),
    });

    expect((await persistence.initialize()).status).toBe('upgradeRequired');
    persistence.confirmSaveUpgrade();
    expect(statuses).toContain('incompatible');
    expect(storage.entries.get(key)).toBe(raw);
    expect(storage.entries.get(backupKey)).toBe('different backup bytes');
    expect(storage.setItem).not.toHaveBeenCalled();
    persistence.dispose();
  });

  it('queues simultaneous local upgrades and asks the stale tab to reload the first result', async () => {
    const storage = new MemoryStorage();
    const key = localSaveKeyForGame(BRIGHTWOOD_GAME_ID, import.meta.env.DEV);
    const backupKey = `${key}:format4-backup`;
    const raw = JSON.stringify({ formatVersion: 4, data: legacySaveData(makeSave()), savedAt: '2025-01-01T00:00:00.000Z' });
    storage.entries.set(key, raw);
    let release!: () => void;
    let queue = new Promise<void>(resolve => { release = resolve; });
    const lockRequests: string[] = [];
    const withLocalWriteLock = <Result>(name: string, write: () => Result): Promise<Result> => {
      lockRequests.push(name);
      const result = queue.then(write);
      queue = result.then(() => {});
      return result;
    };
    const options = { gameId: BRIGHTWOOD_GAME_ID, storage, cloud: null, catalog, withLocalWriteLock };
    const first = createPersistence(options);
    const staleStatuses: SaveStatus[] = [];
    const stale = createPersistence({ ...options, onStatus: (status) => staleStatuses.push(status) });
    expect((await first.initialize()).status).toBe('upgradeRequired');
    expect((await stale.initialize()).status).toBe('upgradeRequired');

    first.confirmSaveUpgrade();
    stale.confirmSaveUpgrade();
    const bytesBeforeRelease = storage.entries.get(key);
    release();
    expect(bytesBeforeRelease).toBe(raw);
    expect(lockRequests).toEqual([key, key]);
    await expect(first.flush()).resolves.toBe(true);
    await waitForStatus(staleStatuses, 'localConflict');
    expect(storage.entries.get(backupKey)).toBe(raw);
    expect(JSON.parse(storage.entries.get(key)!).formatVersion).toBe(SAVE_FORMAT_VERSION);
    expect(storage.setItem.mock.calls.map(([name]) => name)).toEqual([backupKey, key]);
    first.dispose();
    stale.dispose();
  });

  it('stops local upgrade when the exact backup cannot be read back', async () => {
    const entries = new Map<string, string>();
    const setItem = vi.fn((storageKey: string, value: string) => entries.set(storageKey, value));
    const storage: StorageLike = {
      getItem: (storageKey) => storageKey.endsWith(':format4-backup') ? null : entries.get(storageKey) ?? null,
      setItem,
      removeItem: (storageKey) => entries.delete(storageKey),
    };
    const key = localSaveKeyForGame('maplewood-swordsman', import.meta.env.DEV);
    const oldData = makeSave();
    const raw = JSON.stringify({ formatVersion: 4, data: legacySaveData(oldData), savedAt: '2025-01-01T00:00:00.000Z' });
    entries.set(key, raw);
    const statuses: SaveStatus[] = [];
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage, cloud: null, catalog,
      onStatus: (status) => statuses.push(status),
    });

    expect((await persistence.initialize()).status).toBe('upgradeRequired');
    persistence.confirmSaveUpgrade();
    expect(statuses).toContain('saveError');
    expect(entries.get(key)).toBe(raw);
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(setItem).toHaveBeenCalledWith(`${key}:format4-backup`, raw);
    persistence.dispose();
  });

  it('waits for explicit cloud upgrade confirmation and never retries an incompatible write as format 4', async () => {
    const oldData = makeSave();
    const incompatible = Object.assign(new Error('format is not supported by the published game'), {
      machineCode: 'SAVE_FORMAT_INCOMPATIBLE',
    });
    const statuses: SaveStatus[] = [];
    const saveProgress = vi.fn(async () => { throw incompatible; });
    const cloud = cloudPort({
      loadProgress: vi.fn(async () => ({
        data: legacySaveData(oldData),
        revision: 7,
        formatVersion: 4,
        gameVersion: 'test',
        updatedAt: '2025-01-01T00:00:00.000Z',
      })),
      saveProgress,
    });
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage: null, cloud, catalog,
      onStatus: (status) => statuses.push(status),
    });

    const loaded = await persistence.initialize();
    expect(loaded).toMatchObject({ status: 'upgradeRequired', saveUpgrade: { formatVersion: 4, source: 'cloud' }, data: oldData });
    expect(saveProgress).not.toHaveBeenCalled();
    persistence.confirmSaveUpgrade();
    await waitForStatus(statuses, 'incompatible');
    expect(saveProgress).toHaveBeenCalledTimes(1);
    expect(saveProgress.mock.calls[0]?.[0]).toMatchObject({ formatVersion: SAVE_FORMAT_VERSION, revision: 7 });
    await persistence.retry();
    expect(saveProgress).toHaveBeenCalledTimes(1);
    persistence.dispose();
  });

  it('continues to reject unknown quests and counters under format 5 validation', () => {
    const unknownQuest = makeSave();
    unknownQuest.quests = { q999: { status: 'active', counters: {} } };
    const questResult = validateSave(unknownQuest, catalog);
    expect(questResult.ok).toBe(false);
    if (!questResult.ok) expect(questResult.message).toContain('未知任務');

    const unknownCounter = makeSave();
    unknownCounter.quests = { q01: { status: 'active', counters: { 'unlisted-target': 1 } } };
    const counterResult = validateSave(unknownCounter, catalog);
    expect(counterResult.ok).toBe(false);
    if (!counterResult.ok) expect(counterResult.message).toContain('計數器');
  });

  it('rejects saves over 64 KiB without truncating data', () => {
    const oversized = makeSave();
    oversized.player.name = 'a'.repeat(65 * 1024);
    const result = validateSave(oversized, catalog);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain('64 KiB');
    expect(oversized.player.name).toHaveLength(65 * 1024);
  });

  it('accepts the Frost Isles as a visited location in the existing save format', () => {
    const existingFormatSave = makeSave();
    existingFormatSave.location = { mapId: 'frost-shore', spawnId: 'left' };
    existingFormatSave.visitedMaps.push('frost-shore');

    const result = validateSave(existingFormatSave, catalog);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.location).toEqual({ mapId: 'frost-shore', spawnId: 'left' });
  });
  it('loads a format-1 save from before q12 existed and derives q12 without rewriting quest state', async () => {
    const oldSave = makeSave();
    oldSave.player.level = 30;
    oldSave.player.ap = 145;
    oldSave.visitedMaps.push('town');
    const claimedQuests: SaveData['quests'] = {};
    for (const questId of ['q01', 'q02', 'q03', 'q04', 'q05', 'q06', 'q07', 'q08', 'q09', 'q10', 'q11'] as const) {
      const quest = catalog.world.quests[questId]!;
      const counters: Record<string, number> = {};
      for (const objective of quest.objectives) {
        if (objective.type === 'kill' || objective.type === 'reach') counters[objective.targetId] = objective.count;
      }
      claimedQuests[questId] = { status: 'claimed', counters };
    }
    oldSave.quests = claimedQuests;
    const storage = new MemoryStorage();
    const key = localSaveKeyForGame('maplewood-swordsman', import.meta.env.DEV);
    storage.entries.set(key, JSON.stringify({
      formatVersion: 1,
      data: legacySaveData(oldSave),
      savedAt: new Date(0).toISOString(),
    }));
    const persistence = createPersistence({ gameId: 'maplewood-swordsman', storage, cloud: null, catalog });

    const outcome = await persistence.initialize();
    expect(outcome).toMatchObject({ mode: 'local', status: 'upgradeRequired', saveUpgrade: { formatVersion: 1, source: 'local' } });
    if (outcome.status === 'upgradeRequired' && outcome.data) {
      expect(outcome.data.quests).not.toHaveProperty('q12');
      expect(getQuestView(outcome.data, 'q12', catalog).status).toBe('available');
    }
    persistence.dispose();
  });
  it('accepts a format-1 save with q12 claimed and no q13 record', () => {
    const legacy = makeSave();
    legacy.player.level = 30;
    legacy.player.ap = 145;
    const questIds = ['q01', 'q02', 'q03', 'q04', 'q05', 'q06', 'q07', 'q08', 'q09', 'q10', 'q11', 'q12'] as const;
    legacy.quests = Object.fromEntries(questIds.map((questId) => {
      const counters: Record<string, number> = {};
      for (const objective of catalog.world.quests[questId]!.objectives) {
        if (objective.type === 'kill' || objective.type === 'reach') counters[objective.targetId] = objective.count;
      }
      return [questId, { status: 'claimed', counters }];
    })) as SaveData['quests'];

    const result = validateSave(legacy, catalog);
    expect(SAVE_FORMAT_VERSION).toBe(9);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.quests).not.toHaveProperty('q13');
      expect(getQuestView(result.value, 'q13', catalog).status).toBe('available');
    }
  });
  it('retries a lost cloud result with identical data, revision, and request ID', async () => {
    const statuses: SaveStatus[] = [];
    const firstError = new Error('response lost');
    let attempt = 0;
    const saveProgress = vi.fn(async (input) => {
      attempt += 1;
      if (attempt === 1) throw firstError;
      return { ...input, saved: true as const, gameVersion: 'test', updatedAt: new Date(0).toISOString() };
    });
    const cloud = cloudPort({ saveProgress });
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage: null, cloud, catalog,
      onStatus: (status) => statuses.push(status),
    });
    await persistence.initialize();
    const data = makeSave();
    persistence.checkpoint(data);
    data.player.name = 'changed after checkpoint';
    await waitForStatus(statuses, 'saveError');
    await persistence.retry();
    await waitForStatus(statuses, 'saved');
    expect(saveProgress).toHaveBeenCalledTimes(2);
    expect(saveProgress.mock.calls[1]?.[0]).toEqual(saveProgress.mock.calls[0]?.[0]);
    persistence.dispose();
  });

  it('stops at revision conflict and does not overwrite with later snapshots', async () => {
    const statuses: SaveStatus[] = [];
    const conflict = Object.assign(new Error('revision conflict'), {
      code: 409,
      machineCode: 'SAVE_REVISION_CONFLICT',
    });
    const cloud = cloudPort({ saveProgress: vi.fn(async () => { throw conflict; }) });
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage: null, cloud, catalog,
      onStatus: (status) => statuses.push(status),
    });
    await persistence.initialize();
    persistence.checkpoint(makeSave());
    await waitForStatus(statuses, 'conflict');
    persistence.checkpoint({ ...makeSave(), location: { mapId: 'town', spawnId: 'center' } });
    expect(cloud.saveProgress).toHaveBeenCalledTimes(1);
    persistence.dispose();
  });

  it('ignores a stale save response after invalidation', async () => {
    const statuses: SaveStatus[] = [];
    const pendingSave: { resolve?: (saved: CloudSaved) => void } = {};
    const saveProgress = vi.fn((input: CloudSaveInput) => new Promise<CloudSaved>((resolve) => {
      pendingSave.resolve = resolve;
      void input;
    }));
    const cloud = cloudPort({
      saveProgress,
    });
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage: null, cloud, catalog,
      onStatus: (status) => statuses.push(status),
    });
    await persistence.initialize();
    persistence.checkpoint(makeSave());
    await vi.waitFor(() => expect(pendingSave.resolve).toBeTypeOf('function'));
    persistence.invalidate();
    const input = saveProgress.mock.calls[0]?.[0];
    const resolveSave = pendingSave.resolve;
    if (!input || !resolveSave) throw new Error('Expected a pending cloud save.');
    resolveSave({ ...input, saved: true, gameVersion: 'test', updatedAt: new Date(0).toISOString() });
    await Promise.resolve();
    expect(statuses).not.toContain('saved');
    persistence.dispose();
  });

  /** Behaves like the platform's preview host: checks revision, bumps it, and the SDK returns null. */
  function previewHost(overrides: Partial<CloudPort> = {}) {
    let stored: CloudRecord | null = null;
    const saved: { name: string; revision: number }[] = [];
    const cloud = cloudPort({
      ready: vi.fn(async (): Promise<CloudReady> => ({ mode: 'preview', progressAvailable: false, capabilities: [] })),
      loadProgress: vi.fn(async () => stored),
      saveProgress: vi.fn(async (input: CloudSaveInput) => {
        if (input.revision !== (stored?.revision ?? 0)) {
          throw Object.assign(new Error('預覽進度版本衝突，請重新讀取'), { machineCode: 'SAVE_REVISION_CONFLICT' });
        }
        const profile = input.data as unknown as GameProfile;
        saved.push({ name: profile.characters[profile.activeCharacterId!]!.player.name, revision: input.revision });
        stored = { data: input.data, revision: input.revision + 1, formatVersion: input.formatVersion, gameVersion: 'x', updatedAt: new Date(0).toISOString() };
        return null;
      }),
      ...overrides,
    });
    return { cloud, saved };
  }

  const namedSave = (name: string): SaveData => {
    const save = makeSave();
    save.player.name = name;
    return save;
  };

  const openPreview = async (cloud: CloudPort, statuses: SaveStatus[]) => {
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage: new MemoryStorage(), cloud, catalog,
      onStatus: (status) => statuses.push(status),
    });
    await persistence.initialize();
    return persistence;
  };

  it('keeps preview saves working across later saves by rereading the revision each time', async () => {
    const { cloud, saved } = previewHost();
    const statuses: SaveStatus[] = [];
    const persistence = await openPreview(cloud, statuses);

    for (const name of ['第一', '第二', '第三']) {
      persistence.checkpoint(namedSave(name));
      await expect(persistence.flush()).resolves.toBe(true);
    }

    expect(saved).toEqual([{ name: '第一', revision: 0 }, { name: '第二', revision: 1 }, { name: '第三', revision: 2 }]);
    expect(statuses).not.toContain('saved');
    expect(statuses).not.toContain('conflict');
    expect(statuses.at(-1)).toBe('previewOnly');
    persistence.dispose();
  });

  it('sends the queued preview save with the new revision and flushes only after it', async () => {
    const { cloud, saved } = previewHost();
    const statuses: SaveStatus[] = [];
    const persistence = await openPreview(cloud, statuses);

    persistence.checkpoint(namedSave('第一'));
    persistence.checkpoint(namedSave('第二'));
    persistence.checkpoint(namedSave('最新'));
    await expect(persistence.flush()).resolves.toBe(true);

    expect(saved.at(-1)).toEqual({ name: '最新', revision: saved.length - 1 });
    expect(statuses).not.toContain('conflict');
    persistence.dispose();
  });

  it('reports a failed preview reread, keeps the queued save, and recovers on retry', async () => {
    const host = previewHost();
    const load = host.cloud.loadProgress as ReturnType<typeof vi.fn>;
    const statuses: SaveStatus[] = [];
    const persistence = await openPreview(host.cloud, statuses);
    load.mockRejectedValueOnce(new Error('預覽讀取失敗'));

    persistence.checkpoint(namedSave('第一'));
    await waitForStatus(statuses, 'saveError');
    persistence.checkpoint(namedSave('第二'));
    await expect(persistence.flush()).resolves.toBe(false);
    expect(host.saved).toEqual([{ name: '第一', revision: 0 }]);

    await persistence.retry();
    await expect(persistence.flush()).resolves.toBe(true);
    expect(host.saved).toEqual([{ name: '第一', revision: 0 }, { name: '第二', revision: 1 }]);
    expect(statuses).not.toContain('conflict');
    expect(statuses).not.toContain('saved');
    persistence.dispose();
  });

  it('stops preview writes when the reread reports lost authorization', async () => {
    const host = previewHost();
    const load = host.cloud.loadProgress as ReturnType<typeof vi.fn>;
    const statuses: SaveStatus[] = [];
    const persistence = await openPreview(host.cloud, statuses);
    load.mockRejectedValueOnce(Object.assign(new Error('登入失效'), { code: 401 }));

    persistence.checkpoint(namedSave('第一'));
    await waitForStatus(statuses, 'authLost');
    persistence.checkpoint(namedSave('第二'));
    await expect(persistence.flush()).resolves.toBe(false);
    expect(host.saved).toHaveLength(1);
    persistence.dispose();
  });

  it('ignores a preview reread that finishes after the session was invalidated', async () => {
    const host = previewHost();
    const load = host.cloud.loadProgress as ReturnType<typeof vi.fn>;
    const statuses: SaveStatus[] = [];
    const persistence = await openPreview(host.cloud, statuses);
    let finishLoad: (record: CloudRecord | null) => void = () => undefined;
    load.mockImplementationOnce(() => new Promise((resolve) => { finishLoad = resolve; }));

    persistence.checkpoint(namedSave('第一'));
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(2));
    persistence.invalidate();
    const statusCount = statuses.length;
    finishLoad(null);
    await Promise.resolve();
    await Promise.resolve();
    expect(statuses.length).toBe(statusCount);
    persistence.dispose();
  });

  it('keeps a real null save as unavailable instead of rereading', async () => {
    const cloud = cloudPort({ saveProgress: vi.fn(async () => null) });
    const statuses: SaveStatus[] = [];
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage: new MemoryStorage(), cloud, catalog,
      onStatus: (status) => statuses.push(status),
    });
    await persistence.initialize();
    persistence.checkpoint(makeSave());
    await waitForStatus(statuses, 'unavailable');
    expect(cloud.loadProgress).toHaveBeenCalledTimes(1);
    expect(statuses).not.toContain('saved');
    persistence.dispose();
  });

  it('keeps preview saves diagnostic even when the port returns a saved-shaped result', async () => {
    const statuses: SaveStatus[] = [];
    const cloud = cloudPort({
      ready: vi.fn(async (): Promise<CloudReady> => ({ mode: 'preview', progressAvailable: false, capabilities: [] })),
    });
    const persistence = createPersistence({
      gameId: 'maplewood-swordsman', storage: new MemoryStorage(), cloud, catalog,
      onStatus: (status) => statuses.push(status),
    });
    const outcome = await persistence.initialize();
    expect(outcome).toMatchObject({ mode: 'preview', status: 'previewOnly', data: null });
    persistence.checkpoint(makeSave());
    await waitForStatus(statuses, 'previewOnly');
    expect(statuses).not.toContain('saved');
    expect(cloud.saveProgress).toHaveBeenCalledTimes(1);
    persistence.dispose();
  });
});

describe('local saves shared between tabs', () => {
  const GAME = 'maplewood-swordsman';
  const key = localSaveKeyForGame(GAME, import.meta.env.DEV);

  const openTab = (storage: StorageLike, statuses: SaveStatus[] = [], withLocalWriteLock?: PersistenceOptions['withLocalWriteLock']) => createPersistence({
    gameId: GAME, storage, cloud: null, catalog, withLocalWriteLock, onStatus: (status) => statuses.push(status),
  });

  const seedStorage = (storage: MemoryStorage): GameProfile => {
    const profile = profileFromLegacySave(makeSave());
    storage.entries.set(key, JSON.stringify({ formatVersion: SAVE_FORMAT_VERSION, data: profile, savedAt: '2026-11-01T00:00:00.000Z' }));
    return profile;
  };

  const changed = (profile: GameProfile, name: string, warehouse: GameProfile['warehouse'] = []): GameProfile => {
    const next = structuredClone(profile);
    next.characters[next.activeCharacterId!]!.player.name = name;
    next.warehouse = warehouse;
    return next;
  };

  it('does not rewrite an unchanged checkpoint or cause another tab to conflict', async () => {
    const storage = new MemoryStorage();
    const profile = seedStorage(storage);
    const original = storage.entries.get(key);
    const first = openTab(storage);
    const second = openTab(storage);
    await first.initialize();
    await second.initialize();

    second.checkpointProfile!(profile);
    await expect(second.flush()).resolves.toBe(true);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.entries.get(key)).toBe(original);

    first.checkpointProfile!(changed(profile, 'New progress'));
    await expect(first.flush()).resolves.toBe(true);
    expect(storedProfile(storage).characters[profile.activeCharacterId!]?.player.name).toBe('New progress');
    first.dispose();
    second.dispose();
  });

  const storedProfile = (storage: MemoryStorage): GameProfile =>
    (JSON.parse(storage.entries.get(key)!) as { data: GameProfile }).data;

  it('checks shared progress inside the lock before a second tab can write', async () => {
    const storage = new MemoryStorage();
    const profile = seedStorage(storage);
    const queued: Array<() => void> = [];
    const requested = vi.fn<(key: string) => void>();
    const withLocalWriteLock = <Result>(key: string, write: () => Result): Promise<Result> => {
      requested(key);
      return new Promise((resolve) => queued.push(() => resolve(write())));
    };
    const statuses: SaveStatus[] = [];
    const first = openTab(storage, [], withLocalWriteLock);
    const second = openTab(storage, statuses, withLocalWriteLock);
    await first.initialize();
    await second.initialize();

    first.checkpointProfile!(changed(profile, 'First tab'));
    second.checkpointProfile!(changed(profile, 'Second tab'));
    const firstSaved = first.flush();
    const secondSaved = second.flush();
    await Promise.resolve();

    expect(requested.mock.calls.map(([name]) => name)).toEqual([key, key]);
    expect(storage.setItem).not.toHaveBeenCalled();
    queued.shift()!();
    queued.shift()!();
    await expect(firstSaved).resolves.toBe(true);
    await expect(secondSaved).resolves.toBe(false);
    expect(statuses.at(-1)).toBe('localConflict');
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(storedProfile(storage).characters[profile.activeCharacterId!]?.player.name).toBe('First tab');
    first.dispose();
    second.dispose();
  });

  it('preserves the checkpoint for retry when the browser declines the lock request', async () => {
    const storage = new MemoryStorage();
    const profile = seedStorage(storage);
    const statuses: SaveStatus[] = [];
    const acquire = vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
      .mockRejectedValueOnce(new Error('Lock unavailable'));
    const withLocalWriteLock = async <Result>(_key: string, write: () => Result): Promise<Result> => {
      await acquire();
      return write();
    };
    const tab = openTab(storage, statuses, withLocalWriteLock);
    await tab.initialize();

    tab.checkpointProfile!(changed(profile, 'Retry'));
    await expect(tab.flush()).resolves.toBe(false);
    expect(statuses.at(-1)).toBe('saveError');
    expect(storage.setItem).not.toHaveBeenCalled();

    await tab.retry();
    await expect(tab.flush()).resolves.toBe(true);
    expect(storedProfile(storage).characters[profile.activeCharacterId!]?.player.name).toBe('Retry');
    tab.dispose();
  });

  it('rejects the stale tab, keeps the newer character and warehouse, and resumes after reloading', async () => {
    const storage = new MemoryStorage();
    const profile = seedStorage(storage);
    const statuses: SaveStatus[] = [];
    const stale = openTab(storage, statuses);
    const newer = openTab(storage);
    await stale.initialize();
    await newer.initialize();

    newer.checkpointProfile!(changed(profile, 'Newer', [{ itemId: 'small-red', quantity: 1 }]));
    await expect(newer.flush()).resolves.toBe(true);
    const newerRaw = storage.entries.get(key);

    stale.checkpointProfile!(changed(profile, 'Stale'));
    await expect(stale.flush()).resolves.toBe(false);
    expect(statuses).toContain('localConflict');
    expect(storage.entries.get(key)).toBe(newerRaw);
    expect(storedProfile(storage).warehouse).toEqual([{ itemId: 'small-red', quantity: 1 }]);

    // Nothing but a reload clears it: later saves, retries and upgrades stay out of storage.
    const writes = storage.setItem.mock.calls.length;
    const statusCount = statuses.length;
    stale.checkpoint(makeSave());
    stale.checkpointProfile!(changed(profile, 'Stale again'));
    await stale.retry();
    stale.confirmSaveUpgrade();
    await expect(stale.flush()).resolves.toBe(false);
    expect(storage.setItem.mock.calls.length).toBe(writes);
    expect(statuses.slice(statusCount)).toEqual([]);

    stale.invalidate();
    const reloaded = await stale.initialize();
    expect(reloaded.profile?.characters[profile.activeCharacterId!]?.player.name).toBe('Newer');
    expect(reloaded.profile?.warehouse).toEqual([{ itemId: 'small-red', quantity: 1 }]);
    stale.checkpointProfile!(changed(reloaded.profile!, 'Resumed', reloaded.profile!.warehouse));
    await expect(stale.flush()).resolves.toBe(true);
    expect(storedProfile(storage).characters[profile.activeCharacterId!]?.player.name).toBe('Resumed');
    stale.dispose();
    newer.dispose();
  });

  it('rejects the later writer when both tabs started without a save', async () => {
    const storage = new MemoryStorage();
    const first = openTab(storage);
    const second = openTab(storage);
    await first.initialize();
    await second.initialize();
    const profile = profileFromLegacySave(makeSave());

    first.checkpointProfile!(changed(profile, 'First'));
    await expect(first.flush()).resolves.toBe(true);
    second.checkpointProfile!(changed(profile, 'Second'));
    await expect(second.flush()).resolves.toBe(false);

    expect(storedProfile(storage).characters[profile.activeCharacterId!]?.player.name).toBe('First');
    first.dispose();
    second.dispose();
  });

  it('does not recreate a save that was removed elsewhere', async () => {
    const storage = new MemoryStorage();
    const profile = seedStorage(storage);
    const statuses: SaveStatus[] = [];
    const tab = openTab(storage, statuses);
    await tab.initialize();
    storage.entries.delete(key);

    tab.checkpointProfile!(changed(profile, 'Gone'));
    await expect(tab.flush()).resolves.toBe(false);

    expect(statuses).toContain('localConflict');
    expect(storage.entries.has(key)).toBe(false);
    tab.dispose();
  });

  it('keeps saving across consecutive writes, a first save and a retried failed write', async () => {
    const storage = new MemoryStorage();
    const onStatus = vi.fn();
    const tab = createPersistence({ gameId: GAME, storage, cloud: null, catalog, onStatus });
    await tab.initialize();
    const profile = profileFromLegacySave(makeSave());

    tab.checkpointProfile!(changed(profile, 'One'));
    await expect(tab.flush()).resolves.toBe(true);
    tab.checkpointProfile!(changed(profile, 'Two'));
    await expect(tab.flush()).resolves.toBe(true);

    const savedBytes = storage.entries.get(key);
    storage.setItem.mockImplementationOnce(() => { throw new DOMException('Storage quota exceeded', 'QuotaExceededError'); });
    tab.checkpointProfile!(changed(profile, 'Three'));
    await expect(tab.flush()).resolves.toBe(false);
    expect(onStatus.mock.lastCall?.slice(0, 2)).toEqual([
      'saveError', '本機儲存空間不足，這次進度尚未保存。請釋出空間後重試保存。',
    ]);
    expect(storage.entries.get(key)).toBe(savedBytes);
    expect(storedProfile(storage).characters[profile.activeCharacterId!]?.player.name).toBe('Two');
    await tab.retry();
    await expect(tab.flush()).resolves.toBe(true);
    expect(storedProfile(storage).characters[profile.activeCharacterId!]?.player.name).toBe('Three');
    tab.dispose();
  });

  it('keeps saving after a format upgrade', async () => {
    const storage = new MemoryStorage();
    const oldData = makeSave();
    storage.entries.set(key, JSON.stringify({ formatVersion: 4, data: legacySaveData(oldData), savedAt: '2025-01-01T00:00:00.000Z' }));
    const statuses: SaveStatus[] = [];
    const tab = openTab(storage, statuses);
    const outcome = await tab.initialize();
    expect(outcome.status).toBe('upgradeRequired');
    tab.confirmSaveUpgrade();
    expect(statuses).toContain('localSaved');

    tab.checkpointProfile!(changed(outcome.profile!, 'Upgraded'));
    await expect(tab.flush()).resolves.toBe(true);
    expect(storedProfile(storage).characters[outcome.profile!.activeCharacterId!]?.player.name).toBe('Upgraded');
    tab.dispose();
  });

  it('keeps saving after a legacy import', async () => {
    const storage = new MemoryStorage();
    const target = localSaveKeyForGame(BRIGHTWOOD_GAME_ID, import.meta.env.DEV);
    const profile = profileFromLegacySave(makeSave());
    storage.entries.set(localSaveKeyForGame(LEGACY_GAME_ID, import.meta.env.DEV),
      JSON.stringify({ formatVersion: SAVE_FORMAT_VERSION, data: profile, savedAt: '2026-01-01T00:00:00.000Z' }));
    const tab = createPersistence({ gameId: BRIGHTWOOD_GAME_ID, storage, cloud: null, catalog });
    expect((await tab.initialize()).legacyImportAvailable).toBe(true);
    expect((await tab.importLegacySave!()).status).toBe('ready');

    tab.checkpointProfile!(changed(profile, 'Imported'));
    await expect(tab.flush()).resolves.toBe(true);
    const saved = JSON.parse(storage.entries.get(target)!) as { data: GameProfile };
    expect(saved.data.characters[profile.activeCharacterId!]?.player.name).toBe('Imported');
    tab.dispose();
  });

  it('rechecks the destination after a first checkpoint ahead of a legacy import', async () => {
    const storage = new MemoryStorage();
    const source = localSaveKeyForGame(LEGACY_GAME_ID, import.meta.env.DEV);
    const target = localSaveKeyForGame(BRIGHTWOOD_GAME_ID, import.meta.env.DEV);
    const profile = profileFromLegacySave(makeSave());
    const legacyRaw = JSON.stringify({ formatVersion: SAVE_FORMAT_VERSION, data: profile, savedAt: '2026-01-01T00:00:00.000Z' });
    storage.entries.set(source, legacyRaw);

    let release!: () => void;
    let lock = new Promise<void>((resolve) => { release = resolve; });
    const withLocalWriteLock = <Result>(name: string, write: () => Result): Promise<Result> => {
      expect(name).toBe(target);
      const result = lock.then(write);
      lock = result.then(() => {});
      return result;
    };
    const options = { gameId: BRIGHTWOOD_GAME_ID, storage, cloud: null, catalog, withLocalWriteLock };
    const first = createPersistence(options);
    const legacy = createPersistence(options);
    await first.initialize();
    expect((await legacy.initialize()).legacyImportAvailable).toBe(true);

    first.checkpointProfile!(changed(profile, 'New adventurer'));
    const save = first.flush();
    await Promise.resolve();
    const importing = legacy.importLegacySave!();
    const targetBeforeRelease = storage.entries.get(target);
    release();

    expect(targetBeforeRelease).toBeUndefined();
    await expect(save).resolves.toBe(true);
    const loaded = await importing;
    expect(loaded.data?.player.name).toBe('New adventurer');
    expect(loaded.legacyImportMessage).toContain('舊版匯入已取消');
    expect(storage.entries.get(source)).toBe(legacyRaw);
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    first.dispose();
    legacy.dispose();
  });
});

describe('discarding an unreadable local save', () => {
  const GAME = 'maplewood-swordsman';
  const key = localSaveKeyForGame(GAME, import.meta.env.DEV);
  const backupKey = `${key}:unreadable-backup`;
  const corrupt = '{not json';

  const openOnCorruptSave = async (storage: MemoryStorage) => {
    storage.entries.set(key, corrupt);
    const tab = createPersistence({ gameId: GAME, storage, cloud: null, catalog });
    expect((await tab.initialize()).status).toBe('loadError');
    return tab;
  };

  const namedProfile = (name: string): GameProfile => {
    const profile = profileFromLegacySave(makeSave());
    profile.characters[profile.activeCharacterId!]!.player.name = name;
    return profile;
  };

  it('keeps what another tab created after both showed the corrupt save', async () => {
    const storage = new MemoryStorage();
    const stale = await openOnCorruptSave(storage);
    const other = await openOnCorruptSave(storage);

    expect(await other.discardUnreadableLocalSave?.()).toBe(true);
    other.invalidate();
    await other.initialize();
    other.checkpointProfile!(namedProfile('NewHero'));
    await expect(other.flush()).resolves.toBe(true);
    const created = storage.entries.get(key);

    expect(await stale.discardUnreadableLocalSave?.()).toBe(false);
    expect(storage.entries.get(key)).toBe(created);
    expect(storage.entries.get(backupKey)).toBe(corrupt);
    stale.dispose();
    other.dispose();
  });

  it('does nothing when the save was repaired or already removed', async () => {
    const storage = new MemoryStorage();
    const tab = await openOnCorruptSave(storage);

    storage.entries.set(key, 'repaired elsewhere');
    expect(await tab.discardUnreadableLocalSave?.()).toBe(false);
    expect(storage.entries.get(key)).toBe('repaired elsewhere');

    storage.entries.delete(key);
    expect(await tab.discardUnreadableLocalSave?.()).toBe(false);

    expect(storage.entries.has(backupKey)).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.removeItem).not.toHaveBeenCalled();
    tab.dispose();
  });

  it('keeps a replacement written while the corrupt bytes are being backed up', async () => {
    const storage = new MemoryStorage();
    const tab = await openOnCorruptSave(storage);
    const replacement = JSON.stringify({ formatVersion: SAVE_FORMAT_VERSION, data: namedProfile('NewHero'), savedAt: '2026-12-03' });
    storage.setItem.mockImplementationOnce((name, value) => {
      storage.entries.set(name, value);
      return storage.entries.set(key, replacement);
    });

    expect(await tab.discardUnreadableLocalSave?.()).toBe(false);
    expect(storage.entries.get(key)).toBe(replacement);
    expect(storage.entries.get(backupKey)).toBe(corrupt);
    expect(storage.removeItem).not.toHaveBeenCalled();
    tab.dispose();
  });

  it('waits for the same local write lock before deciding which bytes to back up', async () => {
    const storage = new MemoryStorage();
    storage.entries.set(key, corrupt);
    let release!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const withLocalWriteLock = async <Result>(name: string, write: () => Result): Promise<Result> => {
      expect(name).toBe(key);
      await gate;
      return write();
    };
    const tab = createPersistence({ gameId: GAME, storage, cloud: null, catalog, withLocalWriteLock });
    expect((await tab.initialize()).status).toBe('loadError');
    const backingUp = tab.discardUnreadableLocalSave?.();
    const beforeRelease = storage.entries.get(key);
    const replacement = JSON.stringify({ formatVersion: SAVE_FORMAT_VERSION, data: namedProfile('NewHero'), savedAt: '2026-12-03' });
    storage.entries.set(key, replacement);
    release();

    expect(beforeRelease).toBe(corrupt);
    expect(await backingUp).toBe(false);
    expect(storage.entries.get(key)).toBe(replacement);
    expect(storage.removeItem).not.toHaveBeenCalled();
    tab.dispose();
  });

  it('adds a new backup instead of refusing or replacing a different one', async () => {
    const storage = new MemoryStorage();
    storage.entries.set(backupKey, 'older corrupt bytes');
    storage.entries.set(`${backupKey}:2`, 'another corrupt save');
    const tab = await openOnCorruptSave(storage);

    expect(await tab.discardUnreadableLocalSave?.()).toBe(true);

    expect(storage.entries.has(key)).toBe(false);
    expect(storage.entries.get(backupKey)).toBe('older corrupt bytes');
    expect(storage.entries.get(`${backupKey}:2`)).toBe('another corrupt save');
    expect(storage.entries.get(`${backupKey}:3`)).toBe(corrupt);
    tab.dispose();
  });

  it('reuses a backup that already holds the same bytes', async () => {
    const storage = new MemoryStorage();
    storage.entries.set(`${backupKey}`, 'older corrupt bytes');
    storage.entries.set(`${backupKey}:2`, corrupt);
    const tab = await openOnCorruptSave(storage);

    expect(await tab.discardUnreadableLocalSave?.()).toBe(true);

    expect(storage.entries.has(key)).toBe(false);
    expect(storage.entries.has(`${backupKey}:3`)).toBe(false);
    expect(storage.entries.get(`${backupKey}:2`)).toBe(corrupt);
    tab.dispose();
  });

  it('keeps the save when the backup cannot be written or read back', async () => {
    const storage = new MemoryStorage();
    const tab = await openOnCorruptSave(storage);

    storage.setItem.mockImplementationOnce(() => { throw new Error('quota'); });
    expect(await tab.discardUnreadableLocalSave?.()).toBe(false);
    expect(storage.entries.get(key)).toBe(corrupt);

    storage.setItem.mockImplementationOnce((name: string) => storage.entries.set(name, 'truncated'));
    expect(await tab.discardUnreadableLocalSave?.()).toBe(false);
    expect(storage.entries.get(key)).toBe(corrupt);
    expect(storage.removeItem).not.toHaveBeenCalled();
    tab.dispose();
  });

  it('can save again after discarding, and can discard a later corrupt save', async () => {
    const storage = new MemoryStorage();
    const tab = await openOnCorruptSave(storage);
    expect(await tab.discardUnreadableLocalSave?.()).toBe(true);
    expect(await tab.discardUnreadableLocalSave?.()).toBe(false);

    tab.invalidate();
    expect((await tab.initialize()).status).toBe('ready');
    tab.checkpointProfile!(namedProfile('Second life'));
    await expect(tab.flush()).resolves.toBe(true);

    storage.entries.set(key, '{corrupt again');
    tab.invalidate();
    expect((await tab.initialize()).status).toBe('loadError');
    expect(await tab.discardUnreadableLocalSave?.()).toBe(true);
    expect(storage.entries.has(key)).toBe(false);
    expect(storage.entries.get(backupKey)).toBe(corrupt);
    expect(storage.entries.get(`${backupKey}:2`)).toBe('{corrupt again');
    tab.dispose();
  });
});
