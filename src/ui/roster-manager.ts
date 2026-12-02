import type { CommandDraft, UiSnapshot } from '../contracts/index.js';
import { BAG_CAPACITY } from '../contracts/limits.js';
import { MAX_CHARACTER_SLOTS, WAREHOUSE_CAPACITY } from '../persistence/profile.js';
import type { ProfileAction } from '../persistence/profile-actions.js';
import { visualIcon } from './illustrated-panels.js';

const expanded = new Set<string>();

function rosterSection(
  document: Document, key: string, label: string, build: (section: HTMLDetailsElement) => void,
): HTMLDetailsElement {
  const section = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = label;
  summary.dataset.focus = 'roster-section:' + key;
  section.append(summary);
  let built = false;
  const populate = (): void => {
    if (built) return;
    built = true;
    build(section);
  };
  section.open = expanded.has(key);
  if (section.open) populate();
  section.addEventListener('toggle', () => {
    if (section.open) {
      expanded.add(key);
      populate();
    } else {
      expanded.delete(key);
    }
  });
  return section;
}

export function buildRosterManager(document: Document, view: UiSnapshot, dispatch: (draft: CommandDraft) => void): HTMLElement {
  const profile = view.profile!;
  const blocked = view.characterBusy === true || ['saving', 'saveError', 'conflict', 'localConflict'].includes(view.saveStatus);
  const button = (label: string, action: () => ProfileAction, parent: HTMLElement, disabled = false): HTMLButtonElement => {
    const node = document.createElement('button'); node.type = 'button'; node.className = 'ms-button ms-button--secondary';
    node.textContent = label; node.disabled = blocked || disabled;
    node.addEventListener('click', () => dispatch({ type: 'manageProfile', payload: action() })); parent.append(node);
    return node;
  };
  const input = (label: string, parent: HTMLElement, maxLength: number, initial = ''): HTMLInputElement => {
    const wrap = document.createElement('label'); wrap.textContent = label;
    const field = document.createElement('input'); field.type = 'text'; field.maxLength = maxLength; field.value = initial;
    wrap.append(field); parent.append(wrap); return field;
  };
  const root = rosterSection(document, 'root', '管理角色與共享倉庫', (section) => {
    const description = document.createElement('p');
    description.textContent = '四欄可擴至六欄。刪除會保留一名角色供恢復；共享倉庫只收背包物品，任務專用物品除外。';
    section.append(description);
    if (view.saveMessage) {
      const message = document.createElement('p');
      message.className = 'ms-warning ms-roster-status';
      message.textContent = view.saveMessage;
      message.setAttribute('role', 'status');
      section.append(message);
    }
    button(`增加角色欄位（${profile.slots.length}/${MAX_CHARACTER_SLOTS}）`, () => ({ type: 'expand' }), section, profile.slots.length >= MAX_CHARACTER_SLOTS);
    for (const character of Object.values(profile.characters)) {
      const { characterId, player } = character;
      section.append(rosterSection(document, characterId, player.name + '・角色管理／物品轉移', (group) => {
        const name = input('新名稱 ', group, 16, player.name);
        button('儲存新名稱', () => ({ type: 'rename', characterId, name: name.value }), group);
        const confirm = input('刪除前輸入目前完整名稱 ', group, player.name.length);
        button('刪除角色並保留恢復備份', () => ({ type: 'delete', characterId, confirmation: confirm.value }), group, !!profile.deletedCharacter);
        const list = (from: 'bag' | 'warehouse'): void => {
          const stacks = from === 'bag' ? player.bag : profile.warehouse ?? [];
          const area = document.createElement('section');
          area.dataset.rosterList = from;
          const title = document.createElement('h4');
          title.textContent = from === 'bag' ? `${player.name}的背包（${stacks.length}/${BAG_CAPACITY}）` : `共享倉庫（${stacks.length}/${WAREHOUSE_CAPACITY}）`;
          title.tabIndex = -1;
          area.append(title);
          if (!stacks.length) {
            const empty = document.createElement('p');
            empty.textContent = '目前沒有物品';
            area.append(empty);
          }
          stacks.forEach((stack, index) => {
            const item = view.catalog.rules.items[stack.itemId]!;
            const row = document.createElement('div');
            row.className = 'ms-roster-item';
            const icon = visualIcon(document, view, item.iconKey, item.name);
            icon.classList.add('ms-roster-item__icon');
            icon.setAttribute('aria-hidden', 'true');
            const label = document.createElement('span');
            label.className = 'ms-roster-item__label';
            label.textContent = item.name + ' ×' + stack.quantity;
            if (item.kind === 'quest') row.title = '任務物品無法轉移';
            row.append(icon, label);
            for (const quantity of stack.quantity > 1 ? [1, stack.quantity] : [1]) {
              const control = button((from === 'bag' ? '存入 ' : '取回 ') + quantity,
                () => ({ type: 'transfer', from, characterId, index, itemId: stack.itemId, quantity }), row, item.kind === 'quest');
              control.dataset.focus = `roster-transfer:${characterId}:${from}:${index}:${stack.itemId}:${quantity === 1 ? 'one' : 'stack'}`;
              control.dataset.rosterGroup = 'roster-section:' + characterId;
            }
            area.append(row);
          });
          group.append(area);
        };
        list('bag');
        list('warehouse');
      }));
    }
    const deleted = profile.deletedCharacter;
    if (deleted) {
      section.append(rosterSection(document, 'deleted', '已刪角色：' + deleted.player.name, (group) => {
        button('恢復到空欄位', () => ({ type: 'restore' }), group, profile.slots.every((slot) => slot.characterId !== null));
        const warning = document.createElement('p');
        warning.textContent = '永久清除會移除這名角色的恢復備份，之後無法在遊戲內恢復。';
        group.append(warning);
        const confirm = input('永久清除前輸入完整角色名稱 ', group, deleted.player.name.length);
        button('永久清除恢復備份', () => ({ type: 'purge', confirmation: confirm.value }), group);
      }));
    }
  });
  root.className = 'ms-roster-manager';
  return root;
}

export function placeRosterTransferNotice(row: HTMLElement, notice: HTMLElement): void {
  const document = row.ownerDocument;
  const feedback = document.createElement('div');
  feedback.className = 'ms-roster-item__feedback';
  feedback.append(notice);
  const destination = row.closest<HTMLElement>('[data-roster-list]')?.dataset.rosterList === 'bag' ? 'warehouse' : 'bag';
  const area = row.closest('details')?.querySelector<HTMLElement>(
    destination === 'warehouse' ? '[data-roster-list="warehouse"]' : '[data-roster-list="bag"]',
  );
  const heading = area?.querySelector<HTMLElement>('h4');
  if (area && heading) {
    const review = document.createElement('button');
    review.type = 'button';
    review.className = 'ms-button ms-button--small';
    review.textContent = destination === 'warehouse' ? '查看共享倉庫' : '查看角色背包';
    review.addEventListener('click', () => {
      const target = area.querySelector<HTMLButtonElement>('button:not(:disabled)') ?? heading;
      heading.scrollIntoView({ block: 'start' });
      target.focus();
    });
    feedback.append(review);
  }
  row.append(feedback);
}
