// The Keeper's Light — procedural sound.
// Every sound is synthesised live with the Web Audio API: no audio files,
// no network requests. The AudioContext starts on the first user gesture.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lampHum = null;
  }

  /** Create (or resume) the context. Call from a user gesture. */
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  _tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  _noise(dur, gain = 0.1, when = 0, lowpass = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  /** A soft wooden click when a hotspot is pressed. */
  click() {
    this._tone(620, 0.07, 'triangle', 0.08);
    this._tone(310, 0.09, 'sine', 0.06, 0.01);
  }

  /** A paper rustle when an item is picked up. */
  pickup() {
    this._tone(520, 0.09, 'sine', 0.09);
    this._tone(780, 0.12, 'sine', 0.09, 0.07);
    this._tone(1040, 0.14, 'sine', 0.07, 0.14);
  }

  /** A heavy clunk as the drawer unlocks. */
  unlock() {
    this._tone(140, 0.16, 'square', 0.07);
    this._tone(90, 0.22, 'sine', 0.12, 0.05);
    this._noise(0.12, 0.05, 0.02, 500);
  }

  /** A glug-glug as oil is poured. */
  pour() {
    this._tone(300, 0.5, 'sine', 0.07, 0, 180);
    this._tone(420, 0.4, 'sine', 0.05, 0.15, 240);
    this._noise(0.45, 0.03, 0.05, 900);
  }

  /** Radio static, then a short burst of a faraway voice-like warble. */
  radio() {
    this._noise(0.9, 0.06, 0, 3200);
    this._tone(880, 0.1, 'square', 0.025, 0.55);
    this._tone(660, 0.12, 'square', 0.025, 0.68);
    this._tone(990, 0.16, 'square', 0.025, 0.82);
  }

  /** A low roll of thunder for the storm outside. */
  thunder() {
    this._noise(1.6, 0.14, 0, 220);
    this._noise(1.1, 0.08, 0.35, 160);
  }

  /** The deep whoosh-flare of the great lamp catching light. */
  lampIgnite() {
    this._noise(0.7, 0.1, 0, 1400);
    this._tone(180, 0.9, 'sawtooth', 0.05, 0.1, 720);
    this._tone(1440, 0.5, 'sine', 0.05, 0.35, 1920);
  }

  /** A small warm chime when the light is back. */
  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => this._tone(f, 0.5, 'sine', 0.09, i * 0.13));
    this._tone(1319, 0.9, 'sine', 0.06, 0.55);
  }

  /** A low, steady hum while the lamp burns. */
  startLampHum() {
    if (!this.ctx || this.lampHum) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 58;
    g.gain.value = 0.0;
    osc.connect(g).connect(this.ctx.destination);
    osc.start();
    g.gain.linearRampToValueAtTime(0.035, this.ctx.currentTime + 1.2);
    this.lampHum = { osc, g };
  }

  stopLampHum() {
    if (!this.ctx || !this.lampHum) return;
    const { osc, g } = this.lampHum;
    g.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.4);
    osc.stop(this.ctx.currentTime + 0.5);
    this.lampHum = null;
  }
}
