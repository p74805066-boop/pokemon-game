import { MonsterInstance } from './types';

export const MAX_PARTY_SIZE = 6;
export const PC_BOX_COUNT = 8;
export const PC_BOX_COLS = 6;
export const PC_BOX_ROWS = 5;
export const PC_BOX_CAPACITY = PC_BOX_COLS * PC_BOX_ROWS; // 30 per box
export const PC_TOTAL_CAPACITY = PC_BOX_COUNT * PC_BOX_CAPACITY; // 240 total

export type PcBoxSlots = (MonsterInstance | null)[];
export type PcBoxes = PcBoxSlots[];

export function createEmptyPcBox(): PcBoxSlots {
  return Array.from({ length: PC_BOX_CAPACITY }, () => null);
}

export function createEmptyPcBoxes(): PcBoxes {
  return Array.from({ length: PC_BOX_COUNT }, () => createEmptyPcBox());
}

export function normalizePcBoxes(raw?: unknown): PcBoxes {
  if (!Array.isArray(raw)) {
    return createEmptyPcBoxes();
  }
  return Array.from({ length: PC_BOX_COUNT }, (_, boxIdx) => {
    const rawBox = raw[boxIdx];
    if (!Array.isArray(rawBox)) {
      return createEmptyPcBox();
    }
    return Array.from({ length: PC_BOX_CAPACITY }, (_, slotIdx) => {
      const entry = rawBox[slotIdx];
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as MonsterInstance).uid === 'string' &&
        typeof (entry as MonsterInstance).speciesId === 'string'
      ) {
        return entry as MonsterInstance;
      }
      return null;
    });
  });
}

export function findFirstEmptyPcSlot(
  boxes: PcBoxes
): { boxIndex: number; slotIndex: number } | null {
  for (let b = 0; b < PC_BOX_COUNT; b++) {
    const box = boxes[b];
    if (!box) continue;
    for (let s = 0; s < PC_BOX_CAPACITY; s++) {
      if (box[s] === null) {
        return { boxIndex: b, slotIndex: s };
      }
    }
  }
  return null;
}

export function findFirstEmptySlotInBox(box: PcBoxSlots): number {
  return box.findIndex((slot) => slot === null);
}

export function insertMonsterIntoPc(
  boxes: PcBoxes,
  monster: MonsterInstance,
  preferredBoxIndex?: number
): { boxes: PcBoxes; boxNumber: number; slotIndex: number } | null {
  let targetBoxIdx = -1;
  let targetSlotIdx = -1;

  if (
    preferredBoxIndex !== undefined &&
    preferredBoxIndex >= 0 &&
    preferredBoxIndex < PC_BOX_COUNT
  ) {
    const emptyInPreferred = findFirstEmptySlotInBox(boxes[preferredBoxIndex]);
    if (emptyInPreferred >= 0) {
      targetBoxIdx = preferredBoxIndex;
      targetSlotIdx = emptyInPreferred;
    }
  }

  if (targetBoxIdx < 0) {
    const found = findFirstEmptyPcSlot(boxes);
    if (!found) return null;
    targetBoxIdx = found.boxIndex;
    targetSlotIdx = found.slotIndex;
  }

  const nextBoxes = boxes.map((box, bIdx) => {
    if (bIdx !== targetBoxIdx) return box;
    return box.map((slot, sIdx) => (sIdx === targetSlotIdx ? monster : slot));
  });

  return {
    boxes: nextBoxes,
    boxNumber: targetBoxIdx + 1,
    slotIndex: targetSlotIdx,
  };
}

export function countBoxMonsters(box: PcBoxSlots): number {
  let total = 0;
  for (let i = 0; i < box.length; i++) {
    if (box[i] !== null) total += 1;
  }
  return total;
}

export function countTotalPcMonsters(boxes: PcBoxes): number {
  let total = 0;
  for (let b = 0; b < boxes.length; b++) {
    total += countBoxMonsters(boxes[b]);
  }
  return total;
}
