/* ==========================================================================
   Opt-In Procedural Web Audio API Sound Engine (Default: OFF)
   Zero audio files downloaded — synthesized turbine hum & precision ticks
   ========================================================================== */

class AudioSynth {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.master = null;
    this.oscA = null;
    this.oscB = null;
    this.filter = null;
    this.droneGain = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(this.ctx.destination);

    // Subtle turbine ambient bed (dual detuned oscillators through warm lowpass)
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 115;
    this.filter.Q.value = 2.4;

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0.055;

    this.oscA = this.ctx.createOscillator();
    this.oscA.type = 'triangle';
    this.oscA.frequency.value = 54;

    this.oscB = this.ctx.createOscillator();
    this.oscB.type = 'sine';
    this.oscB.frequency.value = 108.4;

    this.oscA.connect(this.filter);
    this.oscB.connect(this.filter);
    this.filter.connect(this.droneGain);
    this.droneGain.connect(this.master);

    this.oscA.start();
    this.oscB.start();
  }

  toggle() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.enabled ? 0.65 : 0.0001, now, 0.14);
    if (this.enabled) {
      this.click(1.0);
    }
    return this.enabled;
  }

  updateScroll(progress, velocity) {
    if (!this.enabled || !this.ctx || !this.oscA || !this.filter) return;
    const now = this.ctx.currentTime;
    const speed = Math.min(1, Math.abs(velocity) * 0.04);
    // Warm mechanical rumble (54Hz) shifts toward crystalline harmonic hum (96Hz) in Act V
    const baseFreq = 52 + progress * 38 + speed * 14;
    const cutoff = 105 + progress * 190 + speed * 240;
    this.oscA.frequency.setTargetAtTime(baseFreq, now, 0.12);
    this.oscB.frequency.setTargetAtTime(baseFreq * 2.008, now, 0.12);
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.1);
  }

  click(pitch = 1) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(160 * pitch, now + 0.045);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  ping() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.36);
  }
}

export const audioSynth = new AudioSynth();
