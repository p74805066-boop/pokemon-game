import { PcBoxes } from './pcStorage';
import { Direction, Inventory, MapId, MonsterInstance } from './types';
import { INITIAL_MAPS } from './worldData';

const SAVE_STORAGE_KEY = 'astral_chronicle_save_v1';

export interface SavedGameData {
  version: 1;
  selectedStarter: 'leafkit' | 'emberpup' | 'droplette';
  party: MonsterInstance[];
  pcBoxes?: PcBoxes;
  inventory: Inventory;
  coins: number;
  caughtSpecies: string[];
  collectedPickups: string[];
  claimedGifts: string[];
  defeatedTamers: string[];
  hasArenaCrest: boolean;
  earnedCrest: { ko: string; en: string };
  lastHealCenter?: 'healstation' | 'azure_center';
  mapId: MapId;
  tx: number;
  ty: number;
  dir: Direction;
  partnerX: number;
  partnerY: number;
  partnerDir: Direction;
  savedAt: number;
}

export function loadSavedGame(): SavedGameData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedGameData>;
    if (
      parsed.version !== 1 ||
      !Array.isArray(parsed.party) ||
      parsed.party.length === 0 ||
      !parsed.mapId ||
      !(parsed.mapId in INITIAL_MAPS) ||
      typeof parsed.tx !== 'number' ||
      typeof parsed.ty !== 'number'
    ) {
      return null;
    }
    return parsed as SavedGameData;
  } catch {
    return null;
  }
}

export function writeSavedGame(data: SavedGameData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearSavedGame(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
