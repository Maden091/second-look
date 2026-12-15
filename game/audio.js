// Procedural WebAudio synthesizer for Second Look v3
// Zero external audio assets; unlocks safely on first user gesture.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, { type = 'triangle', gain = 0.14, delay = 0, slideTo = null } = {}) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.06, { type: 'sine', gain: 0.08, slideTo: 720 });
  }

  playFound(streak = 1) {
    // Ascending pentatonic chime boosted by current streak
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const rootIdx = Math.min(scale.length - 2, Math.max(0, streak - 1));
    const f1 = scale[rootIdx];
    const f2 = scale[Math.min(scale.length - 1, rootIdx + 2)];
    this.playTone(f1, 0.16, { type: 'triangle', gain: 0.15, delay: 0 });
    this.playTone(f2, 0.24, { type: 'sine', gain: 0.14, delay: 0.075 });
  }

  playMiss() {
    // Playful soft cartoon bonk
    this.playTone(210, 0.14, { type: 'triangle', gain: 0.12, slideTo: 118 });
    this.playTone(155, 0.11, { type: 'sine', gain: 0.09, delay: 0.04, slideTo: 96 });
  }

  playHint() {
    // Warm sparkling harp arpeggio
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, 0.2, { type: 'sine', gain: 0.1, delay: i * 0.055 });
    });
  }

  playVictory() {
    // Cheerful brassy celebratory fanfare
    const melody = [
      { f: 523.25, d: 0.12, t: 0.0 },
      { f: 659.25, d: 0.12, t: 0.11 },
      { f: 783.99, d: 0.14, t: 0.22 },
      { f: 1046.5, d: 0.42, t: 0.35 },
    ];
    melody.forEach((m) => {
      this.playTone(m.f, m.d, { type: 'triangle', gain: 0.15, delay: m.t });
      this.playTone(m.f * 0.5, m.d, { type: 'sine', gain: 0.08, delay: m.t });
    });
  }
}
