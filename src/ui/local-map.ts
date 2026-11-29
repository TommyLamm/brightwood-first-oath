import type { MapDef, Vec2 } from '../contracts/index.js';
import type { DropState, UiSnapshot } from '../contracts/ports.js';
import { effectiveJob } from '../content/rules/jobs.js';
import { canChooseSpecialization, specializationMentors } from '../content/rules/specializations.js';
import { combatTrialActions } from '../content/world/class-quests.js';
import { INSPECTION_ACTOR_KEY } from '../content/world/npcs.js';
import { isQuestMonsterTarget, questLadderRoutes, type QuestTargets } from '../domain/quests/selection.js';
import { npcServiceCueAppearance, questCueStyle, type QuestNpcCueState } from '../render/quest-guidance.js';
import { questActorPortrait, visualIcon } from './illustrated-panels.js';
import { localMapPoint, type LocalMapFocus } from './local-map-model.js';
import { portalRequirements } from './world-map-model.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const playerMarkers = new WeakMap<HTMLDetailsElement, { element: HTMLElement; map?: MapDef; x?: number; y?: number }>();
const itemMarkers = new WeakMap<HTMLElement, {
  targetIds: ReadonlySet<string>; layer: HTMLElement; label: HTMLElement; signature: string;
  drops?: readonly DropState[]; nextExpiry: number;
}>();
function text<K extends keyof HTMLElementTagNameMap>(document: Document, tag: K, className: string, value: string) {
  const element = document.createElement(tag); element.className = className; element.textContent = value; return element;
}

function positionMarker(element: HTMLElement, point: Vec2): void {
  element.style.left = point.x + '%'; element.style.top = point.y + '%';
}

/** Read-only terrain guide: no map travel, encounter state or save writes. */
export function buildLocalMap(
  document: Document, view: UiSnapshot, map: MapDef, focus: LocalMapFocus | null | undefined,
  questExitId: string | null, targets: QuestTargets, npcState?: QuestNpcCueState,
): HTMLDetailsElement {
  const details = document.createElement('details');
  details.className = 'ms-local-map'; details.dataset.detailId = 'local-terrain:' + map.id;
  details.dataset.localMapId = map.id;
  details.open = focus?.kind === 'quest';
  const summary = text(document, 'summary', '', map.name + ' · 地形導覽');
  summary.dataset.focus = 'local-terrain:' + map.id;
  details.append(summary, text(document, 'p', 'ms-panel-note', '橫向位置與遊戲一致；縱向經縮放。實線是地面，長虛線是可下跳平台，短虛線是攀爬路線。'));
  const chart = text(document, 'div', 'ms-local-map__chart', '');
  chart.setAttribute('aria-hidden', 'true');
  const terrain = document.createElementNS(SVG_NS, 'svg');
  terrain.setAttribute('viewBox', '0 0 1000 240'); terrain.setAttribute('preserveAspectRatio', 'none');
  const point = (p: Vec2) => { const percent = localMapPoint(map, p)!; return { x: percent.x * 10, y: percent.y * 2.4 }; };
  const line = (from: Vec2, to: Vec2, className: string) => {
    const node = document.createElementNS(SVG_NS, 'line');
    const a = point(from); const b = point(to);
    for (const [name, value] of Object.entries({ x1: a.x, y1: a.y, x2: b.x, y2: b.y })) node.setAttribute(name, String(value));
    node.setAttribute('class', className); terrain.append(node);
  };
  for (const floor of map.footholds) line({ x: floor.x1, y: floor.y1 }, { x: floor.x2, y: floor.y2 }, floor.dropThrough ? 'is-platform' : 'is-ground');
  const questLadders = new Set(questLadderRoutes(map, view.catalog.rules.movement, targets).map(({ ladder }) => ladder.id));
  for (const ladder of map.ladders) {
    line({ x: ladder.x, y: ladder.topY }, { x: ladder.x, y: ladder.bottomY },
      questLadders.has(ladder.id) ? 'is-climb is-quest-climb' : 'is-climb');
  }
  for (const wall of map.walls) {
    const node = document.createElementNS(SVG_NS, 'rect');
    const a = point(wall); const b = point({ x: wall.x + wall.width, y: wall.y + wall.height });
    for (const [name, value] of Object.entries({ x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y })) node.setAttribute(name, String(value));
    node.setAttribute('class', 'is-wall'); terrain.append(node);
  }
  chart.append(terrain);
  const legend = text(document, 'ul', 'ms-local-map__legend', '');
  const codes = { npc: 'N', portal: 'P', monster: 'M', trial: 'T', inspect: 'I' } as const;
  const marker = (
    kind: keyof typeof codes, index: number, position: Vec2, label: string,
    { highlighted = false, state, actorKey }: { highlighted?: boolean; state?: QuestNpcCueState; actorKey?: string } = {},
  ) => {
    const code = codes[kind] + (index + 1);
    const mark = text(document, 'span', 'ms-local-map__marker is-' + kind, code);
    positionMarker(mark, localMapPoint(map, position)!); mark.title = label; chart.append(mark);
    const tag = state === 'ready' ? '可交付任務 · ' : state === 'available' ? '可接取任務 · ' : highlighted ? '目標：' : '';
    const entry = text(document, 'li', '', code + ' · ' + tag + label);
    if (highlighted) {
      mark.classList.add('is-target');
      entry.classList.add('is-target');
      if (kind !== 'portal' && kind !== 'monster' && focus?.kind === 'npc') {
        entry.setAttribute('aria-current', 'true');
        details.open = true;
      }
      const appearance = questCueStyle(kind === 'trial' ? 'monster' : kind, state);
      const cue = text(document, 'span', 'ms-local-map__cue', appearance.symbol);
      cue.style.color = '#' + appearance.color.toString(16);
      mark.prepend(cue);
      const portrait = questActorPortrait(document, view, actorKey);
      if (portrait) mark.append(portrait);
    }
    legend.append(entry);
    return mark;
  };
  const playerData = view.saveData?.player;
  const mentorId = playerData && canChooseSpecialization(playerData) ? specializationMentors[effectiveJob(playerData)] : null;
  const counts = { npc: 0, trial: 0, inspect: 0 };
  for (const placement of map.npcs) {
    const { npcId } = placement;
    const npc = view.catalog.world.npcs[npcId];
    const role = npcId === mentorId ? 'specialization' : npc?.role;
    const service = role === 'merchant' || role === 'healer' || role === 'specialization' ? role : undefined;
    const appearance = service ? npcServiceCueAppearance[service] : undefined;
    const label = (npc?.name ?? npcId) + (appearance ? ' · ' + appearance.label : '');
    const highlighted = focus?.kind === 'npc' ? npcId === focus.id : targets.npcs.has(npcId);
    const kind = combatTrialActions.has(npcId) ? 'trial' : npc?.actorKey === INSPECTION_ACTOR_KEY ? 'inspect' : 'npc';
    const state = kind === 'npc' && targets.npcs.has(npcId) ? npcState : undefined;
    const mark = marker(kind, counts[kind]++, placement, label, { highlighted, state, actorKey: npc?.actorKey });
    if (service && appearance) {
      const badge = text(document, 'span', 'ms-local-map__service is-' + service, appearance.symbol);
      badge.style.color = '#' + appearance.color.toString(16);
      mark.append(badge);
    }
  }
  let monsterCount = 0;
  if (targets.monsters.size) {
    for (const spawn of map.monsters) {
      if (!isQuestMonsterTarget(targets, map.id, spawn.monsterId)) continue;
      line({ x: spawn.roamLeft, y: spawn.y }, { x: spawn.roamRight, y: spawn.y }, 'is-monster-range');
      const monster = view.catalog.rules.monsters[spawn.monsterId];
      marker('monster', monsterCount, spawn, (monster?.name ?? spawn.monsterId) + '活動區', {
        highlighted: true, actorKey: monster?.actorKey,
      });
      monsterCount++;
    }
  }
  map.portals.forEach((portal, index) => {
    const target = view.catalog.world.maps[portal.targetMapId]?.name ?? portal.targetMapId;
    const requirement = portalRequirements(portal, view.saveData!, view.catalog);
    const mark = marker('portal', index, portal, '前往' + target + '：' + requirement.text, { highlighted: portal.id === questExitId });
    if (!requirement.open) {
      mark.classList.add('is-locked');
      mark.prepend(text(document, 'span', 'ms-portal-lock ms-local-map__lock', ''));
    }
  });
  const player = text(document, 'span', 'ms-local-map__player', '◆');
  player.hidden = true;
  player.title = '你在這裡'; player.dataset.localPlayer = ''; chart.append(player);
  playerMarkers.set(details, { element: player });
  const key = text(document, 'p', 'ms-local-map__key',
    (view.saveData?.location.mapId === map.id ? '◆ 你在這裡　' : '') + 'N 居民　P 出口'
      + (counts.trial > 0 ? '　T 試煉靶' : '')
      + (counts.inspect > 0 ? '　I 調查點' : '')
      + (monsterCount > 0 ? '　M 目標怪物活動區' : ''));
  if (questLadders.size > 0) key.append(text(document, 'span', 'ms-local-map__quest-ladder', '任務梯路'));
  details.append(chart, key, legend);
  if (view.saveData?.location.mapId === map.id && targets.items.size > 0) {
    const layer = text(document, 'div', '', '');
    const label = text(document, 'p', 'ms-local-map__key', '');
    label.hidden = true;
    chart.append(layer);
    details.append(label);
    itemMarkers.set(details, { targetIds: targets.items, layer, label, signature: '', nextExpiry: 0 });
  }
  updateLocalMapMarkers(details, view);
  return details;
}

/** Update live markers in place so gameplay does not reset atlas focus or scroll. */
export function updateLocalMapMarkers(guide: HTMLDetailsElement, view: UiSnapshot): void {
  if (!guide.open) return;
  const player = playerMarkers.get(guide);
  if (!player) return;
  const mapId = view.saveData?.location.mapId;
  const map = mapId && mapId === guide.dataset.localMapId ? view.catalog.world.maps[mapId] : undefined;
  const position = map ? view.playerPosition : null;
  if (player.map !== map || player.x !== position?.x || player.y !== position?.y) {
    player.map = map;
    player.x = position?.x;
    player.y = position?.y;
    const point = map && position ? localMapPoint(map, position) : null;
    const marker = player.element;
    if (marker.hidden !== !point) marker.hidden = !point;
    if (point) {
      const left = Math.round(point.x * 100) / 100 + '%';
      const top = Math.round(point.y * 100) / 100 + '%';
      if (marker.style.left !== left) marker.style.left = left;
      if (marker.style.top !== top) marker.style.top = top;
    }
  }

  const items = itemMarkers.get(guide);
  if (!items || !map) return;
  const floorDrops = view.localMapDrops;
  if (floorDrops === items.drops && view.nowMs < items.nextExpiry) return;
  items.drops = floorDrops;
  const drops = (floorDrops ?? []).filter((drop): drop is DropState & { itemId: string } =>
    drop.itemId !== null && items.targetIds.has(drop.itemId) && drop.expiresAtMs > view.nowMs);
  items.nextExpiry = drops.reduce((expiry, drop) => Math.min(expiry, drop.expiresAtMs), Infinity);
  const signature = drops.map(({ id }) => id).join(',');
  if (signature === items.signature) return;
  items.signature = signature;
  const { symbol, color } = questCueStyle('item');
  const names = new Map<string, number>();
  items.layer.replaceChildren(...drops.map(({ itemId, position, quantity }) => {
    const item = view.catalog.rules.items[itemId];
    const name = item?.name ?? itemId;
    names.set(name, (names.get(name) ?? 0) + quantity);
    const drop = text(guide.ownerDocument, 'span', 'ms-local-map__item', symbol);
    if (item) {
      const icon = visualIcon(guide.ownerDocument, view, item.iconKey, '');
      if (icon instanceof HTMLImageElement) drop.append(icon);
    }
    drop.style.color = '#' + color.toString(16);
    drop.title = name + ' ×' + quantity;
    positionMarker(drop, localMapPoint(map, position)!);
    return drop;
  }));
  items.label.hidden = drops.length === 0;
  items.label.textContent = symbol + ' 地上的任務道具　' + [...names].map(([name, count]) => name + ' ×' + count).join('、');
}
