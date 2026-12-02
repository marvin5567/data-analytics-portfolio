/**
 * Tiny Web Audio interface layer.
 * All sounds are synthesised on demand — no audio files, no autoplay.
 * Muted by default; the choice persists in localStorage.
 */

const STORAGE_KEY = 'karim-data-ui-sound';

function readPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

function writePreference(enabled) {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    /* storage may be unavailable — sound still works for this session */
  }
}

class UiAudio {
  constructor() {
    this.enabled = readPreference();
    this.ctx = null;
    this.master = null;
    this._lastHover = 0;
  }

  get isEnabled() {
    return this.enabled;
  }

  /** Creates/resumes the context. Must be called from a user gesture. */
  unlock() {
    if (!this.enabled) return;
    this._context();
  }

  setEnabled(enabled, { silent = false } = {}) {
    if (this.enabled === enabled) return this.enabled;

    if (enabled) {
      this.enabled = true;
      this._context();
      if (!silent) this._confirmOn();
    } else {
      if (!silent) this._confirmOff();
      this.enabled = false;
    }

    writePreference(this.enabled);
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  /* ---------------- Sounds ---------------- */

  hover() {
    if (!this.enabled) return;
    const now = performance.now();
    if (now - this._lastHover < 55) return;
    this._lastHover = now;
    this._tone(1480, 1620, 0.03, 'sine', 0.13);
  }

  confirm() {
    if (!this.enabled) return;
    this._tone(330, 440, 0.08, 'triangle', 0.28);
    this._tone(660, 880, 0.1, 'sine', 0.14, 0.05);
  }

  back() {
    if (!this.enabled) return;
    this._tone(440, 294, 0.1, 'triangle', 0.22);
  }

  _confirmOn() {
    this._tone(440, 660, 0.1, 'sine', 0.26);
    this._tone(880, 880, 0.08, 'sine', 0.1, 0.07);
  }

  _confirmOff() {
    this._tone(330, 220, 0.12, 'triangle', 0.2);
  }

  /* ---------------- Engine ---------------- */

  _context() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.05;
      this.master.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  _tone(from, to, duration, type, gain, delay = 0) {
    const ctx = this._context();
    if (!ctx || !this.master) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    if (to && to !== from) {
      osc.frequency.exponentialRampToValueAtTime(to, start + duration);
    }

    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(env);
    env.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }
}

export const uiSound = new UiAudio();
