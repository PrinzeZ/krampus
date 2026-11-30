/* Settings (volume, key bindings, touch mode) + Ctl: unified keyboard-rebinding / gamepad / touch input.
 * Strategy: every scene already listens to ordinary keyboard events. Ctl translates rebinding, pad and touch input into
 * synthetic KeyboardEvents of the game's native keys, so every scene (world, battle, dialogue, title, cutscene) works unchanged. */
const ACTIONS = [
  ['up', 'Move up'], ['down', 'Move down'], ['left', 'Move left'], ['right', 'Move right'],
  ['interact', 'Talk / interact'], ['run', 'Run (hold)'], ['menu', 'Menu'], ['phone', 'Phone'],
];
const KEY_DEFAULTS = {
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  interact: ['KeyE', 'Space', 'Enter'], run: ['ShiftLeft', 'ShiftRight'], menu: ['Escape', 'KeyI', 'Tab'], phone: ['KeyP'],
};
const KEY_CANON = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', interact: 'Enter', run: 'ShiftLeft', menu: 'Escape', phone: 'KeyP' };
const KEY_CODES = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, Enter: 13, ShiftLeft: 16, Escape: 27, KeyP: 80, Space: 32 };
const KEY_RESERVED = ['Escape', 'KeyM', 'KeyF', 'F11'];       // fixed: skip/close, mute, fullscreen

const Settings = {
  vol: { master: 0.7, music: 1, sfx: 1 },
  keys: JSON.parse(JSON.stringify(KEY_DEFAULTS)),
  touch: 'auto',                                                // 'auto' | 'on' | 'off'
  textSpeed: 'normal',                                          // 'slow' | 'normal' | 'fast' | 'instant' (dialogue typing)
  reduceMotion: false,                                          // true = no camera shake / screen flashes
  capturing: null,                                              // action currently waiting for a new key
  load() {
    try {
      const o = JSON.parse(localStorage.getItem('krampus_settings') || 'null'); if (!o) return;
      if (o.vol) for (const k of ['master', 'music', 'sfx']) if (typeof o.vol[k] === 'number') this.vol[k] = Math.min(1, Math.max(0, o.vol[k]));
      if (o.keys) for (const [a] of ACTIONS) if (Array.isArray(o.keys[a]) && o.keys[a].length) this.keys[a] = o.keys[a].filter(c => typeof c === 'string');
      if (['auto', 'on', 'off'].includes(o.touch)) this.touch = o.touch;
      if (['slow', 'normal', 'fast', 'instant'].includes(o.textSpeed)) this.textSpeed = o.textSpeed;
      this.reduceMotion = !!o.reduceMotion;
    } catch (e) {}
  },
  save() { try { localStorage.setItem('krampus_settings', JSON.stringify({ vol: this.vol, keys: this.keys, touch: this.touch, textSpeed: this.textSpeed, reduceMotion: this.reduceMotion })); } catch (e) {} },
  setVol(k, v) { this.vol[k] = Math.min(1, Math.max(0, v)); this.save(); if (typeof Sfx !== 'undefined') Sfx.applyVolume(); },
  resetKeys() { this.keys = JSON.parse(JSON.stringify(KEY_DEFAULTS)); this.save(); },
  keyName(c) {
    const m = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'Space', Enter: 'Enter', Escape: 'Esc', ShiftLeft: 'Shift', ShiftRight: 'Shift', Tab: 'Tab', Backspace: 'Backspace' };
    return m[c] || c.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ');
  },
  keyText(a) { return [...new Set(this.keys[a].map(c => this.keyName(c)))].join(' / '); },
  /** called by Ctl with the next physical key while the Change button is waiting */
  captured(code) {
    const a = this.capturing; this.capturing = null; let msg = '';
    if (code === 'Escape') msg = 'Cancelled.';
    else if (KEY_RESERVED.includes(code)) msg = `${this.keyName(code)} is reserved (M mute, F fullscreen, Esc close/skip).`;
    else {
      const other = ACTIONS.find(([x]) => x !== a && this.keys[x].includes(code));
      if (other) msg = `${this.keyName(code)} is already used for "${other[1]}".`;
      else { this.keys[a] = [code]; this.save(); msg = `${ACTIONS.find(x => x[0] === a)[1]} is now ${this.keyName(code)}.`; }
    }
    if (typeof Menu !== 'undefined' && Menu.isOpen) { Menu.opts.msg = msg; Menu.render(); }
  },
};
Settings.load();

const Ctl = {
  src: {}, held: new Set(), padPrev: {}, padNavPrev: [0, 0], touchOn: false, seenTouch: false,
  /** one source (kb / pad / touch) pressing or releasing a native key; the union of all sources drives the synthetic events */
  set(source, code, down) {
    const s = this.src[source] || (this.src[source] = new Set()); const was = this.held.has(code);
    down ? s.add(code) : s.delete(code);
    const now = Object.values(this.src).some(x => x.has(code));
    if (now && !was) { this.held.add(code); this.fire(code, true); } else if (!now && was) { this.held.delete(code); this.fire(code, false); }
    else if (now && was && down && source === 'kb') this.fire(code, true);     // OS key auto-repeat
  },
  fire(code, down) {
    const kc = KEY_CODES[code] || 0;
    const ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code === 'Space' ? ' ' : code, keyCode: kc, which: kc, bubbles: true, cancelable: true });
    ev.__ctl = true; document.body.dispatchEvent(ev);
  },
  tap(code, ms = 90) { this.set('tap:' + code, code, true); setTimeout(() => this.set('tap:' + code, code, false), ms); },
  press(name) {                                                 // virtual button: 'a' interact, 'b' menu/close, 'phone'
    if (name === 'a') { if (Menu.isOpen) Menu.padOk(); else this.tap('Enter'); }
    else if (name === 'b') { if (Menu.isOpen) Menu.close(); else this.tap('Escape'); }
    else if (name === 'phone') { if (!Menu.isOpen) this.tap('KeyP'); }
  },

  init() {
    const onKey = (e, down) => {
      if (e.__ctl) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && !(t.type === 'range' && false)) return;
      if (Settings.capturing) { e.preventDefault(); e.stopImmediatePropagation(); if (down && !e.repeat) Settings.captured(e.code); return; }
      const code = e.code; if (KEY_RESERVED.includes(code)) return;
      const bound = ACTIONS.find(([a]) => Settings.keys[a].includes(code));
      if (bound) { const a = bound[0]; if (KEY_DEFAULTS[a].includes(code)) return; e.preventDefault(); e.stopImmediatePropagation(); this.set('kb:' + code, KEY_CANON[a], down); return; }
      if (ACTIONS.some(([a]) => KEY_DEFAULTS[a].includes(code))) { e.preventDefault(); e.stopImmediatePropagation(); }   // a default key that was rebound away: dead
    };
    window.addEventListener('keydown', e => onKey(e, true), true); window.addEventListener('keyup', e => onKey(e, false), true);
    window.addEventListener('blur', () => { for (const s of Object.keys(this.src)) for (const c of [...this.src[s]]) this.set(s, c, false); });
    window.addEventListener('gamepadconnected', e => this.toast('Controller connected: ' + String(e.gamepad.id).slice(0, 40) + (e.gamepad.mapping === 'standard' ? '' : '  (non-standard layout, buttons may differ)')));
    window.addEventListener('gamepaddisconnected', () => this.toast('Controller disconnected'));
    window.addEventListener('orientationchange', () => setTimeout(() => this.checkOrient(), 250)); document.addEventListener('contextmenu', e => { if (this.touchOn) e.preventDefault(); });
    this.initTouch(); const loop = () => { this.pollPad(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  },

  // ---------------------------------------------------------------- gamepad
  pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : []; const p = [...pads].find(x => x && x.connected !== false);
    if (!p) { if (this.padPrev.on) { this.padPrev = {}; ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft'].forEach(c => this.set('pad', c, false)); } return; }
    const b = i => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes || [0, 0];
    const L = ax[0] < -0.45 || b(14), R = ax[0] > 0.45 || b(15), U = ax[1] < -0.45 || b(12), D = ax[1] > 0.45 || b(13);
    const dx = (R ? 1 : 0) - (L ? 1 : 0), dy = (D ? 1 : 0) - (U ? 1 : 0);
    if (Menu.isOpen) {
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].forEach(c => this.set('pad', c, false));
      if ((dx || dy) && (dx !== this.padNavPrev[0] || dy !== this.padNavPrev[1])) Menu.padNav(dx, dy);
    } else { this.set('pad', 'ArrowLeft', L); this.set('pad', 'ArrowRight', R); this.set('pad', 'ArrowUp', U); this.set('pad', 'ArrowDown', D); }
    this.padNavPrev = [dx, dy];
    this.set('pad', 'ShiftLeft', b(2) || b(7) || b(6) || b(5));          // X / triggers / RB = run
    const edge = (i, fn) => { if (b(i) && !this.padPrev[i]) fn(); this.padPrev[i] = b(i); };
    edge(0, () => this.press('a')); edge(1, () => this.press('b')); edge(9, () => this.press('b')); edge(8, () => this.press('b')); edge(3, () => this.press('phone'));
    this.padPrev.on = true;
  },

  // ---------------------------------------------------------------- touch
  wantTouch() { return Settings.touch === 'on' || (Settings.touch === 'auto' && (this.seenTouch || (window.matchMedia && matchMedia('(pointer: coarse)').matches))); },
  initTouch() {
    const wrap = document.getElementById('wrap'); const d = document.createElement('div'); d.id = 'touch'; d.className = 'hidden';
    d.innerHTML = '<div id="joy"><i id="knob"></i></div><div id="tbtns"><button data-b="run" class="hold">RUN</button><button data-b="phone">☎</button><button data-b="b">MENU</button><button data-b="a" class="big">A</button></div>';
    wrap.appendChild(d); this.touchEl = d;
    const joy = d.querySelector('#joy'), knob = d.querySelector('#knob'); let jid = null;
    const move = e => {
      const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let x = e.clientX - cx, y = e.clientY - cy; const m = r.width / 2, l = Math.hypot(x, y) || 1;
      if (l > m) { x *= m / l; y *= m / l; } knob.style.transform = `translate(${x}px,${y}px)`;
      const th = m * 0.3; this.set('touch', 'ArrowLeft', x < -th); this.set('touch', 'ArrowRight', x > th); this.set('touch', 'ArrowUp', y < -th); this.set('touch', 'ArrowDown', y > th);
    };
    const end = () => { jid = null; knob.style.transform = ''; ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(c => this.set('touch', c, false)); };
    joy.addEventListener('pointerdown', e => { jid = e.pointerId; joy.setPointerCapture(e.pointerId); move(e); e.preventDefault(); });
    joy.addEventListener('pointermove', e => { if (e.pointerId === jid) move(e); }); joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
    d.querySelectorAll('#tbtns button').forEach(btn => {
      const b = btn.dataset.b;
      btn.addEventListener('pointerdown', e => { e.preventDefault(); btn.setPointerCapture(e.pointerId); btn.classList.add('on'); if (b === 'run') this.set('touch', 'ShiftLeft', true); else this.press(b); });
      const up = () => { btn.classList.remove('on'); if (b === 'run') this.set('touch', 'ShiftLeft', false); };
      btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
    });
    window.addEventListener('touchstart', () => { this.seenTouch = true; this.refreshTouch(); }, { passive: true, once: true });
    this.refreshTouch(); setInterval(() => this.refreshTouch(), 1000);
  },
  refreshTouch() { const on = this.wantTouch(); if (on !== this.touchOn) { this.touchOn = on; this.touchEl.classList.toggle('hidden', !on); } this.checkOrient(); },
  /** let go of every virtual stick/button (used when the pad gets hidden while a finger is still down, so nothing sticks) */
  releaseTouch() {
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ShiftLeft'].forEach(c => this.set('touch', c, false));
    const k = document.getElementById('knob'); if (k) k.style.transform = '';
    document.querySelectorAll('#tbtns button.on').forEach(b => b.classList.remove('on'));
  },
  /** World = pad on. Title / cutscenes / battle / credits are tap-driven, so the pad is hidden there */
  touchUi(on) { document.body.classList.toggle('no-touch-ui', !on); },
  /** portrait phone: ask the player to turn the device (the game is 16:9) */
  checkOrient() { const el = document.getElementById('rotate'); if (!el) return; const portrait = innerHeight > innerWidth * 1.1 && window.matchMedia && matchMedia('(pointer: coarse)').matches; el.classList.toggle('hidden', !portrait); },
  /** short haptic / rumble pulse for heavy hits (gamepad actuator, else phone vibration) */
  rumble(strong = 0.6, ms = 140) {
    try {
      const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(x => x && x.connected !== false);
      if (p && p.vibrationActuator && p.vibrationActuator.playEffect) { p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * 0.6 }); return; }
      if (this.touchOn && navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {}
  },
  toast(msg) { let t = document.getElementById('ctl-toast'); if (!t) { t = document.createElement('div'); t.id = 'ctl-toast'; t.style.cssText = 'position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:98;background:rgba(18,12,24,.92);border:2px solid #8f2938;color:#f1e6cf;padding:6px 14px;font:14px Trebuchet MS,sans-serif;pointer-events:none;transition:opacity .4s'; document.body.appendChild(t); } t.textContent = msg; t.style.opacity = 1; clearTimeout(this._tt); this._tt = setTimeout(() => t.style.opacity = 0, 2600); },
};
