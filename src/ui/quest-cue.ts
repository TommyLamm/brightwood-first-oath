import type { MonsterDef, QuestView } from '../contracts/definitions.js';
import type { UiSnapshot } from '../contracts/ports.js';
import { combatTrialActions } from '../content/world/class-quests.js';
import { questCollectionSource } from '../domain/quests/selection.js';
import { questCueStyle, type QuestCueKind, type QuestNpcCueState } from '../render/quest-guidance.js';

type Objective = QuestView['objectives'][number];

const objectiveCues: Record<Objective['type'], QuestCueKind> = {
  kill: 'monster', collect: 'item', equip: 'item', reach: 'portal', inspect: 'inspect',
};

export function questObjectiveCue(objective: Objective): QuestCueKind {
  return objective.type === 'inspect' && combatTrialActions.has(objective.targetId) ? 'monster' : objectiveCues[objective.type];
}

export function questObjectiveDropSource(view: Pick<UiSnapshot, 'catalog'>, questId: string, objective: Objective): MonsterDef | undefined {
  if (objective.current >= objective.required) return undefined;
  if (objective.equipmentDropSource) return view.catalog.rules.monsters[objective.equipmentDropSource.monsterId];
  if (objective.type === 'collect') {
    return questCollectionSource(view.catalog, questId, objective.targetId)?.monster;
  }
}

export function makeQuestCueBadge(document: Document, kind: QuestCueKind, npcState?: QuestNpcCueState): HTMLElement {
  const appearance = questCueStyle(kind, npcState);
  const badge = document.createElement('span');
  badge.className = 'ms-quest-cue';
  badge.textContent = appearance.symbol;
  badge.style.color = '#' + appearance.color.toString(16);
  badge.setAttribute('aria-hidden', 'true');
  return badge;
}
