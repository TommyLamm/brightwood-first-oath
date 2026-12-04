import type { UiSnapshot } from '../contracts/ports.js';
import { findTrackedQuestRoute } from '../app/quest-route.js';
import { isQuestMonsterTarget, questDestinationMapIds, questTargets, selectTrackerQuest, type QuestTargets } from '../domain/quests/selection.js';
import { combatTrialActions } from '../content/world/class-quests.js';
import { INSPECTION_ACTOR_KEY } from '../content/world/npcs.js';
import { questCueStyle, type QuestNpcCueState } from '../render/quest-guidance.js';
import { decorateControl } from './control-art.js';
import { questActorPortrait } from './illustrated-panels.js';
import {
  WORLD_LANDMARKS,
  FROST_LANDMARKS,
  FROST_ISLES_WORLD_LANDMARK,
  GOLD_SAND_LANDMARKS,
  GOLD_SAND_SEA_WORLD_LANDMARK,
  ANCIENT_RUINS_LANDMARKS,
  ANCIENT_RUINS_WORLD_LANDMARK,
  PLANNED_REGIONS,
  atlasRouteAccess,
  atlasScopeForMapId,
  atlasViewModel,
  ancientRuinsOverview,
  frostIslesOverview,
  goldSandSeaOverview,
  mapLevelLabel,
  portalRequirements,
} from './world-map-model.js';
import type { AtlasScope, MapLandmark, RegionOverview } from './world-map-model.js';
import { buildLocalMap } from './local-map.js';
import { canViewLocalMap, resolveQuestMapTarget, type LocalMapFocus } from './local-map-model.js';

function element<K extends keyof HTMLElementTagNameMap>(document: Document, tag: K, className: string, text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function mapButton(document: Document, id: string, label: string, className: string): HTMLButtonElement {
  const button = element(document, 'button', className, label);
  button.type = 'button';
  button.dataset.uiAction = 'select-map';
  button.dataset.mapId = id;
  button.dataset.focus = className + ':' + id;
  decorateControl(button, label, 'select-map', className.includes('locate') ? '#marker-player-v1' : '@icon-map');
  return button;
}

/** Informational atlas: selecting a landmark changes the chart selection, never the player's location. */
export function buildWorldMap(
  document: Document,
  view: UiSnapshot,
  selectedId: string | null,
  focus?: LocalMapFocus | null,
  trackedQuestId: string | null = null,
): HTMLElement {
  const root = element(document, 'div', 'ms-world-map');
  const data = view.saveData;
  if (!data) {
    root.append(element(document, 'p', 'ms-empty-state', '建立角色後，展開你的冒險地圖。'));
    return root;
  }

  const atlas = atlasViewModel(view.catalog, data, selectedId);
  const frostOverview = frostIslesOverview(view.catalog, data);
  const sandOverview = goldSandSeaOverview(view.catalog, data);
  const ruinsOverview = ancientRuinsOverview(view.catalog, data);
  const landmarks = atlas.scope === 'frost' ? FROST_LANDMARKS
    : atlas.scope === 'sand' ? GOLD_SAND_LANDMARKS
      : atlas.scope === 'ruins' ? ANCIENT_RUINS_LANDMARKS : WORLD_LANDMARKS;
  const candidatePlanned = atlas.scope === 'world' ? PLANNED_REGIONS.find(({ id }) => id === selectedId) : undefined;
  const planned = candidatePlanned?.id === 'planned-golden-sands' && sandOverview.totalCount > 0
    || candidatePlanned?.id === 'planned-ancient-ruins' && ruinsOverview.totalCount > 0
    ? undefined : candidatePlanned;
  const selected = planned ? null : atlas.selectedMap;
  if (!selected && !planned) return root;
  const selectedKey = planned?.id ?? selected?.id ?? '';
  const visited = atlas.visitedMapIds;

  const toolbar = element(document, 'div', 'ms-atlas-toolbar');
  const progress = element(document, 'div', 'ms-atlas-progress');
  const localOverview = atlas.scope === 'frost' ? frostOverview
    : atlas.scope === 'sand' ? sandOverview
      : atlas.scope === 'ruins' ? ruinsOverview : null;
  const regionName = atlas.scope === 'frost' ? '霜雪群島'
    : atlas.scope === 'sand' ? '黃金沙海'
      : atlas.scope === 'ruins' ? '遠古遺跡' : '木葉世界';
  const scopeLabel = atlas.scope === 'frost' ? 'FROST ISLES · 霜雪群島'
    : atlas.scope === 'sand' ? 'GOLDEN SANDS · 黃金沙海'
      : atlas.scope === 'ruins' ? 'ANCIENT RUINS · 遠古遺跡' : 'BRIGHTWOOD · FIRST OATH';
  const artworkStatus = element(document, 'p', 'ms-panel-note ms-atlas-hint ms-atlas-art-status', '正在載入底圖。可先選取地標。');
  artworkStatus.setAttribute('role', 'status');
  progress.append(
    element(document, 'span', 'ms-atlas-eyebrow', scopeLabel),
    element(document, 'strong', '', localOverview
      ? '已探索 ' + localOverview.exploredCount + ' / ' + localOverview.totalCount + ' 個地區'
      : '已探索 ' + atlas.allExploredCount + ' / ' + atlas.allMapCount + ' 個可玩地區'),
    artworkStatus,
  );
  const locate = mapButton(document, data.location.mapId, '⌖ 目前位置', 'ms-button ms-atlas-locate');
  toolbar.append(progress, locate);
  if (atlas.scope !== 'world') {
    const returnWorld = mapButton(document, 'guardian-arena', '← 世界總覽', 'ms-button ms-atlas-world-return');
    returnWorld.dataset.focus = 'atlas-region-map-toggle';
    returnWorld.title = '返回木葉世界總覽；只切換地圖圖表，不移動角色。';
    toolbar.append(returnWorld);
  }
  root.append(toolbar);

  const layout = element(document, 'div', 'ms-atlas-layout');
  const regionClass = atlas.scope === 'world' ? '' : ' ms-atlas-chart--' + atlas.scope;
  const chart = element(document, 'section', 'ms-atlas-chart' + regionClass);
  chart.setAttribute('aria-label', atlas.scope === 'world' ? '木葉世界群島總覽，點選地標查看區域'
    : regionName + '區域圖，選取地標查看區域情報');
  const artwork = element(document, 'img', 'ms-atlas-art', '');
  const chartUrl = atlas.scope === 'frost' ? 'assets/interface/region-frost-isles-map-v1.webp'
    : atlas.scope === 'sand' ? 'assets/interface/region-golden-sands-map-v1.webp'
      : atlas.scope === 'ruins' ? 'assets/interface/region-ancient-ruins-map-v1.webp'
        : 'assets/interface/world-map-background-v2.webp';
  artwork.alt = atlas.scope === 'frost'
    ? '霜雪群島手繪區域圖，雪痕海岸、霜松隘道與冰潮洞窟地形。'
    : atlas.scope === 'sand'
      ? '黃金沙海手繪區域圖，琥珀砂岸、砂丘關道與日井盆地地形。'
      : atlas.scope === 'ruins'
        ? '遠古遺跡手繪區域圖，標出潮痕營站與盤根石道。'
        : '木葉世界群島總覽；霜雪群島、黃金沙海與遠古遺跡可另行查看區域圖。';
  artwork.draggable = false;
  artwork.addEventListener('load', () => { artworkStatus.hidden = true; }, { once: true });
  artwork.addEventListener('error', () => {
    artwork.hidden = true;
    artworkStatus.textContent = '底圖載入失敗。可從地標查看路線。';
    chart.classList.add('is-art-unavailable');
  }, { once: true });
  const banner = element(document, 'div', 'ms-atlas-banner' + (atlas.scope === 'world' ? '' : ' ms-atlas-banner--' + atlas.scope));
  banner.append(
    element(document, 'span', '', atlas.scope === 'world' ? 'THE FIRST OATH' : 'REGIONAL CHART'),
    element(document, 'h3', '', regionName),
  );
  chart.append(artwork, banner);
  if (atlas.scope === 'world') {
    const compass = element(document, 'img', 'ms-atlas-compass');
    compass.alt = '';
    compass.draggable = false;
    compass.addEventListener('error', () => { compass.hidden = true; }, { once: true });
    const loadCompass = (): void => {
      if (chart.isConnected) compass.src = new URL('assets/interface/map-compass-rose-v1-display.png', document.baseURI).href;
    };
    artwork.addEventListener('load', loadCompass, { once: true });
    artwork.addEventListener('error', loadCompass, { once: true });
    chart.append(compass);
  }
  artwork.src = new URL(chartUrl, document.baseURI).href;

  const quest = focus?.kind === 'quest' ? view.questViews.find(({ questId }) => questId === focus.id)
    : selectTrackerQuest(view.questViews, trackedQuestId);
  const targets = questTargets(quest, view.catalog, { includeReachAlternatives: true });
  const npcState = quest?.status === 'available' || quest?.status === 'ready' ? quest.status : undefined;
  const questPinLabel = npcState === 'ready' ? '可交付任務' : npcState === 'available' ? '可接取任務' : '任務目標';
  const questPin = questCueStyle(npcState ? 'npc' : 'portal', npcState);
  const questRoute = quest ? findTrackedQuestRoute(data, view.catalog, view.questViews, quest.questId) : null;
  const exit = questRoute?.steps[0]?.exitId ?? null;
  const questOrigins = new Map(questRoute?.steps.map(({ fromMapId, toMapId }) => [routePair(fromMapId, toMapId), fromMapId]));
  const routes = buildRoutes(document, view, atlas.maps, landmarks, atlas.scope, questOrigins);
  chart.append(routes);
  for (const map of atlas.maps) {
    const landmark = landmarks[map.id];
    const current = map.id === data.location.mapId;
    const seen = visited.has(map.id);
    const status = current ? '目前位置' : seen ? '已探索' : '未探索';
    const button = mapButton(document, map.id, '', 'ms-atlas-landmark' + (atlas.scope === 'world' ? '' : ' ms-atlas-landmark--' + atlas.scope));
    button.classList.toggle('is-current', current);
    button.classList.toggle('is-visited', seen);
    button.classList.toggle('is-selected', map.id === selectedKey);
    button.style.left = landmark.x + '%';
    button.style.top = landmark.y + '%';
    button.setAttribute('aria-pressed', String(map.id === selectedKey));
    button.setAttribute('aria-label', map.name + '，' + status + '，' + mapLevelLabel(map, view.catalog));
    if (current) button.setAttribute('aria-current', 'location');
    button.title = map.name + ' · ' + status;
    const pin = element(document, 'span', 'ms-atlas-pin', current ? '◆' : seen ? '●' : '◇');
    pin.setAttribute('aria-hidden', 'true');
    button.append(pin, element(document, 'span', 'ms-atlas-label', map.name));
    if (current) button.append(element(document, 'span', 'ms-atlas-you', '你在這裡'));
    chart.append(button);
  }

  if (atlas.scope === 'world') {
    if (frostOverview.totalCount > 0) chart.append(buildRegionEntry(document, 'frost-shore', '霜雪群島', FROST_ISLES_WORLD_LANDMARK, 'frost', frostOverview));
    if (sandOverview.totalCount > 0) chart.append(buildRegionEntry(document, 'sand-glass-shore', '黃金沙海', GOLD_SAND_SEA_WORLD_LANDMARK, 'sand', sandOverview));
    if (ruinsOverview.totalCount > 0) chart.append(buildRegionEntry(document, 'ruins-tide-camp', '遠古遺跡', ANCIENT_RUINS_WORLD_LANDMARK, 'ruins', ruinsOverview));
    for (const region of PLANNED_REGIONS) {
      if (region.id === 'planned-golden-sands' && sandOverview.totalCount > 0) continue;
      if (region.id === 'planned-ancient-ruins' && ruinsOverview.totalCount > 0) continue;
      const button = mapButton(document, region.id, '', 'ms-atlas-landmark ms-atlas-landmark--planned');
      button.style.left = region.x + '%';
      button.style.top = region.y + '%';
      button.classList.toggle('is-selected', region.id === selectedKey);
      button.setAttribute('aria-pressed', String(region.id === selectedKey));
      button.setAttribute('aria-label', region.name + '，待開發，查看規劃狀態');
      button.append(element(document, 'span', 'ms-atlas-label', region.name), element(document, 'span', 'ms-atlas-planned-badge', '待開發'));
      chart.append(button);
    }
  }

  const destination = questRoute?.mapId ?? resolveQuestMapTarget(view.catalog, data, quest)?.id;
  const questMapIds = destination ? new Set([destination])
    : questDestinationMapIds(view.catalog.world, targets);
  let hasQuestPin = false;
  if (quest && questMapIds.size > 0) {
    const regions = new Set([...questMapIds].map(atlasScopeForMapId));
    for (const button of chart.querySelectorAll<HTMLButtonElement>('.ms-atlas-landmark[data-map-id]')) {
      const id = button.dataset.mapId!;
      const isTarget = button.classList.contains('ms-atlas-landmark--island')
        ? regions.has(atlasScopeForMapId(id)) : questMapIds.has(id);
      if (!isTarget) continue;
      const badge = element(document, 'span', 'ms-quest-cue ms-atlas-quest-pin', questPin.symbol);
      badge.style.color = '#' + questPin.color.toString(16);
      badge.setAttribute('aria-hidden', 'true');
      const label = questPinLabel + '「' + quest.title + '」';
      button.title += ' · ' + label;
      button.setAttribute('aria-label', button.getAttribute('aria-label') + '，' + label);
      button.append(badge);
      hasQuestPin = true;
    }
  }

  const questExitId = selected?.id === data.location.mapId ? exit : null;
  const terrainAvailable = Boolean(selected && canViewLocalMap(selected.id, data));
  const details = buildDetails(document, view, atlas.scope, selected, planned, landmarks, frostOverview, sandOverview, ruinsOverview,
    { targets, questExitId, terrainAvailable, npcState });
  layout.append(chart, details);
  root.append(layout);

  const legend = element(document, 'footer', 'ms-atlas-legend');
  legend.append(
    element(document, 'span', 'ms-atlas-legend-current', '◆ 目前位置'),
    element(document, 'span', '', '● 已探索'),
    element(document, 'span', '', '◇ 未探索'),
    element(document, 'span', '', atlas.scope === 'world' ? '虛線為島嶼間通道' : '虛線為區域通道'),
  );
  if (hasQuestPin) legend.append(element(document, 'span', '', questPin.symbol + ' ' + questPinLabel));
  if (routes.querySelector('.is-quest-route')) {
    legend.append(element(document, 'span', 'ms-atlas-legend-route', '➜ 任務路線'));
  }
  if (routes.querySelector('.is-one-way')) {
    legend.append(element(document, 'span', 'ms-atlas-legend-one-way', '➜ 單向通行'));
  }
  if (atlas.scope === 'world' && PLANNED_REGIONS.some(({ id }) => id === 'planned-golden-sands' && sandOverview.totalCount === 0
    || id === 'planned-ancient-ruins' && ruinsOverview.totalCount === 0)) {
    legend.append(element(document, 'span', '', '▧ 待開發'));
  }
  root.append(legend);
  if (selected && terrainAvailable) {
    root.insertBefore(buildLocalMap(document, view, selected, focus, questExitId, targets, npcState), layout);
  }
  return root;
}

function routePair(from: string, to: string): string {
  return from < to ? from + ':' + to : to + ':' + from;
}

function buildRoutes(
  document: Document,
  view: UiSnapshot,
  maps: UiSnapshot['catalog']['world']['maps'][string][],
  landmarks: Record<string, MapLandmark>,
  scope: AtlasScope,
  questOrigins: ReadonlyMap<string, string>,
): SVGSVGElement {
  const svg = 'http://www.w3.org/2000/svg';
  const routes = document.createElementNS(svg, 'svg');
  routes.setAttribute('viewBox', '0 0 100 100');
  routes.setAttribute('preserveAspectRatio', 'none');
  routes.setAttribute('class', 'ms-atlas-routes');
  routes.setAttribute('aria-hidden', 'true');
  const pairs = new Set<string>();
  const questRoutes: SVGPathElement[] = [];
  const defs = document.createElementNS(svg, 'defs');
  for (const [id, arrowClass] of [
    ['ms-atlas-route-arrow', 'ms-atlas-route-arrow'],
    ['ms-atlas-one-way-arrow', 'ms-atlas-route-arrow ms-atlas-route-arrow--one-way'],
  ] as const) {
    const marker = document.createElementNS(svg, 'marker');
    marker.id = id;
    marker.setAttribute('viewBox', '0 0 12 12');
    marker.setAttribute('markerUnits', 'userSpaceOnUse');
    marker.setAttribute('markerWidth', '3.5');
    marker.setAttribute('markerHeight', '3.5');
    marker.setAttribute('refX', '6');
    marker.setAttribute('refY', '6');
    marker.setAttribute('orient', 'auto');
    const arrow = document.createElementNS(svg, 'polygon');
    arrow.setAttribute('points', '1,1 11,6 1,11 3,6');
    arrow.setAttribute('class', arrowClass);
    marker.append(arrow);
    defs.append(marker);
  }
  routes.append(defs);
  const routeMaps = scope === 'world' ? Object.values(view.catalog.world.maps) : maps;
  const coordinate = (mapId: string): { x: number; y: number } | undefined => {
    const mapScope = atlasScopeForMapId(mapId);
    if (scope !== 'world') return mapScope === scope ? landmarks[mapId] : undefined;
    if (mapScope === 'frost') return FROST_ISLES_WORLD_LANDMARK;
    if (mapScope === 'sand') return GOLD_SAND_SEA_WORLD_LANDMARK;
    if (mapScope === 'ruins') return ANCIENT_RUINS_WORLD_LANDMARK;
    return landmarks[mapId];
  };
  for (const map of routeMaps) {
    const from = coordinate(map.id);
    if (!from) continue;
    for (const portal of map.portals) {
      const targetMap = view.catalog.world.maps[portal.targetMapId];
      if (!targetMap) continue;
      const fromScope = atlasScopeForMapId(map.id);
      const targetScope = atlasScopeForMapId(targetMap.id);
      if (scope === 'world' && fromScope === targetScope && fromScope !== 'world') continue;
      if (scope === 'world' && targetScope !== 'world'
        && targetMap.id !== 'frost-shore' && targetMap.id !== 'sand-glass-shore' && targetMap.id !== 'ruins-tide-camp') continue;
      const to = coordinate(targetMap.id);
      if (!to) continue;
      const pair = routePair(map.id, targetMap.id);
      if (pairs.has(pair)) continue;
      pairs.add(pair);
      const access = atlasRouteAccess(map, targetMap, view.saveData!);
      const path = document.createElementNS(svg, 'path');
      const midpointX = (from.x + to.x) / 2;
      const controlY = Math.min(from.y, to.y) - 2;
      const questOrigin = questOrigins.get(pair);
      const arrowFrom = questOrigin ?? access.oneWayFromMapId;
      if (arrowFrom) {
        const [start, end] = arrowFrom === map.id ? [from, to] : [to, from];
        // Split the same curve at its midpoint so the marker has a tangent and room away from pins.
        const midpointY = (start.y + 2 * controlY + end.y) / 4;
        path.setAttribute('d', `M ${start.x} ${start.y} Q ${(start.x + midpointX) / 2} ${(start.y + controlY) / 2} ${midpointX} ${midpointY} Q ${(midpointX + end.x) / 2} ${(controlY + end.y) / 2} ${end.x} ${end.y}`);
        path.setAttribute('class', questOrigin ? 'is-quest-route' : 'is-open is-one-way');
        path.setAttribute('marker-mid', questOrigin ? 'url(#ms-atlas-route-arrow)' : 'url(#ms-atlas-one-way-arrow)');
        if (questOrigin) questRoutes.push(path);
        else routes.append(path);
      } else {
        path.setAttribute('d', `M ${from.x} ${from.y} Q ${midpointX} ${controlY} ${to.x} ${to.y}`);
        path.setAttribute('class', access.open ? 'is-open' : 'is-locked');
        routes.append(path);
      }
    }
  }
  routes.append(...questRoutes);
  return routes;
}

function buildRegionEntry(
  document: Document,
  mapId: string,
  name: string,
  worldLandmark: { x: number; y: number },
  scope: 'frost' | 'sand' | 'ruins',
  overview: RegionOverview,
): HTMLButtonElement {
  return buildRegionEntryButton(document, mapId, name, worldLandmark, scope, overview);
}

function buildRegionEntryButton(
  document: Document,
  mapId: string,
  name: string,
  worldLandmark: { x: number; y: number },
  scope: 'frost' | 'sand' | 'ruins',
  overview: RegionOverview,
): HTMLButtonElement {
  const requirement = overview.entryRequirement;
  const current = overview.current;
  const seen = overview.exploredCount > 0;
  const button = mapButton(document, mapId, '', 'ms-atlas-landmark ms-atlas-landmark--island ms-atlas-landmark--island--' + scope);
  button.dataset.focus = 'atlas-region-map-toggle';
  button.style.left = worldLandmark.x + '%';
  button.style.top = worldLandmark.y + '%';
  button.classList.toggle('is-current', current);
  button.classList.toggle('is-visited', seen);
  const islandStatus = current ? '你在' + name : requirement?.open ? '通道已開放 · 查看區域' : '入口未開放 · 查看區域';
  const access = requirement?.text ?? '尚無已配置的入口通道';
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', name + '，' + overview.exploredCount + ' / ' + overview.totalCount + ' 個地區已探索；' + access + '。查看區域地圖，不會移動角色。');
  button.title = '查看' + name + '區域地圖；不會移動角色。入口狀態：' + access;
  const pin = element(document, 'span', 'ms-atlas-pin', current ? '◆' : seen ? '●' : '◇');
  pin.setAttribute('aria-hidden', 'true');
  button.append(pin, element(document, 'span', 'ms-atlas-label', name), element(document, 'span', current ? 'ms-atlas-you' : 'ms-atlas-island-status', islandStatus));
  return button;
}

function mapInhabitants(
  document: Document, view: UiSnapshot, kind: 'npc' | 'monster' | 'trial' | 'inspect', names: ReadonlyMap<string, string>,
  targetIds: ReadonlySet<string>, terrainAvailable: boolean,
  npcState?: QuestNpcCueState,
): HTMLElement {
  const heading = { npc: '居民', monster: '出沒', trial: '試煉靶', inspect: '調查點' }[kind];
  const list = element(document, 'p', 'ms-atlas-inhabitants', heading + '：');
  const { color, symbol } = questCueStyle(kind === 'trial' ? 'monster' : kind, npcState);
  let first = true;
  for (const [id, name] of names) {
    if (!first) list.append('、');
    first = false;
    if (!targetIds.has(id)) {
      list.append(name);
      continue;
    }
    const target = terrainAvailable
      ? element(document, 'button', 'ms-atlas-inhabitant-target ms-atlas-terrain-link')
      : element(document, 'strong', 'ms-atlas-inhabitant-target');
    if (target instanceof HTMLButtonElement) {
      target.type = 'button';
      target.dataset.uiAction = 'show-atlas-terrain';
      target.setAttribute('aria-label', '在地形導覽查看' + name);
    }
    const cue = element(document, 'span', 'ms-quest-cue', symbol);
    cue.style.color = '#' + color.toString(16);
    cue.setAttribute('aria-hidden', 'true');
    const actorKey = kind === 'monster' ? view.catalog.rules.monsters[id]?.actorKey : view.catalog.world.npcs[id]?.actorKey;
    const portrait = questActorPortrait(document, view, actorKey);
    target.append(cue);
    if (portrait) target.append(portrait);
    target.append(name, element(document, 'span', 'ms-atlas-target-description', '（任務目標）'));
    list.append(target);
  }
  return list;
}

function buildDetails(
  document: Document,
  view: UiSnapshot,
  scope: AtlasScope,
  selected: UiSnapshot['catalog']['world']['maps'][string] | null,
  planned: typeof PLANNED_REGIONS[number] | undefined,
  landmarks: Record<string, MapLandmark>,
  frostOverview: ReturnType<typeof frostIslesOverview>,
  sandOverview: ReturnType<typeof goldSandSeaOverview>,
  ruinsOverview: ReturnType<typeof ancientRuinsOverview>,
  { targets, questExitId, terrainAvailable, npcState }: {
    targets: QuestTargets; questExitId: string | null; terrainAvailable: boolean; npcState?: QuestNpcCueState;
  },
): HTMLElement {
  const details = element(document, 'aside', 'ms-atlas-details' + (scope === 'world' ? '' : ' ms-atlas-details--' + scope));
  details.setAttribute('aria-label', '區域詳情');
  details.setAttribute('aria-live', 'polite');
  if (planned) {
    details.append(
      element(document, 'span', 'ms-atlas-eyebrow', 'UNCHARTED · 待開發'),
      element(document, 'h3', 'ms-atlas-region-name', planned.name),
      element(document, 'p', 'ms-atlas-level', '待開發'),
      element(document, 'p', 'ms-atlas-description', planned.description),
      element(document, 'p', 'ms-atlas-hint', '此區域尚未開放，暫時沒有任務、怪物或可通行的傳點。'),
    );
  } else if (selected && view.saveData) {
    const data = view.saveData;
    const visited = new Set([...data.visitedMaps, data.location.mapId]);
    const status = selected.id === data.location.mapId ? '目前位置' : visited.has(selected.id) ? '已探索' : '未探索';
    const regionName = element(document, 'h3', 'ms-atlas-region-name', selected.name);
    regionName.tabIndex = -1;
    regionName.dataset.focus = 'atlas-region-name';
    details.append(
      element(document, 'span', 'ms-atlas-eyebrow', (scope === 'frost' ? 'FROST ISLES · ' : scope === 'sand' ? 'GOLDEN SANDS · ' : scope === 'ruins' ? 'ANCIENT RUINS · ' : 'REGION · ') + status),
      regionName,
      element(document, 'p', 'ms-atlas-level', mapLevelLabel(selected, view.catalog)),
      element(document, 'p', 'ms-atlas-description', landmarks[selected.id]?.description ?? ''),
    );
    const npcNames = new Map<string, string>();
    const trialNames = new Map<string, string>();
    const inspectionNames = new Map<string, string>();
    for (const { npcId } of selected.npcs) {
      const npc = view.catalog.world.npcs[npcId];
      const names = combatTrialActions.has(npcId) ? trialNames : npc?.actorKey === INSPECTION_ACTOR_KEY ? inspectionNames : npcNames;
      names.set(npcId, npc?.name ?? npcId);
    }
    const monsterNames = new Map(selected.monsters.map(({ monsterId }) => [monsterId, view.catalog.rules.monsters[monsterId]?.name ?? monsterId]));
    if (npcNames.size) details.append(mapInhabitants(document, view, 'npc', npcNames, targets.npcs, terrainAvailable, npcState));
    if (trialNames.size) details.append(mapInhabitants(document, view, 'trial', trialNames, targets.npcs, terrainAvailable));
    if (inspectionNames.size) details.append(mapInhabitants(document, view, 'inspect', inspectionNames, targets.npcs, terrainAvailable));
    if (monsterNames.size) {
      const questMonsters = new Set([...monsterNames.keys()].filter((id) => isQuestMonsterTarget(targets, selected.id, id)));
      details.append(mapInhabitants(document, view, 'monster', monsterNames, questMonsters, terrainAvailable));
    }
    const regionOverview = scope === 'frost' ? frostOverview : scope === 'sand' ? sandOverview : scope === 'ruins' ? ruinsOverview : null;
    const regionEntryMapId = scope === 'frost' ? 'frost-shore' : scope === 'sand' ? 'sand-glass-shore' : 'ruins-tide-camp';
    if (regionOverview && selected.id === regionEntryMapId && regionOverview.entryRequirement) {
      details.append(
        element(document, 'h4', 'ms-atlas-path-heading', scope === 'ruins' ? '遺跡航路入口' : '群島入口'),
        element(document, 'p', regionOverview.entryRequirement.open ? 'ms-atlas-condition is-open' : 'ms-atlas-condition', regionOverview.entryRequirement.text),
      );
    }
    details.append(element(document, 'h4', 'ms-atlas-path-heading', '相連區域'));
    for (const portal of selected.portals) {
      const target = view.catalog.world.maps[portal.targetMapId];
      if (!target) continue;
      const requirement = portalRequirements(portal, data, view.catalog);
      const row = element(document, 'div', 'ms-atlas-connection');
      const link = mapButton(document, target.id, '查看' + target.name, 'ms-atlas-region-link');
      row.append(link, element(document, 'span', requirement.open ? 'ms-atlas-condition is-open' : 'ms-atlas-condition', requirement.text));
      if (portal.id === questExitId) {
        row.classList.add('is-quest-route');
        row.prepend(element(document, 'span', 'ms-atlas-next-route', '↓ 下一段任務路線'));
      }
      const quest = view.questViews.find(({ questId, status }) => questId === portal.requiredQuestId && status !== 'claimed');
      if (quest) {
        const review = element(document, 'button', 'ms-button ms-button--secondary ms-atlas-quest-review', '查看解鎖任務');
        review.type = 'button';
        review.dataset.uiAction = 'select-quest';
        review.dataset.questId = quest.questId;
        review.dataset.focus = 'portal-quest:' + portal.id;
        review.setAttribute('aria-label', '查看通往' + target.name + '的解鎖任務「' + quest.title + '」');
        decorateControl(review, '查看解鎖任務', 'select-quest', '@icon-scroll');
        row.append(review);
      }
      details.append(row);
    }
  }


  const returnLabel = view.returnMapName ? '返回' + view.returnMapName : '返回木葉鎮';
  const returnTown = element(document, 'button', 'ms-button ms-button--primary ms-atlas-return', returnLabel);
  returnTown.type = 'button';
  returnTown.dataset.uiAction = 'return-town';
  decorateControl(returnTown, returnLabel, 'return-town');
  returnTown.dataset.focus = 'atlas-return-town';
  returnTown.disabled = !view.canReturnTown;
  returnTown.title = view.canReturnTown ? view.returnCaution ?? returnLabel : view.returnBlockMessage ?? '';
  if (view.canReturnTown && view.returnCaution) {
    const caution = element(document, 'p', 'ms-atlas-return-note', view.returnCaution);
    caution.id = 'ms-atlas-return-caution';
    returnTown.setAttribute('aria-describedby', caution.id);
    details.append(caution);
  }
  details.append(returnTown);
  if (returnTown.disabled && view.returnBlockMessage) details.append(element(document, 'p', 'ms-atlas-return-note', view.returnBlockMessage));
  if (view.pendingBossLoot) {
    details.append(element(document, 'p', 'ms-atlas-return-note', view.pendingBossLoot.name + '還在場上，離開前可先拾取。'));
  }
  details.append(element(document, 'p', 'ms-atlas-hint', '點選地標或相連區域可查看情報。'
    + (view.canReturnTown ? '可使用場景傳點，或按「' + returnLabel + '」直接移動角色。'
      : '使用場景中已開放的傳點可前往相連區域。')));
  return details;
}
