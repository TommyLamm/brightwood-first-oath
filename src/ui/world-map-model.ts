import type { ContentCatalog, MapDef, Portal } from '../contracts/definitions.js';
import type { SaveData } from '../contracts/types.js';
import { classCatalog } from '../content/world/class-quests.js';
import {
  atlasScopeForMapId, isAncientRuinsMapId, isFrostMapId, isGoldSandMapId, type AtlasScope,
} from '../content/world/maps.js';
import { getQuestView } from '../domain/quests/index.js';
import { isPortalLocked } from '../app/interaction-target.js';

export { atlasScopeForMapId, isAncientRuinsMapId, isFrostMapId, isGoldSandMapId, type AtlasScope };

export type MapLandmark = { x: number; y: number; description: string };

/** Landmarks for Leaf Isle on the global archipelago chart. */
export const WORLD_LANDMARKS: Record<string, MapLandmark> = {
  camp: { x: 14, y: 60, description: '溪水與晨光環繞的小小營地。你的第一段冒險，從這裡啟程。' },
  town: { x: 23, y: 46, description: '森林中的溫暖城鎮。拜訪教官、補充藥水，在木葉間稍作歇息。' },
  'forest-edge': { x: 33, y: 57, description: '沿著溪流與木橋深入林間，嫩芽與史萊姆藏在道路兩旁。' },
  'mushroom-wood': { x: 38, y: 36, description: '巨大的菌傘遮蔽天光，孢子與森林的祕密在深處悄悄生長。' },
  'red-ridge': { x: 48, y: 29, description: '赭紅岩壁間蜿蜒的山路，通往被封印的古老礦區。' },
  'mine-gate': { x: 53, y: 46, description: '礦車與木樑停留在舊時光裡，岩石深處傳來守衛的回聲。' },
  'guardian-arena': { x: 52, y: 61, description: '古礦盡頭的石造祭壇。面對守衛，完成你的第一個誓約。' },
};

/** Coordinates belong to the Frost Isles chart; only real catalog maps are rendered. */
export const FROST_LANDMARKS: Record<string, MapLandmark> = {
  'frost-shore': { x: 20, y: 70, description: '越過守衛祭壇便抵達冰霧籠罩的雪痕海岸。霜牙雪狼沿岸巡行。' },
  'frost-pine-pass': { x: 50, y: 48, description: '冰甲蟹與霜牙雪狼在松林隘道出沒。沿隘道往東可抵達冰潮洞窟入口。' },
  'frost-tide-cavern': { x: 80, y: 25, description: '潮汐洞窟藏在冰峰之下，洞口隨著寒潮吐出幽藍霧氣。' },
};

/** Coordinates belong to the Gold Sand Sea chart; future nodes remain absent until playable. */
export const GOLD_SAND_LANDMARKS: Record<string, MapLandmark> = {
  'sand-glass-shore': { x: 20, y: 70, description: '琥珀色海岸與淺灣在日光下交錯，回望可見霜雪群島的航路。' },
  'sand-dune-pass': { x: 50, y: 48, description: '風切沙脊環抱著狹窄山道，流沙深處傳來甲殼摩擦聲。' },
  'sand-sunwell-basin': { x: 80, y: 25, description: '日井遺跡立在盆地中央，清泉從古老石環間湧出，甲蟲沿著高低交錯的沙脊巡行。' },
  'sand-sunwell-altar': { x: 92, y: 34, description: '日井祭壇矗立在日井盆地東側，日井守衛以雙拳守著青綠核心與古井誓約。' },
};

/** Coordinates belong to the Ancient Ruins chart; only real catalog maps are rendered. */
export const ANCIENT_RUINS_LANDMARKS: Record<string, MapLandmark> = {
  'ruins-tide-camp': { x: 16, y: 72, description: '潮濕石階與帆布營棚依著舊航標而建，斷鐘塔隱約立在海霧後方。' },
  'ruins-root-causeway': { x: 40, y: 55, description: '青綠盤根攀上白石斷柱，梯路連起尚可通行的石道。' },
  'ruins-echo-gallery': { x: 67, y: 39, description: '兩座回聲碑立於高台之間，長廊深處仍有巡鈴石獸守著舊航標。' },
  'ruins-bell-sanctum': { x: 86, y: 22, description: '閉合白石鐘室環抱著破碎石環，失序司鐘者仍在最深處守著誓鐘。' },
};

/** One global-chart marker stands for each playable region. */
export const FROST_ISLES_WORLD_LANDMARK = { x: 82, y: 18 };
export const GOLD_SAND_SEA_WORLD_LANDMARK = { x: 85, y: 53 };
export const ANCIENT_RUINS_WORLD_LANDMARK = { x: 69, y: 86 };

export type AtlasViewModel = {
  scope: AtlasScope;
  /** Real catalog maps in this scope which have an authored chart coordinate. */
  maps: MapDef[];
  selectedMap: MapDef | null;
  visitedMapIds: Set<string>;
  exploredCount: number;
  totalCount: number;
  allExploredCount: number;
  allMapCount: number;
};

/** Guardian arena saves are repaired to mine-gate when resumed; other saved maps keep their own label. */
export function savedProgressDisplayMapId(mapId: string): string {
  return mapId === 'guardian-arena' ? 'mine-gate' : mapId;
}

function landmarksForScope(scope: AtlasScope): Record<string, MapLandmark> {
  if (scope === 'frost') return FROST_LANDMARKS;
  if (scope === 'sand') return GOLD_SAND_LANDMARKS;
  if (scope === 'ruins') return ANCIENT_RUINS_LANDMARKS;
  return WORLD_LANDMARKS;
}

export function atlasViewModel(catalog: ContentCatalog, data: SaveData, selectedId: string | null): AtlasViewModel {
  const allMaps = Object.values(catalog.world.maps);
  const explicitlySelected = selectedId ? catalog.world.maps[selectedId] : undefined;
  const scope = explicitlySelected ? atlasScopeForMapId(explicitlySelected.id) : atlasScopeForMapId(data.location.mapId);
  const landmarks = landmarksForScope(scope);
  const maps = allMaps.filter(({ id }) => atlasScopeForMapId(id) === scope && Object.hasOwn(landmarks, id));
  const visitedMapIds = new Set([...data.visitedMaps, data.location.mapId]);
  const currentMap = maps.find(({ id }) => id === data.location.mapId) ?? null;
  const selectedMap = explicitlySelected && maps.some(({ id }) => id === explicitlySelected.id)
    ? explicitlySelected
    : currentMap ?? maps[0] ?? null;
  return {
    scope,
    maps,
    selectedMap,
    visitedMapIds,
    exploredCount: maps.filter(({ id }) => visitedMapIds.has(id)).length,
    totalCount: maps.length,
    allExploredCount: allMaps.filter(({ id }) => visitedMapIds.has(id)).length,
    allMapCount: allMaps.length,
  };
}

export type RegionOverview = {
  current: boolean;
  exploredCount: number;
  totalCount: number;
  entryRequirement: { open: boolean; text: string } | null;
};

function regionOverview(catalog: ContentCatalog, data: SaveData, scope: Exclude<AtlasScope, 'world'>, entryMapId: string, sourceScope: AtlasScope): RegionOverview {
  const maps = Object.values(catalog.world.maps);
  const landmarks = landmarksForScope(scope);
  const regionMaps = maps.filter(({ id }) => atlasScopeForMapId(id) === scope && Object.hasOwn(landmarks, id));
  const visited = new Set([...data.visitedMaps, data.location.mapId]);
  const entrance = maps
    .filter(({ id }) => atlasScopeForMapId(id) === sourceScope)
    .flatMap(({ portals }) => portals)
    .find(({ targetMapId }) => targetMapId === entryMapId);
  return {
    current: atlasScopeForMapId(data.location.mapId) === scope,
    exploredCount: regionMaps.filter(({ id }) => visited.has(id)).length,
    totalCount: regionMaps.length,
    entryRequirement: entrance ? portalRequirements(entrance, data, catalog) : null,
  };
}

export function frostIslesOverview(catalog: ContentCatalog, data: SaveData): RegionOverview {
  return regionOverview(catalog, data, 'frost', 'frost-shore', 'world');
}

export function goldSandSeaOverview(catalog: ContentCatalog, data: SaveData): RegionOverview {
  return regionOverview(catalog, data, 'sand', 'sand-glass-shore', 'frost');
}

export function ancientRuinsOverview(catalog: ContentCatalog, data: SaveData): RegionOverview {
  return regionOverview(catalog, data, 'ruins', 'ruins-tide-camp', 'sand');
}

export function mapLevelLabel(map: MapDef, catalog: ContentCatalog): string {
  const levels = map.monsters.map(({ monsterId }) => catalog.rules.monsters[monsterId]?.level)
    .filter((level): level is number => typeof level === 'number');
  if (!levels.length) return map.safe ? '安全城鎮' : '探索區域';
  const low = Math.min(...levels);
  const high = Math.max(...levels);
  return (map.boss ? '首領 ' : '怪物 ') + 'Lv.' + low + (high > low ? '–' + high : '');
}

export function portalRequirements(portal: Portal, data: SaveData, catalog: ContentCatalog): { open: boolean; text: string } {
  const unmet: string[] = [];
  const questId = portal.requiredQuestId;
  if (questId && data.quests[questId]?.status !== 'claimed') {
    const routeCatalog = classCatalog(catalog, data.player);
    const quest = routeCatalog.world.quests[questId];
    if (quest && data.quests[questId]?.status === 'active' && getQuestView(data, questId, routeCatalog).status === 'ready') {
      const npcName = routeCatalog.world.npcs[quest.turnInNpcId]?.name ?? '委託人';
      unmet.push('向' + npcName + '回報「' + quest.name + '」並領獎');
    } else {
      unmet.push('需完成「' + (quest?.name ?? questId) + '」並領獎');
    }
  }
  if (data.player.level < portal.minLevel) unmet.push('需要 Lv.' + portal.minLevel);
  return { open: unmet.length === 0, text: unmet.join('・') || '通道已開放' };
}

export function atlasRouteAccess(from: MapDef, to: MapDef, data: SaveData): { open: boolean; oneWayFromMapId: string | null } {
  const outbound = from.portals.some((portal) => portal.targetMapId === to.id && !isPortalLocked(data, portal));
  const inbound = to.portals.some((portal) => portal.targetMapId === from.id && !isPortalLocked(data, portal));
  return { open: outbound || inbound, oneWayFromMapId: outbound === inbound ? null : outbound ? from.id : to.id };
}

/** Planned areas are atlas information only; they are never added to the playable catalog or save data. */
export const PLANNED_REGIONS = [
  { id: 'planned-golden-sands', name: '黃金沙海', x: 85, y: 53, description: '海的另一側是金色沙漠，區域內容尚待開發。' },
  { id: 'planned-ancient-ruins', name: '遠古遺跡', x: 69, y: 86, description: '沉睡在南方海域的古老遺跡，區域內容尚待開發。' },
];
