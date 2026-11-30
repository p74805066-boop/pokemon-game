// Synthesized 16-bit Chiptune Sound Effects using Web Audio API

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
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
    // Classic 5-note restoration chime
    const notes = [523.25, 523.25, 523.25, 440, 659.25];
    const times = [0, 0.16, 0.32, 0.48, 0.66];
    const durs = [0.12, 0.12, 0.12, 0.14, 0.32];
    notes.forEach((freq, i) => {
      this.playTone(freq, durs[i], 'triangle', 0.1, times[i]);
    });
  }

  playBallThrow() {
    this.playTone(300, 0.12, 'sine', 0.07, 0, 680);
  }

  playBallWobble() {
    this.playTone(240, 0.07, 'triangle', 0.06, 0, 290);
  }

  playCatchSuccess() {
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
    // Celebratory Arena Crest / Hall of Legends chiptune fanfare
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
}

export const retroAudio = new RetroAudioEngine();
