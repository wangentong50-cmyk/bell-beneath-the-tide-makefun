// audio.js — every sound is synthesised with WebAudio; no audio files.
// Waves, gulls, footsteps, pickups, the winch, the lamp and the great bell.

export class SoundKit {
  constructor() { this.ctx = null; this.muted = false; this.ambient = null; }

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { this.ctx = null; }
    if (this.ctx) this.startWaves();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx) this.muted ? this.ctx.suspend() : this.ctx.resume();
    return this.muted;
  }

  tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  noise(dur, gain = 0.08, freq = 800, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t);
  }

  startWaves() {
    // Slow filtered-noise swell = the harbour breathing.
    const ctx = this.ctx, len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = last * 0.98 + (Math.random() * 2 - 1) * 0.02; data[i] = last * 3; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    const g = ctx.createGain(); g.gain.value = 0.05;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(); lfo.start();
    this.ambient = src;
  }

  click()   { this.tone(660, 0.06, 'triangle', 0.05); }
  step()    { this.noise(0.05, 0.025, 500); }
  pickup()  { this.tone(523, 0.12, 'triangle', 0.1); this.tone(784, 0.18, 'triangle', 0.1, null, 0.09); }
  unlock()  { this.tone(220, 0.08, 'square', 0.05); this.tone(440, 0.16, 'triangle', 0.1, null, 0.1); }
  denied()  { this.tone(196, 0.18, 'sawtooth', 0.045, 147); }
  talk()    { this.tone(392, 0.07, 'triangle', 0.05); }
  winch()   { for (let i = 0; i < 6; i++) this.tone(180 + i * 30, 0.09, 'square', 0.04, null, i * 0.16); this.noise(0.9, 0.05, 300); }
  pour()    { this.noise(0.8, 0.07, 900); }
  polish()  { this.noise(0.5, 0.04, 2400); this.tone(1046, 0.25, 'sine', 0.07, 1568, 0.3); }
  match()   { this.noise(0.25, 0.09, 3000); this.tone(880, 0.4, 'sine', 0.05, 1320, 0.15); }
  gull()    { this.tone(1400, 0.22, 'sine', 0.035, 900); this.tone(1500, 0.18, 'sine', 0.03, 1000, 0.28); }
  bell() {
    // The sunken bell: stacked inharmonic partials, long decay.
    for (const [f, g] of [[98, 0.22], [147, 0.14], [196, 0.1], [262, 0.06], [392, 0.035]])
      this.tone(f, 3.2, 'sine', g);
    this.noise(0.4, 0.04, 600);
  }
  fanfare() {
    for (const [i, f] of [523, 659, 784, 1046].entries())
      this.tone(f, 0.5, 'triangle', 0.11, null, i * 0.16);
  }
}
