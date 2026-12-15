// Hybrid 16-bit Chiptune SFX + Flow Music / Custom File BGM Engine with Smooth 0.5s Fade Transitions

import {
  BgmPreferences,
  BgmSlotMode,
  BgmSlotState,
  CUSTOM_BGM_META_MAP,
  CUSTOM_BGM_SLOTS,
  CustomBgmSlot,
  deleteCustomBgmRecord,
  loadAllCustomBgmRecords,
  loadBgmPreferences,
  saveBgmPreferences,
  saveCustomBgmRecord,
} from './bgmStore';

export type BgmTrack =
  | 'none'
  | 'plaza'
  | 'grassland'
  | 'cave'
  | 'house'
  | 'building'
  | 'cafe'
  | 'center'
  | 'shop'
  | 'arena'
  | 'battle'
  | 'champion';

interface BgmPattern {
  tempoMs: number;
  wave: OscillatorType;
  bassWave: OscillatorType;
  volume: number;
  melody: (number | null)[];
  bass: (number | null)[];
}

const BGM_PATTERNS: Record<Exclude<BgmTrack, 'none'>, BgmPattern> = {
  // Bright, uplifting Plaza 1 & Plaza 2 promenade (fallback / default chiptune)
  plaza: {
    tempoMs: 240,
    wave: 'triangle',
    bassWave: 'sine',
    volume: 0.036,
    melody: [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, null,
      587.33, 659.25, 783.99, 659.25, 523.25, null, 493.88, null,
      523.25, 659.25, 783.99, 1046.5, 987.77, 880.0, 783.99, null,
      659.25, 587.33, 523.25, 587.33, 523.25, null, null, null,
    ],
    bass: [
      261.63, null, 196.0, null, 220.0, null, 196.0, null,
      174.61, null, 196.0, null, 261.63, null, 196.0, null,
      261.63, null, 196.0, null, 220.0, null, 246.94, null,
      174.61, null, 196.0, null, 261.63, null, 196.0, null,
    ],
  },
  // Warm, cozy indoor home melody
  house: {
    tempoMs: 310,
    wave: 'sine',
    bassWave: 'triangle',
    volume: 0.038,
    melody: [
      392.0, 440.0, 493.88, 587.33, 523.25, null, 493.88, 440.0,
      392.0, null, 329.63, 392.0, 440.0, null, null, null,
      493.88, 523.25, 587.33, 659.25, 587.33, null, 523.25, 493.88,
      440.0, 392.0, 440.0, 493.88, 392.0, null, null, null,
    ],
    bass: [
      196.0, null, null, 196.0, 261.63, null, null, 220.0,
      196.0, null, null, 164.81, 220.0, null, 196.0, null,
      196.0, null, null, 246.94, 261.63, null, null, 196.0,
      220.0, null, 196.0, null, 196.0, null, null, null,
    ],
  },
  // Cheerful townfolk indoor / shop fallback chiptune
  building: {
    tempoMs: 235,
    wave: 'triangle',
    bassWave: 'sine',
    volume: 0.034,
    melody: [
      659.25, null, 783.99, 659.25, 523.25, null, 587.33, 659.25,
      698.46, null, 880.0, 698.46, 659.25, null, 587.33, null,
      659.25, null, 783.99, 880.0, 987.77, null, 880.0, 783.99,
      698.46, 659.25, 587.33, 493.88, 523.25, null, null, null,
    ],
    bass: [
      261.63, null, 196.0, null, 261.63, null, 220.0, null,
      174.61, null, 220.0, null, 196.0, null, 246.94, null,
      261.63, null, 220.0, null, 246.94, null, 261.63, null,
      174.61, null, 246.94, null, 261.63, null, null, null,
    ],
  },
  // Starlight Café mellow indoor loop (always chiptune)
  cafe: {
    tempoMs: 300,
    wave: 'sine',
    bassWave: 'triangle',
    volume: 0.036,
    melody: [
      440.0, 523.25, 587.33, 659.25, 587.33, null, 523.25, 440.0,
      392.0, null, 440.0, 523.25, 493.88, null, null, null,
      523.25, 587.33, 659.25, 783.99, 659.25, null, 587.33, 523.25,
      440.0, 493.88, 523.25, 440.0, 392.0, null, null, null,
    ],
    bass: [
      220.0, null, null, 196.0, 174.61, null, null, 196.0,
      220.0, null, null, 164.81, 196.0, null, 146.83, null,
      220.0, null, null, 246.94, 261.63, null, null, 196.0,
      174.61, null, 196.0, null, 220.0, null, null, null,
    ],
  },
  // Gentle, soothing Pokémon Center theme
  center: {
    tempoMs: 255,
    wave: 'triangle',
    bassWave: 'sine',
    volume: 0.038,
    melody: [
      587.33, 440.0, 587.33, 880.0, 783.99, null, 739.99, 659.25,
      587.33, null, 493.88, 587.33, 659.25, null, null, null,
      659.25, 554.37, 659.25, 987.77, 880.0, null, 783.99, 739.99,
      659.25, 587.33, 659.25, 739.99, 587.33, null, null, null,
    ],
    bass: [
      293.66, null, 220.0, null, 196.0, null, 220.0, null,
      293.66, null, 246.94, null, 220.0, null, 164.81, null,
      220.0, null, 277.18, null, 246.94, null, 220.0, null,
      196.0, null, 220.0, null, 293.66, null, 220.0, null,
    ],
  },
  // Crisp, bouncy shop boutique theme
  shop: {
    tempoMs: 225,
    wave: 'square',
    bassWave: 'triangle',
    volume: 0.022,
    melody: [
      659.25, null, 783.99, 659.25, 523.25, null, 587.33, 659.25,
      698.46, null, 880.0, 698.46, 659.25, null, 587.33, null,
      659.25, null, 783.99, 880.0, 987.77, null, 880.0, 783.99,
      698.46, 659.25, 587.33, 493.88, 523.25, null, null, null,
    ],
    bass: [
      261.63, 196.0, 261.63, 196.0, 261.63, 196.0, 220.0, 196.0,
      174.61, 220.0, 174.61, 220.0, 196.0, 246.94, 196.0, null,
      261.63, 196.0, 261.63, 220.0, 246.94, 196.0, 261.63, 196.0,
      174.61, 196.0, 246.94, 196.0, 261.63, null, null, null,
    ],
  },
  // Adventurous Breezy Meadow Trail grassland theme
  grassland: {
    tempoMs: 210,
    wave: 'triangle',
    bassWave: 'triangle',
    volume: 0.034,
    melody: [
      587.33, 659.25, 739.99, 880.0, 739.99, 659.25, 587.33, null,
      493.88, 587.33, 659.25, 739.99, 659.25, null, null, null,
      880.0, 783.99, 739.99, 659.25, 587.33, 659.25, 739.99, 880.0,
      739.99, 659.25, 587.33, 493.88, 587.33, null, null, null,
    ],
    bass: [
      146.83, null, 220.0, null, 146.83, null, 220.0, null,
      196.0, null, 246.94, null, 220.0, null, 164.81, null,
      146.83, null, 220.0, null, 196.0, null, 246.94, null,
      220.0, null, 164.81, null, 146.83, null, null, null,
    ],
  },
  // Mysterious echoing Crystal Cavern theme
  cave: {
    tempoMs: 260,
    wave: 'sine',
    bassWave: 'triangle',
    volume: 0.034,
    melody: [
      329.63, null, 392.0, 440.0, 493.88, null, 440.0, 392.0,
      369.99, null, 329.63, 293.66, 329.63, null, null, null,
      493.88, null, 587.33, 659.25, 587.33, null, 493.88, 440.0,
      392.0, null, 369.99, 329.63, 293.66, null, null, null,
    ],
    bass: [
      164.81, null, null, 123.47, 146.83, null, null, 123.47,
      130.81, null, null, 110.0, 123.47, null, null, null,
      164.81, null, null, 146.83, 130.81, null, null, 123.47,
      110.0, null, null, 123.47, 164.81, null, null, null,
    ],
  },
  // Dramatic Astral Arena indoor theme
  arena: {
    tempoMs: 200,
    wave: 'sawtooth',
    bassWave: 'triangle',
    volume: 0.022,
    melody: [
      440.0, null, 523.25, 587.33, 659.25, null, 587.33, 523.25,
      493.88, null, 440.0, 392.0, 440.0, null, null, null,
      659.25, null, 783.99, 880.0, 783.99, null, 659.25, 587.33,
      523.25, 587.33, 659.25, 523.25, 440.0, null, null, null,
    ],
    bass: [
      110.0, 110.0, 164.81, 110.0, 130.81, 130.81, 164.81, 130.81,
      123.47, 123.47, 146.83, 123.47, 110.0, 110.0, 164.81, null,
      110.0, 110.0, 164.81, 110.0, 146.83, 146.83, 174.61, 146.83,
      130.81, 130.81, 123.47, 123.47, 110.0, null, null, null,
    ],
  },
  // Energetic Wild & Trainer Battle loop
  battle: {
    tempoMs: 165,
    wave: 'square',
    bassWave: 'sawtooth',
    volume: 0.02,
    melody: [
      659.25, 622.25, 659.25, 783.99, 659.25, null, 587.33, 523.25,
      493.88, 523.25, 587.33, 659.25, 587.33, null, null, null,
      783.99, 739.99, 783.99, 880.0, 783.99, null, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, null, null, null,
    ],
    bass: [
      164.81, 164.81, 246.94, 164.81, 146.83, 146.83, 220.0, 146.83,
      130.81, 130.81, 196.0, 130.81, 123.47, 123.47, 185.0, 123.47,
      164.81, 164.81, 246.94, 164.81, 174.61, 174.61, 220.0, 174.61,
      196.0, 196.0, 246.94, 196.0, 164.81, 164.81, 196.0, null,
    ],
  },
  // High-stakes Champion Battle chiptune fallback
  champion: {
    tempoMs: 148,
    wave: 'square',
    bassWave: 'sawtooth',
    volume: 0.022,
    melody: [
      587.33, 659.25, 739.99, 880.0, 987.77, 880.0, 783.99, 739.99,
      659.25, 739.99, 880.0, 739.99, 659.25, null, 587.33, null,
      880.0, 987.77, 1174.66, 987.77, 880.0, 783.99, 739.99, 659.25,
      783.99, 880.0, 987.77, 880.0, 1174.66, null, null, null,
    ],
    bass: [
      146.83, 146.83, 220.0, 146.83, 164.81, 164.81, 246.94, 164.81,
      174.61, 174.61, 261.63, 174.61, 196.0, 196.0, 293.66, 196.0,
      146.83, 146.83, 220.0, 146.83, 130.81, 130.81, 196.0, 130.81,
      164.81, 164.81, 246.94, 164.81, 146.83, 220.0, 293.66, null,
    ],
  },
};

const FADE_MS = 500;
const BATTLE_FADE_OUT_MS = 120;
const BATTLE_FADE_IN_MS = 90;

function isCustomBgmSlot(track: BgmTrack): track is CustomBgmSlot {
  return (
    track === 'center' ||
    track === 'champion' ||
    track === 'cave' ||
    track === 'house' ||
    track === 'plaza' ||
    track === 'grassland' ||
    track === 'building' ||
    track === 'battle' ||
    track === 'arena'
  );
}

interface ResolvedBgmSource {
  kind: 'audio' | 'chiptune';
  url?: string;
  key: string;
}

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  // Managed HTML Audio playback with smooth fade-out/fade-in and zero overlap
  private activeAudio: HTMLAudioElement | null = null;
  private activeFadeTimer: number | null = null;
  private activeSourceKey: string | null = null;
  private fadingOutAudios = new Set<{ audio: HTMLAudioElement; timer: number | null }>();

  // Preview playback (for BGM Manager modal)
  private previewSlot: CustomBgmSlot | null = null;
  private previewAudio: HTMLAudioElement | null = null;
  private previewChiptuneTimer: number | null = null;
  private previewListeners = new Set<() => void>();

  // State & prefs
  private currentBgm: BgmTrack = 'none';
  private transitionSeq = 0;
  private duckUntil = 0;
  private duckTimer: number | null = null;
  private pendingUnlock = false;
  private unlockBound = false;
  private userGestureUnlocked = false;
  private hydrated = false;

  private prefs: BgmPreferences = loadBgmPreferences();
  private customFiles: Partial<
    Record<CustomBgmSlot, { fileName: string; objectUrl: string; updatedAt: number }>
  > = {};
  private failedExternalUrls = new Set<string>();

  public muted = false;

  constructor() {
    this.bindGestureUnlock();
  }

  private hasBrowserUserActivation(): boolean {
    if (typeof navigator === 'undefined') return this.userGestureUnlocked;
    const ua = (
      navigator as Navigator & {
        userActivation?: { isActive?: boolean; hasBeenActive?: boolean };
      }
    ).userActivation;
    if (ua && typeof ua.hasBeenActive === 'boolean') {
      return Boolean(ua.isActive || ua.hasBeenActive);
    }
    return this.userGestureUnlocked;
  }

  private canUseAudioContext(): boolean {
    if (typeof window === 'undefined') return false;
    return this.hasBrowserUserActivation();
  }

  private isValidActivationKey(e: KeyboardEvent): boolean {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const key = e.key;
    if (!key) return false;
    if (/^F\d{1,2}$/.test(key)) return false;
    const nonActivationKeys = new Set([
      'Control',
      'Shift',
      'Alt',
      'Meta',
      'Tab',
      'Escape',
      'CapsLock',
      'NumLock',
      'ScrollLock',
      'Pause',
      'PrintScreen',
      'ContextMenu',
      'Dead',
      'Unidentified',
    ]);
    return !nonActivationKeys.has(key);
  }

  private bindGestureUnlock() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const cleanup = () => {
      window.removeEventListener('click', onGesture, true);
      window.removeEventListener('touchend', onGesture, true);
      window.removeEventListener('pointerup', onGesture, true);
      window.removeEventListener('keydown', onKeyGesture, true);
    };

    const tryUnlock = () => {
      if (!this.hasBrowserUserActivation()) {
        // Fallback for browsers without navigator.userActivation (already inside click/touchend/pointerup/keydown)
        const ua = (
          typeof navigator !== 'undefined'
            ? (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } })
                .userActivation
            : undefined
        );
        if (ua && typeof ua.hasBeenActive === 'boolean') {
          return;
        }
      }

      this.userGestureUnlocked = true;
      const ctx = this.ensureContext(true);

      if (this.pendingUnlock && !this.muted && !this.previewSlot && this.currentBgm !== 'none') {
        this.pendingUnlock = false;
        const target = this.currentBgm;
        this.activeSourceKey = null;
        this.startTrack(target, false);
      }

      if (ctx && ctx.state === 'running') {
        cleanup();
      } else if (ctx && ctx.state === 'suspended') {
        ctx
          .resume()
          .then(() => {
            if (this.ctx && this.ctx.state === 'running') {
              cleanup();
            }
          })
          .catch(() => {});
      }
    };

    const onGesture = () => {
      tryUnlock();
    };

    const onKeyGesture = (e: KeyboardEvent) => {
      if (!this.isValidActivationKey(e)) return;
      tryUnlock();
    };

    window.addEventListener('click', onGesture, { capture: true, passive: true });
    window.addEventListener('touchend', onGesture, { capture: true, passive: true });
    window.addEventListener('pointerup', onGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onKeyGesture, { capture: true, passive: true });
  }

  async hydrateCustomBgm(): Promise<void> {
    if (this.hydrated) return;
    this.hydrated = true;
    this.prefs = loadBgmPreferences();
    const records = await loadAllCustomBgmRecords();
    for (const rec of records) {
      if (!isCustomBgmSlot(rec.slot) || !rec.blob) continue;
      const objectUrl = URL.createObjectURL(rec.blob);
      this.customFiles[rec.slot] = {
        fileName: rec.fileName,
        objectUrl,
        updatedAt: rec.updatedAt,
      };
    }
    // If a slot was set to 'custom' but its IndexedDB file is missing, gracefully revert to Flow Music
    let prefsDirty = false;
    for (const meta of CUSTOM_BGM_SLOTS) {
      if (this.prefs.modes[meta.slot] === 'custom' && !this.customFiles[meta.slot]) {
        this.prefs.modes[meta.slot] = 'flow';
        prefsDirty = true;
      }
    }
    if (prefsDirty) {
      saveBgmPreferences(this.prefs);
    }
    this.notifyListeners();

    // If the currently active map/battle uses a slot whose hydrated custom file differs, smoothly switch to it
    if (this.currentBgm !== 'none' && !this.previewSlot) {
      const desired = this.resolveSource(this.currentBgm);
      if (desired.key !== this.activeSourceKey) {
        this.startTrack(this.currentBgm, true);
      }
    }
  }

  subscribe(listener: () => void): () => void {
    this.previewListeners.add(listener);
    return () => {
      this.previewListeners.delete(listener);
    };
  }

  private notifyListeners() {
    for (const cb of this.previewListeners) {
      try {
        cb();
      } catch {
        // ignore listener errors
      }
    }
  }

  getBgmVolume(): number {
    return this.prefs.bgmVolume;
  }

  setBgmVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    this.prefs = { ...this.prefs, bgmVolume: clamped };
    saveBgmPreferences(this.prefs);

    const effective = this.getEffectiveAudioVolume();
    if (this.activeAudio && this.activeFadeTimer === null) {
      this.activeAudio.volume = effective;
    }
    if (this.previewAudio) {
      this.previewAudio.volume = this.muted ? 0 : clamped;
    }
    if (this.ctx && this.bgmGain && !this.muted) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(Math.max(0.0001, clamped), now, 0.04);
    }
    this.notifyListeners();
  }

  getSlotStates(): BgmSlotState[] {
    return CUSTOM_BGM_SLOTS.map((meta) => {
      const custom = this.customFiles[meta.slot];
      return {
        slot: meta.slot,
        mode: this.prefs.modes[meta.slot],
        customFileName: custom?.fileName ?? null,
        customObjectUrl: custom?.objectUrl ?? null,
        customUpdatedAt: custom?.updatedAt ?? null,
      };
    });
  }

  getPreviewSlot(): CustomBgmSlot | null {
    return this.previewSlot;
  }

  async registerCustomBgmFile(slot: CustomBgmSlot, file: File): Promise<boolean> {
    const updatedAt = Date.now();
    const ok = await saveCustomBgmRecord({
      slot,
      fileName: file.name,
      mimeType: file.type || 'audio/mpeg',
      blob: file,
      updatedAt,
    });
    const prev = this.customFiles[slot];
    if (prev) {
      try {
        URL.revokeObjectURL(prev.objectUrl);
      } catch {
        // ignore revoke errors
      }
    }
    const objectUrl = URL.createObjectURL(file);
    this.customFiles[slot] = {
      fileName: file.name,
      objectUrl,
      updatedAt,
    };
    this.prefs = {
      ...this.prefs,
      modes: { ...this.prefs.modes, [slot]: 'custom' },
    };
    saveBgmPreferences(this.prefs);
    this.notifyListeners();

    if (this.previewSlot === slot) {
      this.startPreview(slot);
    } else if (!this.previewSlot && this.currentBgm === slot) {
      this.startTrack(slot, true);
    }
    return ok;
  }

  async setSlotMode(slot: CustomBgmSlot, mode: BgmSlotMode): Promise<void> {
    if (mode === 'custom' && !this.customFiles[slot]) return;
    if (mode === 'default') {
      // Keep or clear custom file? Let's clear failed url cache so switching back to Flow works too
      this.failedExternalUrls.delete(CUSTOM_BGM_META_MAP[slot].flowAudioUrl);
    } else if (mode === 'flow') {
      this.failedExternalUrls.delete(CUSTOM_BGM_META_MAP[slot].flowAudioUrl);
    }
    this.prefs = {
      ...this.prefs,
      modes: { ...this.prefs.modes, [slot]: mode },
    };
    saveBgmPreferences(this.prefs);
    this.notifyListeners();

    if (this.previewSlot === slot) {
      this.startPreview(slot);
    } else if (!this.previewSlot && this.currentBgm === slot) {
      this.startTrack(slot, true);
    }
  }

  async clearCustomBgmFile(slot: CustomBgmSlot, nextMode: 'flow' | 'default' = 'default'): Promise<void> {
    await deleteCustomBgmRecord(slot);
    const prev = this.customFiles[slot];
    if (prev) {
      try {
        URL.revokeObjectURL(prev.objectUrl);
      } catch {
        // ignore
      }
      delete this.customFiles[slot];
    }
    this.prefs = {
      ...this.prefs,
      modes: { ...this.prefs.modes, [slot]: nextMode },
    };
    saveBgmPreferences(this.prefs);
    this.notifyListeners();

    if (this.previewSlot === slot) {
      this.startPreview(slot);
    } else if (!this.previewSlot && this.currentBgm === slot) {
      this.startTrack(slot, true);
    }
  }

  private resolveSource(track: Exclude<BgmTrack, 'none'>): ResolvedBgmSource {
    if (isCustomBgmSlot(track)) {
      const mode = this.prefs.modes[track];
      const custom = this.customFiles[track];
      if (mode === 'custom' && custom?.objectUrl) {
        return {
          kind: 'audio',
          url: custom.objectUrl,
          key: `custom:${track}:${custom.updatedAt}`,
        };
      }
      if (mode === 'flow') {
        const flowUrl = CUSTOM_BGM_META_MAP[track].flowAudioUrl;
        if (!this.failedExternalUrls.has(flowUrl)) {
          return {
            kind: 'audio',
            url: flowUrl,
            key: `flow:${track}`,
          };
        }
      }
    }
    return {
      kind: 'chiptune',
      key: `chiptune:${track}`,
    };
  }

  private getEffectiveAudioVolume(): number {
    if (this.muted) return 0;
    const base = this.prefs.bgmVolume;
    if (performance.now() < this.duckUntil) {
      return base * 0.25;
    }
    return base;
  }

  private ensureContext(fromUserGesture = false): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!fromUserGesture && !this.canUseAudioContext()) {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && !this.bgmGain) {
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = Math.max(0.0001, this.prefs.bgmVolume);
      this.bgmGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playBgmNote(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    ignoreDuck = false
  ) {
    if (this.muted || !this.ctx || !this.bgmGain || this.ctx.state !== 'running') return;
    if (!ignoreDuck && performance.now() < this.duckUntil) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

    osc.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  private fadeOutAudioElement(audio: HTMLAudioElement, durationMs: number) {
    const startVol = audio.volume;
    if (durationMs <= 0 || startVol <= 0.005 || audio.paused) {
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.src = '';
      } catch {
        // ignore
      }
      return;
    }

    const entry: { audio: HTMLAudioElement; timer: number | null } = { audio, timer: null };
    this.fadingOutAudios.add(entry);

    const startTime = performance.now();
    entry.timer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(1, elapsed / durationMs);
      audio.volume = Math.max(0, startVol * (1 - t));
      if (t >= 1) {
        if (entry.timer !== null) {
          window.clearInterval(entry.timer);
          entry.timer = null;
        }
        try {
          audio.pause();
          audio.currentTime = 0;
          audio.src = '';
        } catch {
          // ignore
        }
        this.fadingOutAudios.delete(entry);
      }
    }, 25);
  }

  private stopActiveBgmPlayback(fade: boolean, fadeOutMs = FADE_MS) {
    // Stop chiptune loop
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.ctx && this.bgmGain) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      const timeConst = fade ? Math.max(0.02, fadeOutMs / 3500) : 0.015;
      this.bgmGain.gain.setTargetAtTime(0.0001, now, timeConst);
    }

    // Stop active HTML Audio (with smooth fade-out when requested)
    if (this.activeFadeTimer !== null) {
      window.clearInterval(this.activeFadeTimer);
      this.activeFadeTimer = null;
    }
    if (this.activeAudio) {
      const outgoing = this.activeAudio;
      this.activeAudio = null;
      this.fadeOutAudioElement(outgoing, fade ? fadeOutMs : 0);
    }
    this.activeSourceKey = null;
  }

  stopBgm(fade = false) {
    this.transitionSeq += 1;
    this.pendingUnlock = false;
    this.currentBgm = 'none';
    this.stopActiveBgmPlayback(fade);
  }

  private startChiptuneLoop(track: Exclude<BgmTrack, 'none'>, fadeIn: boolean, fadeInMs = FADE_MS) {
    const pattern = BGM_PATTERNS[track];
    this.bgmStep = 0;

    if (this.ctx && this.bgmGain) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      const targetGain = Math.max(0.0001, this.prefs.bgmVolume);
      if (fadeIn) {
        this.bgmGain.gain.setValueAtTime(0.0001, now);
        this.bgmGain.gain.linearRampToValueAtTime(targetGain, now + fadeInMs / 1000);
      } else {
        this.bgmGain.gain.setValueAtTime(targetGain, now);
      }
    }

    const tick = () => {
      if (this.muted || this.previewSlot || this.currentBgm !== track) return;
      if (!this.ctx || this.ctx.state !== 'running') return;
      const idx = this.bgmStep % pattern.melody.length;
      const mFreq = pattern.melody[idx];
      const bFreq = pattern.bass[idx];
      const durSec = (pattern.tempoMs / 1000) * 0.88;
      if (mFreq) {
        this.playBgmNote(mFreq, durSec, pattern.wave, pattern.volume);
      }
      if (bFreq) {
        this.playBgmNote(bFreq, durSec, pattern.bassWave, pattern.volume * 0.55);
      }
      this.bgmStep = (this.bgmStep + 1) % pattern.melody.length;
    };

    this.bgmTimer = window.setInterval(tick, pattern.tempoMs);
    if (this.ctx && this.ctx.state === 'running') {
      tick();
    }
  }

  private startTrack(track: Exclude<BgmTrack, 'none'>, fade: boolean) {
    const seq = ++this.transitionSeq;
    const isBattleEntry = track === 'battle' || track === 'champion';
    const fadeOutMs = isBattleEntry ? BATTLE_FADE_OUT_MS : FADE_MS;
    const fadeInMs = isBattleEntry ? BATTLE_FADE_IN_MS : FADE_MS;

    this.stopActiveBgmPlayback(fade, fadeOutMs);

    if (this.muted || typeof window === 'undefined' || this.previewSlot) {
      return;
    }

    // Do not create AudioContext or attempt autoplay before the user's first gesture
    if (!this.canUseAudioContext()) {
      this.pendingUnlock = true;
      return;
    }

    const resolved = this.resolveSource(track);
    this.activeSourceKey = resolved.key;

    if (resolved.kind === 'chiptune' || !resolved.url) {
      this.ensureContext();
      this.startChiptuneLoop(track, fade, fadeInMs);
      return;
    }

    const audio = new Audio();
    audio.src = resolved.url;
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    this.activeAudio = audio;

    const fallbackToChiptune = () => {
      if (this.transitionSeq !== seq || this.activeAudio !== audio) return;
      if (resolved.key.startsWith('flow:') && resolved.url) {
        this.failedExternalUrls.add(resolved.url);
      }
      this.stopActiveBgmPlayback(false);
      this.activeSourceKey = `chiptune:${track}`;
      this.ensureContext();
      this.startChiptuneLoop(track, true, fadeInMs);
    };

    audio.onerror = () => {
      fallbackToChiptune();
    };

    const startFadeIn = () => {
      if (this.transitionSeq !== seq || this.activeAudio !== audio) return;
      if (this.activeFadeTimer !== null) {
        window.clearInterval(this.activeFadeTimer);
        this.activeFadeTimer = null;
      }
      if (!fade) {
        audio.volume = this.getEffectiveAudioVolume();
        return;
      }
      const startTime = performance.now();
      this.activeFadeTimer = window.setInterval(() => {
        if (this.transitionSeq !== seq || this.activeAudio !== audio) {
          if (this.activeFadeTimer !== null) {
            window.clearInterval(this.activeFadeTimer);
            this.activeFadeTimer = null;
          }
          return;
        }
        const elapsed = performance.now() - startTime;
        const t = Math.min(1, elapsed / fadeInMs);
        const target = this.getEffectiveAudioVolume();
        audio.volume = Math.max(0, Math.min(1, target * t));
        if (t >= 1) {
          if (this.activeFadeTimer !== null) {
            window.clearInterval(this.activeFadeTimer);
            this.activeFadeTimer = null;
          }
          audio.volume = this.getEffectiveAudioVolume();
        }
      }, 20);
    };

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (this.transitionSeq !== seq || this.activeAudio !== audio) {
              this.fadeOutAudioElement(audio, 0);
              return;
            }
            this.pendingUnlock = false;
            startFadeIn();
          })
          .catch((err: unknown) => {
            if (this.transitionSeq !== seq || this.activeAudio !== audio) return;
            const errName =
              err && typeof err === 'object' && 'name' in err
                ? String((err as { name: unknown }).name)
                : '';
            if (errName === 'NotAllowedError') {
              // Browser autoplay policy blocked playback until user interacts
              this.pendingUnlock = true;
              this.stopActiveBgmPlayback(false);
              return;
            }
            // Network / decode / CORS failure -> seamless chiptune fallback
            fallbackToChiptune();
          });
      } else {
        startFadeIn();
      }
    } catch {
      fallbackToChiptune();
    }
  }

  playBgm(track: BgmTrack) {
    if (track === 'none') {
      this.stopBgm(true);
      return;
    }

    // If previewing inside BGM Manager, remember desired area track to resume when preview ends
    if (this.previewSlot) {
      this.currentBgm = track;
      return;
    }

    const desired = this.resolveSource(track);

    // Do NOT restart if the exact same BGM & source is already playing (or waiting for gesture unlock)
    if (
      this.currentBgm === track &&
      (this.activeSourceKey === desired.key || this.pendingUnlock)
    ) {
      if (this.activeAudio && !this.activeAudio.paused) return;
      if (this.bgmTimer !== null && desired.kind === 'chiptune') return;
      if (this.pendingUnlock) return;
    }

    const hadPrevious = this.currentBgm !== 'none' || this.activeAudio !== null || this.bgmTimer !== null;
    this.currentBgm = track;
    this.startTrack(track, hadPrevious);
  }

  // Preview a slot inside the BGM Manager modal without overlapping background BGM
  startPreview(slot: CustomBgmSlot) {
    this.stopPreviewInternal(false);
    this.stopActiveBgmPlayback(true);
    this.previewSlot = slot;
    this.notifyListeners();

    if (this.muted || typeof window === 'undefined') return;

    const resolved = this.resolveSource(slot);
    if (resolved.kind === 'chiptune' || !resolved.url) {
      this.ensureContext();
      const pattern = BGM_PATTERNS[slot];
      let step = 0;
      if (this.ctx && this.bgmGain) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setValueAtTime(Math.max(0.0001, this.prefs.bgmVolume), now);
      }
      const tick = () => {
        if (this.muted || this.previewSlot !== slot) return;
        if (!this.ctx || this.ctx.state !== 'running') return;
        const idx = step % pattern.melody.length;
        const mFreq = pattern.melody[idx];
        const bFreq = pattern.bass[idx];
        const durSec = (pattern.tempoMs / 1000) * 0.88;
        if (mFreq) this.playBgmNote(mFreq, durSec, pattern.wave, pattern.volume, true);
        if (bFreq) this.playBgmNote(bFreq, durSec, pattern.bassWave, pattern.volume * 0.55, true);
        step = (step + 1) % pattern.melody.length;
      };
      this.previewChiptuneTimer = window.setInterval(tick, pattern.tempoMs);
      tick();
      return;
    }

    const audio = new Audio();
    audio.src = resolved.url;
    audio.loop = true;
    audio.volume = this.muted ? 0 : this.prefs.bgmVolume;
    this.previewAudio = audio;

    audio.onerror = () => {
      if (this.previewAudio !== audio) return;
      if (resolved.key.startsWith('flow:') && resolved.url) {
        this.failedExternalUrls.add(resolved.url);
      }
      this.stopPreviewInternal(false);
      this.startPreview(slot);
    };

    audio.play().catch(() => {
      // ignore if user clicked rapidly
    });
  }

  private stopPreviewInternal(resumeBg: boolean) {
    if (this.previewChiptuneTimer !== null) {
      window.clearInterval(this.previewChiptuneTimer);
      this.previewChiptuneTimer = null;
    }
    if (this.previewAudio) {
      const out = this.previewAudio;
      this.previewAudio = null;
      this.fadeOutAudioElement(out, 180);
    }
    const wasPreviewing = this.previewSlot !== null;
    this.previewSlot = null;
    if (wasPreviewing) {
      this.notifyListeners();
    }
    if (resumeBg && wasPreviewing && this.currentBgm !== 'none' && !this.muted) {
      this.startTrack(this.currentBgm, true);
    }
  }

  stopPreview() {
    this.stopPreviewInternal(true);
  }

  setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (nextMuted) {
      this.stopActiveBgmPlayback(false);
      if (this.previewAudio) {
        this.previewAudio.volume = 0;
      }
    } else {
      this.ensureContext();
      if (this.previewSlot) {
        const slot = this.previewSlot;
        this.startPreview(slot);
      } else if (this.currentBgm !== 'none') {
        this.startTrack(this.currentBgm, true);
      }
    }
  }

  private duckBgmTemporarily(durationMs: number) {
    this.duckUntil = performance.now() + durationMs;
    if (this.activeAudio && this.activeFadeTimer === null && !this.muted) {
      this.activeAudio.volume = this.prefs.bgmVolume * 0.25;
    }
    if (this.duckTimer !== null) {
      window.clearTimeout(this.duckTimer);
    }
    this.duckTimer = window.setTimeout(() => {
      this.duckTimer = null;
      if (this.activeAudio && this.activeFadeTimer === null && !this.muted) {
        this.activeAudio.volume = this.prefs.bgmVolume;
      }
    }, durationMs);
  }

  playBlip() {
    this.playTone(660, 0.06, 'square', 0.06);
  }

  playStep(inTallGrass = false) {
    if (inTallGrass) {
      this.playTone(190, 0.045, 'triangle', 0.04, 0, 120);
    } else {
      this.playTone(130, 0.03, 'triangle', 0.025, 0, 90);
    }
  }

  playDoor() {
    this.playTone(330, 0.08, 'square', 0.06, 0);
    this.playTone(440, 0.12, 'square', 0.06, 0.07);
  }

  playEncounter() {
    const notes = [330, 440, 392, 523, 440, 587, 659];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.075, 'square', 0.08, idx * 0.06);
    });
  }

  playHit(effective: 'super' | 'normal' | 'weak' = 'normal') {
    if (effective === 'super') {
      this.playTone(260, 0.08, 'sawtooth', 0.1, 0, 110);
      this.playTone(520, 0.14, 'square', 0.09, 0.07, 180);
    } else if (effective === 'weak') {
      this.playTone(170, 0.09, 'triangle', 0.07, 0, 110);
    } else {
      this.playTone(220, 0.1, 'sawtooth', 0.08, 0, 95);
    }
  }

  playHealJingle() {
    // Gently duck BGM (keeping Pokémon Center BGM playing smoothly!) so the restoration chime rings clearly
    this.duckBgmTemporarily(1550);
    const notes = [523.25, 523.25, 523.25, 440, 659.25];
    const times = [0, 0.18, 0.36, 0.56, 0.78];
    const durs = [0.14, 0.14, 0.14, 0.16, 0.42];
    notes.forEach((freq, i) => {
      this.playTone(freq, durs[i], 'triangle', 0.11, times[i]);
    });
  }

  playFaint() {
    this.playTone(340, 0.16, 'sawtooth', 0.08, 0, 140);
    this.playTone(210, 0.26, 'triangle', 0.09, 0.13, 85);
  }

  playBallThrow() {
    this.playTone(300, 0.12, 'sine', 0.07, 0, 680);
  }

  playBallWobble() {
    this.playTone(240, 0.07, 'triangle', 0.06, 0, 290);
  }

  playCatchSuccess() {
    this.duckBgmTemporarily(1050);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playTone(f, i === 3 ? 0.35 : 0.12, 'square', 0.08, i * 0.13);
    });
  }

  playLevelUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => {
      this.playTone(f, 0.12, 'triangle', 0.09, i * 0.09);
    });
  }

  playPickup() {
    this.playTone(587.33, 0.08, 'square', 0.07, 0);
    this.playTone(880, 0.16, 'square', 0.08, 0.08);
  }

  playVictoryFanfare() {
    this.duckBgmTemporarily(1850);
    const melody = [
      { f: 523.25, t: 0.0, d: 0.11 },
      { f: 659.25, t: 0.11, d: 0.11 },
      { f: 783.99, t: 0.22, d: 0.11 },
      { f: 1046.5, t: 0.34, d: 0.22 },
      { f: 880.0, t: 0.58, d: 0.12 },
      { f: 987.77, t: 0.72, d: 0.12 },
      { f: 1046.5, t: 0.86, d: 0.45 },
    ];
    melody.forEach((n) => {
      this.playTone(n.f, n.d, 'square', 0.08, n.t);
      this.playTone(n.f / 2, n.d, 'triangle', 0.06, n.t);
    });
  }

  playStarterCry(speciesId: 'leafkit' | 'emberpup' | 'droplette') {
    if (speciesId === 'leafkit') {
      this.playTone(587.33, 0.09, 'triangle', 0.11, 0, 783.99);
      this.playTone(880, 0.12, 'square', 0.07, 0.09, 659.25);
      this.playTone(987.77, 0.18, 'triangle', 0.11, 0.2, 1174.66);
    } else if (speciesId === 'emberpup') {
      this.playTone(330, 0.1, 'sawtooth', 0.09, 0, 493.88);
      this.playTone(440, 0.09, 'square', 0.08, 0.11, 659.25);
      this.playTone(587.33, 0.18, 'sawtooth', 0.08, 0.21, 392);
    } else {
      this.playTone(440, 0.09, 'sine', 0.12, 0, 660);
      this.playTone(659.25, 0.1, 'triangle', 0.1, 0.09, 880);
      this.playTone(783.99, 0.2, 'sine', 0.11, 0.19, 1046.5);
    }
  }

  playConfirmChime() {
    this.playTone(523.25, 0.08, 'triangle', 0.08, 0);
    this.playTone(783.99, 0.16, 'triangle', 0.09, 0.08);
  }
}

export const retroAudio = new RetroAudioEngine();
