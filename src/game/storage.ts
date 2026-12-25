import { PlayerProgress, SaveSlot } from './types';

const AUTO_KEY = 'tobin_save_auto_v1';
const SLOT_KEYS: Record<'slot1' | 'slot2' | 'slot3', string> = {
  slot1: 'tobin_save_slot1_v1',
  slot2: 'tobin_save_slot2_v1',
  slot3: 'tobin_save_slot3_v1',
};
const GRIMOIRE_KEY = 'tobin_grimoire_v1';

export function createInitialProgress(): PlayerProgress {
  return {
    currentNode: 'prologue',
    marks: { key: 0, shadow: 0, surprise: 0 },
    items: [],
    memories: [],
    route: 'estrada',
    visitedNodes: ['prologue'],
    choicesMade: {},
    unlockedCards: ['prologue'],
    playerX: 460,
    sawPrologue: false,
    skipCh15Ch16: false,
    updatedAt: Date.now(),
  };
}

export function saveToSlot(slotId: SaveSlot['slotId'], progress: PlayerProgress, customName?: string): void {
  try {
    const payload: PlayerProgress = {
      ...progress,
      updatedAt: Date.now(),
      label: customName || progress.label,
    };
    const key = slotId === 'auto' ? AUTO_KEY : SLOT_KEYS[slotId];
    localStorage.setItem(key, JSON.stringify(payload));
    mergeUnlockedCards(progress.unlockedCards);
  } catch {
    // Ignore storage quota issues
  }
}

export function loadFromSlot(slotId: SaveSlot['slotId']): PlayerProgress | null {
  try {
    const key = slotId === 'auto' ? AUTO_KEY : SLOT_KEYS[slotId];
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlayerProgress;
    if (!parsed || !parsed.currentNode || !parsed.marks) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function deleteSlot(slotId: SaveSlot['slotId']): void {
  try {
    const key = slotId === 'auto' ? AUTO_KEY : SLOT_KEYS[slotId];
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export function getAllSlots(): SaveSlot[] {
  return [
    { slotId: 'auto', name: 'Salvamento automático', data: loadFromSlot('auto') },
    { slotId: 'slot1', name: 'Ramo I', data: loadFromSlot('slot1') },
    { slotId: 'slot2', name: 'Ramo II', data: loadFromSlot('slot2') },
    { slotId: 'slot3', name: 'Ramo III', data: loadFromSlot('slot3') },
  ];
}

export function getUnlockedCardsGlobal(): string[] {
  try {
    const raw = localStorage.getItem(GRIMOIRE_KEY);
    if (!raw) return ['prologue'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : ['prologue'];
  } catch {
    return ['prologue'];
  }
}

export function mergeUnlockedCards(ids: string[]): string[] {
  const existing = new Set(getUnlockedCardsGlobal());
  ids.forEach((id) => existing.add(id));
  const merged = Array.from(existing);
  try {
    localStorage.setItem(GRIMOIRE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore
  }
  return merged;
}
