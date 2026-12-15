// Persistent IndexedDB + localStorage storage for Flow Music & custom user-uploaded BGM tracks

export type CustomBgmSlot =
  | 'center'
  | 'champion'
  | 'cave'
  | 'house'
  | 'plaza'
  | 'grassland'
  | 'building'
  | 'battle'
  | 'arena';

export type BgmSlotMode = 'flow' | 'custom' | 'default';

export interface CustomBgmSlotMeta {
  slot: CustomBgmSlot;
  labelKo: string;
  labelEn: string;
  descKo: string;
  descEn: string;
  suggestedFile: string;
  flowPageUrl: string;
  flowAudioUrl: string;
  flowTitle: string;
}

export interface StoredCustomBgmRecord {
  slot: CustomBgmSlot;
  fileName: string;
  mimeType: string;
  blob: Blob;
  updatedAt: number;
}

export interface BgmSlotState {
  slot: CustomBgmSlot;
  mode: BgmSlotMode;
  customFileName: string | null;
  customObjectUrl: string | null;
  customUpdatedAt: number | null;
}

export const CUSTOM_BGM_SLOTS: CustomBgmSlotMeta[] = [
  {
    slot: 'center',
    labelKo: '포켓몬 센터 BGM',
    labelEn: 'Pokémon Center BGM',
    descKo: '별빛마을 · 청람시티 포켓몬 센터 실내',
    descEn: 'Starlight Town & Azure City Pokémon Centers',
    suggestedFile: 'center_bgm.mp3',
    flowPageUrl: 'https://www.flowmusic.app/song/13f1ec10-821d-4462-a1bf-69e7ba1b0478',
    flowAudioUrl: 'https://media.flowmusic.app/clips/13f1ec10-821d-4462-a1bf-69e7ba1b0478.m4a',
    flowTitle: 'Rest & Restore',
  },
  {
    slot: 'champion',
    labelKo: '챔피언 배틀 BGM',
    labelEn: 'Champion Battle BGM',
    descKo: '청람 아레나 마스터(챔피언) 결전 배틀',
    descEn: 'Azure Arena Master / Champion Battle',
    suggestedFile: 'champion_bgm.mp3',
    flowPageUrl: 'https://www.flowmusic.app/song/235967d0-e4fc-4d73-9bd5-a07e83113b7a',
    flowAudioUrl: 'https://media.flowmusic.app/clips/235967d0-e4fc-4d73-9bd5-a07e83113b7a.m4a',
    flowTitle: "Rival's Challenge",
  },
  {
    slot: 'cave',
    labelKo: '동굴 BGM',
    labelEn: 'Cave BGM',
    descKo: '수정 동굴 탐험 구역',
    descEn: 'Crystal Cavern Exploration',
    suggestedFile: 'cave_bgm.mp3',
    flowPageUrl: 'https://www.flowmusic.app/song/85175009-02c0-4093-beeb-9e1b4efb9f93',
    flowAudioUrl: 'https://media.flowmusic.app/clips/85175009-02c0-4093-beeb-9e1b4efb9f93.m4a',
    flowTitle: 'Morning in the Loft',
  },
  {
    slot: 'house',
    labelKo: '집 BGM',
    labelEn: 'Home BGM',
    descKo: '주인공의 집 1층·2층 전용',
    descEn: "Player's House 1F & 2F",
    suggestedFile: 'home_bgm.mp3',
    flowPageUrl: 'https://www.flowmusic.app/song/756f218a-0c1c-4f69-b923-4b076a0fae31',
    flowAudioUrl: 'https://media.flowmusic.app/clips/756f218a-0c1c-4f69-b923-4b076a0fae31.m4a',
    flowTitle: 'First Companion',
  },
  {
    slot: 'plaza',
    labelKo: '광장 1, 2 BGM',
    labelEn: 'Plaza 1 & 2 BGM',
    descKo: '별빛마을 중앙 광장 · 청람시티 아스트랄 광장',
    descEn: 'Starlight Central Plaza & Azure Astral Plaza',
    suggestedFile: 'plaza_bgm.mp3',
    flowPageUrl: 'https://www.flowmusic.app/song/e3393074-31d4-4011-9023-1f8c45dc79f8',
    flowAudioUrl: 'https://media.flowmusic.app/clips/e3393074-31d4-4011-9023-1f8c45dc79f8.m4a',
    flowTitle: 'Verdant Trails',
  },
  {
    slot: 'grassland',
    labelKo: '초원 BGM',
    labelEn: 'Grassland BGM',
    descKo: '산들바람 들판길 - 푸른 초원 필드',
    descEn: 'Breezy Meadow Trail - Green Fields',
    suggestedFile: 'grassland_bgm.mp3',
    flowPageUrl: 'https://www.flowmusic.app/song/de32a463-95f5-4ebd-ae48-4d1011faf0c2',
    flowAudioUrl: 'https://media.flowmusic.app/clips/de32a463-95f5-4ebd-ae48-4d1011faf0c2.m4a',
    flowTitle: 'Dawn of the Crest',
  },
  {
    slot: 'building',
    labelKo: '일반 건물 내부 BGM',
    labelEn: 'General Building BGM',
    descKo: '일반 주택 · 상점 · 프렌들리숍 · 카페 실내',
    descEn: 'General Houses, Shops, Marts & Café Interiors',
    suggestedFile: 'building_bgm.mp3',
    flowPageUrl: 'https://www.flowmusic.app/song/671c4f10-be3b-4034-8c49-19d3ee282e5d',
    flowAudioUrl: 'https://media.flowmusic.app/clips/671c4f10-be3b-4034-8c49-19d3ee282e5d.m4a',
    flowTitle: 'Townfolk & Trinkets',
  },
  {
    slot: 'battle',
    labelKo: '포켓몬 배틀 BGM',
    labelEn: 'Pokémon Battle BGM',
    descKo: '야생 포켓몬 및 일반 트레이너 배틀',
    descEn: 'Wild Pokémon & Standard Trainer Battles',
    suggestedFile: 'battle_bgm.mp3',
    flowPageUrl: 'https://www.flowmusic.app/song/6da3e38b-b5b8-4b0d-9b74-203677234cff',
    flowAudioUrl: 'https://media.flowmusic.app/clips/6da3e38b-b5b8-4b0d-9b74-203677234cff.m4a',
    flowTitle: 'Tall Grass Ambush',
  },
  {
    slot: 'arena',
    labelKo: '체육관 내부 BGM',
    labelEn: 'Gym Interior BGM',
    descKo: '청람 아스트랄 아레나를 포함한 모든 체육관 실내',
    descEn: 'Azure Astral Arena & All Pokémon Gym Interiors',
    suggestedFile: 'gym_interior_bgm.mp3',
    flowPageUrl: 'https://www.flowmusic.app/song/055643e4-f4b8-4b52-aad2-71f24c5ca807',
    flowAudioUrl: 'https://media.flowmusic.app/clips/055643e4-f4b8-4b52-aad2-71f24c5ca807.m4a',
    flowTitle: 'Hall of the Champion',
  },
];

export const CUSTOM_BGM_META_MAP: Record<CustomBgmSlot, CustomBgmSlotMeta> = CUSTOM_BGM_SLOTS.reduce(
  (acc, item) => {
    acc[item.slot] = item;
    return acc;
  },
  {} as Record<CustomBgmSlot, CustomBgmSlotMeta>
);

const IDB_NAME = 'astral_chronicle_bgm_db_v1';
const IDB_STORE = 'bgm_files';
const PREFS_KEY = 'astral_chronicle_bgm_prefs_v1';

export interface BgmPreferences {
  modes: Record<CustomBgmSlot, BgmSlotMode>;
  bgmVolume: number;
}

const DEFAULT_MODES: Record<CustomBgmSlot, BgmSlotMode> = {
  center: 'flow',
  champion: 'flow',
  cave: 'flow',
  house: 'flow',
  plaza: 'flow',
  grassland: 'flow',
  building: 'flow',
  battle: 'flow',
  arena: 'flow',
};

export function loadBgmPreferences(): BgmPreferences {
  if (typeof window === 'undefined') {
    return { modes: { ...DEFAULT_MODES }, bgmVolume: 0.65 };
  }
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) {
      return { modes: { ...DEFAULT_MODES }, bgmVolume: 0.65 };
    }
    const parsed = JSON.parse(raw) as Partial<BgmPreferences>;
    const modes: Record<CustomBgmSlot, BgmSlotMode> = { ...DEFAULT_MODES };
    if (parsed.modes && typeof parsed.modes === 'object') {
      for (const meta of CUSTOM_BGM_SLOTS) {
        const m = parsed.modes[meta.slot];
        if (m === 'flow' || m === 'custom' || m === 'default') {
          modes[meta.slot] = m;
        }
      }
    }
    const bgmVolume =
      typeof parsed.bgmVolume === 'number' && Number.isFinite(parsed.bgmVolume)
        ? Math.max(0, Math.min(1, parsed.bgmVolume))
        : 0.65;
    return { modes, bgmVolume };
  } catch {
    return { modes: { ...DEFAULT_MODES }, bgmVolume: 0.65 };
  }
}

export function saveBgmPreferences(prefs: BgmPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function openBgmDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'slot' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadAllCustomBgmRecords(): Promise<StoredCustomBgmRecord[]> {
  const db = await openBgmDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as StoredCustomBgmRecord[]) : [];
        resolve(rows);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function saveCustomBgmRecord(record: StoredCustomBgmRecord): Promise<boolean> {
  const db = await openBgmDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function deleteCustomBgmRecord(slot: CustomBgmSlot): Promise<boolean> {
  const db = await openBgmDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.delete(slot);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}
