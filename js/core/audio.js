/* Audio. Real files live in assets/audio/ (music_<track>.ogg|m4a and sfx_<name>.ogg|m4a, rendered by tools/make_audio.py - or drop in
 * your own recordings with the same names). If a file is missing or not decoded yet, the tiny built-in WebAudio synth below stands in. */
const SFX_FILES = ['blip', 'select', 'back', 'text', 'step', 'hit', 'crit', 'heal', 'coin', 'door', 'creak', 'gust', 'win', 'lose', 'roar', 'bell', 'swing', 'miss', 'hurt', 'guard', 'charge', 'pickup', 'levelup', 'save', 'unlock', 'error', 'phone', 'quest', 'summon', 'chill', 'stun', 'chest'];
const SFX_RATE = { text: [0.9, 1.2], step: [0.85, 1.15], hit: [0.95, 1.08], swing: [0.92, 1.1] };      // random pitch variation per play
const SYNTH_ALIAS = { lake: 'night', workshop: 'house', crypt: 'night', ending: 'village' };            // stand-ins while a music file is still decoding
const Sfx = {
  ctx: null, master: null, muted: false, noiseBuf: null, buf: {}, mbuf: {}, mload: {}, _ext: null,

  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') { try { const r = this.ctx.resume(); if (r && r.catch) r.catch(() => {}); } catch (e) {} } return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
    this.sfxBus = this.ctx.createGain(); this.musicBus = this.ctx.createGain(); this.sfxBus.connect(this.master); this.musicBus.connect(this.master); this.applyVolume();
    const len = this.ctx.sampleRate * 2, b = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = b;
    Ambient.start(); this.loadSfx();
  },
  /** ogg where the browser supports it, otherwise aac in .m4a (older Safari / iOS) */
  ext() { if (!this._ext) { let ok = ''; try { ok = document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"'); } catch (e) {} this._ext = ok ? 'ogg' : 'm4a'; } return this._ext; },
  fetchDecode(base) {
    const tryExt = e => fetch(`assets/audio/${base}.${e}`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(ab => new Promise((res, rej) => { const p = this.ctx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); }));
    const a = this.ext(); return tryExt(a).catch(() => tryExt(a === 'ogg' ? 'm4a' : 'ogg')).catch(() => null);
  },
  loadSfx() { SFX_FILES.forEach(n => this.fetchDecode('sfx_' + n).then(b => { if (b) this.buf[n] = b; })); },
  loadMusic(n) { return this.mload[n] || (this.mload[n] = this.fetchDecode('music_' + n).then(b => { if (b) this.mbuf[n] = b; return b; })); },
  /** play a decoded effect; returns false when the file is not available (caller falls back to the synth) */
  playBuf(n, o = {}) {
    const b = this.buf[n]; if (!this.ctx || !b) return false; const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), r = SFX_RATE[n];
    s.buffer = b; if (r) s.playbackRate.value = r[0] + Math.random() * (r[1] - r[0]); g.gain.value = o.vol === undefined ? 1 : o.vol;
    s.connect(g); g.connect(this.sfxBus); s.start(c.currentTime + (o.delay || 0)); return true;
  },
  applyVolume() { if (!this.master) return; this.master.gain.value = this.muted ? 0 : Settings.vol.master; this.musicBus.gain.value = Settings.vol.music; this.sfxBus.gain.value = Settings.vol.sfx; },
  toggleMute() { this.muted = !this.muted; this.applyVolume(); return this.muted; },

  tone(freq, dur = 0.15, type = 'sine', vol = 0.15, slideTo = 0, delay = 0, bus = null) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || this.sfxBus); o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur = 0.1, vol = 0.1, freq = 1200, type = 'lowpass', delay = 0, bus = null) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus || this.sfxBus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  blip() { this.tone(660, 0.06, 'square', 0.05); },
  select() { this.tone(520, 0.07, 'square', 0.06); this.tone(780, 0.09, 'square', 0.06, 0, 0.06); },
  back() { this.tone(300, 0.08, 'square', 0.05); },
  text() { this.tone(300 + Math.random() * 60, 0.03, 'square', 0.025); },
  step() { this.noise(0.07, 0.07, 700 + Math.random() * 400); },
  hit() { this.noise(0.18, 0.25, 900); this.tone(180, 0.18, 'sawtooth', 0.12, 50); },
  crit() { this.hit(); this.tone(900, 0.2, 'square', 0.08, 300); },
  heal() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.1, 0, i * 0.07)); },
  coin() { this.tone(988, 0.07, 'square', 0.06); this.tone(1319, 0.2, 'square', 0.06, 0, 0.07); },
  door() { this.noise(0.25, 0.12, 300); this.tone(110, 0.25, 'sine', 0.1, 70); },
  creak() { this.tone(180, 0.5, 'sawtooth', 0.04, 120); this.tone(190, 0.5, 'sawtooth', 0.03, 140, 0.05); },
  gust() { this.noise(1.2, 0.18, 500, 'bandpass'); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.1, 0, i * 0.1)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.4, 'sawtooth', 0.07, 0, i * 0.22)); },
  roar() { this.noise(1.2, 0.3, 300); this.tone(70, 1.2, 'sawtooth', 0.2, 40); this.tone(75, 1.2, 'square', 0.1, 38); },
  bell(n = 1) {
    for (let k = 0; k < n; k++) {
      const d = k * 0.7;
      [[523, 0.16], [1046, 0.08], [1568, 0.05], [1397, 0.04]].forEach(([f, v]) => this.tone(f, 2.2, 'sine', v, 0, d));
    }
  },
};

/* synth stand-ins for the effects that only exist as files */
Object.assign(Sfx, {
  swing() { this.noise(0.18, 0.14, 1800, 'bandpass'); }, miss() { this.noise(0.22, 0.07, 900, 'bandpass'); },
  hurt() { this.noise(0.2, 0.2, 500); this.tone(140, 0.25, 'sawtooth', 0.1, 60); }, guard() { this.tone(520, 0.3, 'triangle', 0.1, 300); this.noise(0.08, 0.1, 4000, 'highpass'); },
  charge() { this.tone(80, 0.8, 'sawtooth', 0.08, 300); }, pickup() { this.tone(520, 0.15, 'sine', 0.1, 1040); },
  levelup() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.09, 0, i * 0.08)); },
  save() { this.tone(784, 0.6, 'sine', 0.1); this.tone(1175, 0.6, 'sine', 0.07, 0, 0.1); }, unlock() { this.tone(900, 0.05, 'square', 0.06); this.noise(0.2, 0.12, 300, 'lowpass', 0.15); },
  error() { this.tone(150, 0.2, 'square', 0.06, 110); }, phone() { this.tone(1318, 0.2, 'sine', 0.1); this.tone(1760, 0.3, 'sine', 0.1, 0, 0.13); },
  quest() { [784, 1046, 1318].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.09, 0, i * 0.13)); }, summon() { this.noise(0.8, 0.12, 400, 'bandpass'); this.tone(90, 0.8, 'sawtooth', 0.08, 130); },
  chill() { [2093, 1976, 1760, 1568].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.05, 0, i * 0.06)); }, stun() { this.tone(1200, 0.2, 'square', 0.05, 200); },
  chest() { this.creak(); this.tone(1318, 0.5, 'sine', 0.08, 0, 0.4); },
});
/* every named effect prefers its recorded/rendered file and only then falls back to the synth */
SFX_FILES.forEach(n => {
  const syn = Sfx[n];
  Sfx[n] = function (a) {
    if (n === 'bell') { const k = a || 1; let ok = false; for (let i = 0; i < k; i++) ok = this.playBuf('bell', { delay: i * 0.7 }) || ok; if (ok) return; }
    else if (this.playBuf(n)) return;
    if (syn) syn.call(this, a);
  };
});

/* Wind ambience */
const Ambient = {
  gain: null, start() {
    const c = Sfx.ctx; if (!c || this.gain) return;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    s.buffer = Sfx.noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.7; g.gain.value = 0.0;
    lfo.frequency.value = 0.13; lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    s.connect(f); f.connect(g); g.connect(Sfx.musicBus); s.start(); this.gain = g;
  },
  level(v) { if (this.gain) this.gain.gain.linearRampToValueAtTime(v, Sfx.ctx.currentTime + 1.5); },
};

/* Tiny step sequencer — original melodies (MIDI numbers, null = rest) */
const TRACKS = {
  title:   { step: 0.42, wave: 'triangle', vol: 0.09, drone: 45, notes: [69, null, 72, null, 76, null, 75, null, 74, null, 72, null, 69, null, null, null, 67, null, 71, null, 74, null, 73, null, 72, null, 69, null, 64, null, null, null] },
  village: { step: 0.38, wave: 'triangle', vol: 0.08, drone: 45, notes: [64, null, 67, null, 71, null, 67, null, 69, null, 67, null, 64, null, null, null, 62, null, 65, null, 69, null, 65, null, 67, null, 64, null, null, null, null, null] },
  house:   { step: 0.4, wave: 'sine', vol: 0.09, drone: 40, notes: [60, null, 64, null, 67, null, 64, null, 65, null, 64, null, 60, null, null, null, 59, null, 62, null, 65, null, 62, null, 64, null, 60, null, null, null, null, null] },
  forest:  { step: 0.55, wave: 'sine', vol: 0.07, drone: 38, notes: [57, null, null, null, 60, null, null, 59, null, null, null, null, 55, null, null, null, 56, null, null, null, null, null, 52, null, null, null, null, null, null, null, null, null] },
  prologue:{ step: 0.5, wave: 'triangle', vol: 0.08, drone: 43, notes: [72, null, 71, null, 67, null, 64, null, 65, null, 64, null, 62, null, null, null, 72, null, 71, null, 68, null, 64, null, 66, null, 65, null, null, null, null, null] },
  battle:  { step: 0.17, wave: 'square', vol: 0.045, drone: 33, notes: [45, null, 45, 57, 45, null, 48, null, 45, null, 45, 57, 45, 51, 50, null, 43, null, 43, 55, 43, null, 46, null, 43, null, 43, 55, 44, 50, 49, null] },
  boss:    { step: 0.15, wave: 'sawtooth', vol: 0.045, drone: 31, notes: [40, 40, 52, 40, 40, 51, 40, 52, 43, 43, 55, 43, 43, 54, 43, 55, 41, 41, 53, 41, 41, 52, 41, 53, 39, 39, 51, 39, 38, 50, 39, null] },
  night:   { step: 0.6, wave: 'sine', vol: 0.08, drone: 36, notes: [57, null, null, null, 56, null, null, null, 60, null, null, null, 59, null, null, null, 57, null, null, null, 53, null, null, null, 52, null, null, null, null, null, null, null] },
};
const Music = {
  cur: null, timer: null, i: 0, drone: null, src: null, pending: null,
  play(name) {
    if (this.cur === name) return; this.stop(); this.cur = name;
    if (!Sfx.ctx) { this.pending = name; return; }
    this.pending = null;
    const have = Sfx.mbuf[name]; if (have) { this.playBuf(have); return; }
    // not decoded yet (or no file): start the synth stand-in, then swap to the real track the moment it is ready
    Sfx.loadMusic(name).then(b => { if (b && this.cur === name) { this.stopSynth(); this.playBuf(b); } });
    this.playSynth(SYNTH_ALIAS[name] || name);
  },
  playBuf(buf) {
    const c = Sfx.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.loop = true; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + 1.2);
    s.connect(g); g.connect(Sfx.musicBus); s.start(); this.src = { s, g };
  },
  stopBuf() {
    if (!this.src) return; const { s, g } = this.src, t = Sfx.ctx.currentTime; this.src = null;
    try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.7); s.stop(t + 0.8); } catch (e) {}
  },
  playSynth(name) {
    const tr = TRACKS[name]; if (!tr || !Sfx.ctx) return; this.i = 0;
    if (tr.drone) {
      const o = Sfx.ctx.createOscillator(), g = Sfx.ctx.createGain(); o.type = 'sine'; o.frequency.value = 440 * Math.pow(2, (tr.drone - 69) / 12);
      g.gain.value = 0; g.gain.linearRampToValueAtTime(name === 'battle' || name === 'boss' ? 0.09 : 0.05, Sfx.ctx.currentTime + 2); o.connect(g); g.connect(Sfx.musicBus); o.start(); this.drone = { o, g };
    }
    const tick = () => {
      const n = tr.notes[this.i % tr.notes.length]; this.i++;
      if (n !== null && n !== undefined) {
        const m = n + (Math.random() < 0.05 && name !== 'battle' ? 1 : 0), f = 440 * Math.pow(2, (m - 69) / 12);      // the occasional wrong note
        Sfx.tone(f, tr.step * 3.2, tr.wave, tr.vol, 0, 0, Sfx.musicBus); if (tr.wave !== 'square' && tr.wave !== 'sawtooth') Sfx.tone(f * 2.01, tr.step * 1.6, 'sine', tr.vol * 0.4, 0, 0, Sfx.musicBus);
      }
    };
    tick(); this.timer = setInterval(tick, tr.step * 1000);
  },
  retry() { if (this.pending) { const p = this.pending; this.cur = null; this.play(p); } },
  stopSynth() {
    clearInterval(this.timer); this.timer = null;
    if (this.drone) { const d = this.drone; try { d.g.gain.linearRampToValueAtTime(0, Sfx.ctx.currentTime + 0.6); d.o.stop(Sfx.ctx.currentTime + 0.7); } catch (e) {} this.drone = null; }
  },
  stop() { this.cur = null; this.stopSynth(); this.stopBuf(); },
};
