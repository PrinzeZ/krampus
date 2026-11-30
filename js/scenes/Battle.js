/* Turn-based battle, Pokémon-style menus. Data-driven: ENEMIES / SKILLS / ITEMS in js/data/items.js.
 * An encounter is { id, enemies:[enemyId...], bg:'forest'|'bakery', boss:bool, winFlag:'flag' }. */
/** A charged (telegraphed) move hits for power x HEAVY; Guard halves any hit. Tuned in tools/balance_sim.py */
const HEAVY = 2.0;
class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }
  init(d) { this.enc = d.enc; this.ret = d.ret; this.ended = false; this.keyCb = null; }

  create() {
    fitUi(this); Ctl.touchUi(false);
    const S = Game.S, st = Game.stats(); this.st = st; this.heroName = Game.hero().name; this.heroChill = 0; this.heroGuard = 0;
    this.boss = !!this.enc.boss; this.spawnSlots = [[700, 262], [540, 292], [850, 300]];
    const ui = this.scene.get('UI'); ui.setHud(false);
    this.drawBackground(this.enc.bg || 'forest');
    this.gfx = this.add.graphics().setDepth(20);
    this.foes = []; this.enc.enemies.forEach(id => this.addFoe(id));
    this.heroKey = this.textures.exists('atk_' + Game.hero().sprite) ? 'atk_' + Game.hero().sprite : null;
    this.heroSpr = (this.heroKey ? this.add.sprite(230, 380, this.heroKey, 0) : this.add.image(230, 380, 'back_' + Game.hero().sprite)).setOrigin(0.5, 1).setScale(3.2).setDepth(10);
    this.add.ellipse(230, 376, 150, 24, 0x000000, 0.3).setDepth(9);
    this.tweens.add({ targets: this.heroSpr, scaleY: 3.25, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    // panels
    this.add.rectangle(0, 388, W, 152, 0x0f0b18).setOrigin(0).setDepth(19);
    this.add.rectangle(10, 396, 590, 136, 0x1a1426).setOrigin(0).setStrokeStyle(3, 0x7a2630).setDepth(19);
    this.add.rectangle(610, 396, 340, 136, 0x1a1426).setOrigin(0).setStrokeStyle(3, 0x7a2630).setDepth(19);
    this.msg = this.add.text(30, 412, '', { fontFamily: FONT_UI, fontSize: '20px', color: '#f1e6cf', wordWrap: { width: 550 }, lineSpacing: 6 }).setDepth(21);
    this.nameT = this.add.text(612 + 12, 308, '', { fontFamily: FONT_UI, fontSize: '16px', color: '#f1e6cf' }).setDepth(21);
    this.foeNames = this.foes.map((f, i) => this.add.text(34, 28 + i * 46, f.name, { fontFamily: FONT_UI, fontSize: '15px', color: '#f1e6cf' }).setDepth(21));
    this.labels = []; this.arrow = this.add.text(0, 0, '▼', { fontFamily: FONT_UI, fontSize: '26px', color: '#ffd24a', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5, 1).setDepth(30).setVisible(false);
    this.tweens.add({ targets: this.arrow, y: '+=6', yoyo: true, repeat: -1, duration: 350 });
    this.hpDisp = S.hp; this.mpDisp = S.mp;
    this.input.keyboard.on('keydown', e => { if (this.keyCb) this.keyCb(e.code); });
    this.input.on('pointerdown', () => { if (this.keyCb) this.keyCb('Enter'); });
    Music.play(this.boss ? 'boss' : 'battle'); Ambient.level(0.05); this.cameras.main.fadeIn(350);
    this.time.delayedCall(450, () => this.run());
  }

  // ------------------------------------------------------------------ visuals
  drawBackground(kind) {
    // Use the authored pixel-art encounter plates where available; keep the original
    // procedural renderer as a fallback for lake/workshop and any future encounter.
    const bgKey = 'battle_bg_' + kind;
    if (this.textures.exists(bgKey)) {
      this.add.image(W / 2, H / 2, bgKey).setDisplaySize(W, H).setDepth(0).setScrollFactor(0);
      return;
    }
    const g = this.add.graphics().setDepth(0);
    const lerp = (a, b, t) => { const c1 = Phaser.Display.Color.IntegerToColor(a), c2 = Phaser.Display.Color.IntegerToColor(b); const c = Phaser.Display.Color.Interpolate.ColorWithColor(c1, c2, 100, t * 100); return Phaser.Display.Color.GetColor(c.r, c.g, c.b); };
    if (kind === 'lake') {
      for (let i = 0; i < 14; i++) { g.fillStyle(lerp(0x0a1230, 0x4a6a96, i / 13)); g.fillRect(0, i * 14, W, 14); }
      g.fillStyle(0xdfe8ff, 0.9); g.fillCircle(1100, 80, 28); g.fillStyle(0x1a2a50, 1); g.fillCircle(1110, 74, 26);
      const r = rng(8); for (let x = -30; x < W + 90; x += 130) this.add.image(x + r() * 40, 214, 'p_' + (r() < 0.5 ? 'pine_a' : 'pine_b')).setOrigin(0.5, 1).setScale(2.4 + r() * 0.4).setTint(0x3c5a78).setDepth(1);
      for (let i = 0; i < 13; i++) { g.fillStyle(lerp(0x9fd0f0, 0xd6ecfc, i / 12)); g.fillRect(0, 212 + i * 14, W, 14); }
      g.lineStyle(2, 0xffffff, 0.55); for (let i = 0; i < 14; i++) { let x = r() * W, y = 230 + r() * 150; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += 14 + r() * 24; y += (r() - 0.5) * 20; g.lineTo(x, y); } g.strokePath(); }
    } else if (kind === 'workshop') {
      for (let i = 0; i < 14; i++) { g.fillStyle(lerp(0x24160f, 0x4a3020, i / 13)); g.fillRect(0, i * 14, W, 14); }
      for (let x = 30; x < W; x += 150) { g.fillStyle(0x6a4a30); g.fillRect(x, 30, 90, 8); g.fillRect(x, 60, 90, 8); g.fillRect(x, 90, 90, 8); const c = [0xc03a3a, 0x3a8a4a, 0xd8b040]; for (let k = 0; k < 4; k++) { g.fillStyle(c[(k + x) % 3]); g.fillRect(x + 6 + k * 21, 14, 14, 16); g.fillRect(x + 6 + k * 21, 44, 14, 16); } }
      g.lineStyle(4, 0x8a6a40, 0.8); g.strokeCircle(1160, 120, 40); g.strokeCircle(1160, 120, 20); g.strokeCircle(1100, 150, 26);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 30; x++) { g.fillStyle((x + y) % 2 ? 0x5a4026 : 0x4c3420); g.fillRect(x * 48, 200 + y * 24, 48, 24); }
      g.fillStyle(0x000000, 0.3); g.fillRect(0, 200, W, 188); g.fillStyle(0xffb060, 0.1); g.fillEllipse(700, 300, 560, 170);
    } else if (kind === 'bakery') {
      for (let i = 0; i < 14; i++) { g.fillStyle(lerp(0x3a1a1c, 0x5c3030, i / 13)); g.fillRect(0, i * 14, W, 14); }
      for (let x = 20; x < W; x += 140) { g.fillStyle(0x7a5a48); g.fillRect(x, 20, 70, 4); g.fillStyle(0x2a3a66); g.fillRect(x + 8, 40, 54, 70); g.fillStyle(0xffb060, 0.35); g.fillRect(x + 8, 40, 54, 70); g.lineStyle(4, 0x6a4a3a); g.strokeRect(x + 8, 40, 54, 70); g.lineStyle(2, 0x6a4a3a); g.lineBetween(x + 35, 40, x + 35, 110); }
      for (let y = 0; y < 8; y++) for (let x = 0; x < 20; x++) { g.fillStyle((x + y) % 2 ? 0x8a6470 : 0x6e4c5a); g.fillRect(x * 48, 200 + y * 24 + (y > 4 ? 0 : 0), 48, 24); }
      g.fillStyle(0x000000, 0.35); g.fillRect(0, 200, W, 188); g.fillStyle(0xff9a40, 0.12); g.fillEllipse(700, 300, 520, 160);
    } else {
      for (let i = 0; i < 14; i++) { g.fillStyle(lerp(0x080c26, 0x2e3e72, i / 13)); g.fillRect(0, i * 14, W, 14); }
      g.fillStyle(0xdfe8ff, 0.9); g.fillCircle(150, 70, 26); g.fillStyle(0x2e3e72, 1); g.fillCircle(160, 64, 24);
      const r = rng(5);
      for (const [layer, step, tint, y, sc] of [[1, 120, 0x3c5a78, 226, 2.6], [2, 150, 0x213548, 246, 3.2]])
        for (let x = -30; x < W + 90; x += step) this.add.image(x + r() * 40, y + r() * 6, 'p_' + (r() < 0.55 ? 'pine_a' : 'pine_b')).setOrigin(0.5, 1).setScale(sc + r() * 0.5).setTint(tint).setDepth(layer);
      for (let i = 0; i < 12; i++) { g.fillStyle(lerp(0x93a9cc, 0xc4d4ec, i / 11)); g.fillRect(0, 220 + i * 14, W, 14); }
      for (let i = 0; i < 60; i++) { g.fillStyle(0xffffff, 0.5); g.fillRect(r() * W, 230 + r() * 160, 3, 2); }
    }
    this.add.particles(0, 0, 'flake', { x: { min: 0, max: W }, y: -8, lifespan: 5000, speedY: { min: 40, max: 80 }, speedX: { min: -30, max: -5 }, scale: { min: 0.4, max: 1 }, alpha: 0.6, frequency: 90 }).setDepth(5);
  }
  addFoe(id) {
    // Krampus uses a 233×174 attack-frame canvas (taller than his 123×148 idle art).
    // Its scale is tuned in ENEMIES so the antlers and lower body stay inside the battle viewport.
    const def = ENEMIES[id], i = this.foes.length, [x, baseY] = this.spawnSlots[Math.min(i, 2)];
    const y = id === 'krampus_big' ? 320 : baseY;
    const spr = this.add.sprite(x + 260, y, def.sprite, 0).setOrigin(0.5, 1).setScale(def.scale).setDepth(9 + i).setAlpha(0);
    if (!def.single) spr.play(def.sprite + '_idle'); else this.tweens.add({ targets: spr, scaleY: def.scale * 1.025, duration: 1100, yoyo: true, repeat: -1 });
    const sh = this.add.ellipse(x, y - 2, spr.displayWidth * 0.7, 24, 0x000000, 0.3).setDepth(8); this.tweens.add({ targets: spr, x, alpha: 1, duration: 500, ease: 'Cubic.easeOut' });
    const f = { id, def, name: def.name, hp: def.hp, maxHp: def.hp, spr, sh, x, y, h: spr.displayHeight, disp: def.hp, stun: 0, chill: 0, charging: null, brace: 0, braces: 0, last: null }; this.foes.push(f); return f;
  }
  update() {
    const S = Game.S, st = this.st, g = this.gfx; g.clear();
    this.hpDisp += (S.hp - this.hpDisp) * 0.15; this.mpDisp += (S.mp - this.mpDisp) * 0.15;
    this.foes.forEach((f, i) => {
      f.disp += (f.hp - f.disp) * 0.15; const y = 24 + i * 46;
      g.fillStyle(0x120e1c, 0.92).fillRect(24, y, 300, 42).lineStyle(2, 0x7a2630).strokeRect(24, y, 300, 42);
      g.fillStyle(0x3a1c24).fillRect(34, y + 27, 280, 10); g.fillStyle(f.disp / f.maxHp > 0.3 ? 0x5fc46a : 0xc8323c).fillRect(34, y + 27, 280 * Math.max(0, f.disp) / f.maxHp, 10);
      this.foeNames[i].setAlpha(f.hp > 0 ? 1 : 0.4).setText(f.name + (f.stun > 0 ? '  [stunned]' : '') + (f.chill > 0 ? '  [chilled]' : '') + (f.charging ? '  [CHARGING!]' : '') + (f.brace > 0 ? '  [braced]' : ''));
    });
    g.fillStyle(0x120e1c, 0.92).fillRect(612, 298, 336, 80).lineStyle(2, 0x7a2630).strokeRect(612, 298, 336, 80);
    g.fillStyle(0x3a1c24).fillRect(624, 330, 300, 12).fillRect(624, 350, 300, 9);
    g.fillStyle(S.hp / st.maxHp > 0.3 ? 0x5fc46a : 0xc8323c).fillRect(624, 330, 300 * Math.max(0, this.hpDisp) / st.maxHp, 12); g.fillStyle(0x4a8fd8).fillRect(624, 350, 300 * Math.max(0, this.mpDisp) / st.maxMp, 9);
    this.nameT.setText(`${this.heroName}  Lv ${S.level}     HP ${Math.max(0, S.hp)}/${st.maxHp}   MP ${S.mp}/${st.maxMp}${this.heroChill > 0 ? '  [chilled]' : ''}${this.heroGuard > 0 ? '  [guarding]' : ''}`).setFontSize(14).setY(306);
  }
  floatText(x, y, t, color = '#ffffff') {
    const o = this.add.text(x, y, t, { fontFamily: FONT_UI, fontSize: '30px', fontStyle: 'bold', color, stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setDepth(40);
    this.tweens.add({ targets: o, y: y - 50, alpha: 0, duration: 900, delay: 200, onComplete: () => o.destroy() });
  }
  hitFlash(spr, tint = 0xff4040) { spr.setTint(tint); this.time.delayedCall(140, () => spr.clearTint()); this.tweens.add({ targets: spr, x: spr.x + 12, duration: 50, yoyo: true, repeat: 3 }); }

  // ------------------------------------------------------------------ input helpers
  say(text, hold = 1100) {
    return new Promise(res => {
      this.clearMenu(); this.msg.setText(text); let done = false; const t0 = this.time.now;
      const fin = () => { if (done) return; done = true; this.keyCb = null; res(); };
      this.time.delayedCall(hold, fin); this.keyCb = c => { if (this.time.now - t0 > 280 && ['Enter', 'Space', 'KeyZ', 'KeyE'].includes(c)) fin(); };
    });
  }
  clearMenu() { this.labels.forEach(l => l.destroy()); this.labels = []; this.arrow.setVisible(false); }
  choose(opts, { cols = 1, onMove = null, cancel = true, disabled = [], x0 = 640, y0 = 410, colW = 150, rowH = 38 } = {}) {
    return new Promise(res => {
      this.clearMenu(); let sel = disabled.includes(0) ? Math.max(0, opts.findIndex((_, i) => !disabled.includes(i))) : 0;
      const draw = () => { this.labels.forEach((l, i) => { if (i >= opts.length) return; l.setText((i === sel ? '▶ ' : '   ') + opts[i]); l.setColor(disabled.includes(i) ? '#6a5f58' : i === sel ? '#ffd99a' : '#f1e6cf'); }); if (onMove) onMove(sel); };
      opts.forEach((o, i) => {
        const l = this.add.text(x0 - 10 + (i % cols) * colW, y0 - 6 + Math.floor(i / cols) * rowH, o, { fontFamily: FONT_UI, fontSize: '19px', color: '#f1e6cf', padding: { x: 10, y: 6 } }).setDepth(21).setInteractive({ useHandCursor: true });   // padded = comfortable thumb target
        l.on('pointerover', () => { sel = i; draw(); }); l.on('pointerdown', e => { sel = i; e.event && e.event.stopPropagation && e.event.stopPropagation(); this.keyCb && this.keyCb('Enter'); });
        this.labels.push(l);
      });
      if (cancel && Ctl.touchOn) {                                           // no B button on a phone in battle: give submenus an on-screen Back
        const bl = this.add.text(852, 494, '◀ Back', { fontFamily: FONT_UI, fontSize: '17px', color: '#ffd99a', padding: { x: 12, y: 8 } }).setDepth(22).setInteractive({ useHandCursor: true });
        bl.on('pointerdown', e => { e.event && e.event.stopPropagation && e.event.stopPropagation(); this.keyCb && this.keyCb('Escape'); }); this.labels.push(bl);
      }
      draw();
      const rows = Math.ceil(opts.length / cols);
      this.keyCb = c => {
        let d = 0;
        if (c === 'ArrowUp' || c === 'KeyW') d = -cols; else if (c === 'ArrowDown' || c === 'KeyS') d = cols; else if (c === 'ArrowLeft' || c === 'KeyA') d = -1; else if (c === 'ArrowRight' || c === 'KeyD') d = 1;
        if (d) { const n = sel + d; if (n >= 0 && n < opts.length) { sel = n; Sfx.blip(); draw(); } return; }
        if (['Enter', 'Space', 'KeyZ', 'KeyE'].includes(c)) { if (disabled.includes(sel)) { Sfx.back(); return; } Sfx.select(); this.keyCb = null; res(sel); }
        if (cancel && ['Escape', 'KeyX', 'Backspace'].includes(c)) { Sfx.back(); this.keyCb = null; res(-1); }
      };
    });
  }
  alive() { return this.foes.filter(f => f.hp > 0); }
  async pickTarget() {
    const al = this.alive(); if (al.length === 1) return al[0];
    this.msg.setText('Choose a target.');
    const i = await this.choose(al.map(f => f.name), { onMove: k => { const f = al[k]; this.arrow.setVisible(true).setPosition(f.x, f.y - f.h - 4); } });
    this.arrow.setVisible(false); return i < 0 ? null : al[i];
  }

  // ------------------------------------------------------------------ flow
  async run() {
    const first = this.foes[0];
    const same = this.foes.every(f => f.name === first.name);
    await this.say(this.boss ? `${first.name} rises to meet you!` : this.foes.length > 1 ? (same ? `${this.foes.length} ${first.name}s block your path!` : 'Creatures of the taiga block your path!') : `A ${first.name} blocks your path!`, 1300);
    while (!this.ended) {
      const act = await this.playerTurn(); if (this.ended) return;
      if (act.type === 'guard') this.heroGuard = 1;
      const order = [{ k: 'h', s: this.st.spd + Math.random() * 3 }, ...this.alive().map(f => ({ k: 'f', f, s: f.def.spd + Math.random() * 3 }))].sort((a, b) => b.s - a.s);
      for (const o of order) {
        if (this.ended) return; if (Game.S.hp <= 0 || !this.alive().length) break;
        if (o.k === 'h') await this.heroAct(act); else if (o.f.hp > 0) await this.foeAct(o.f);
      }
      if (this.ended) return;
      if (!this.alive().length) return this.win(); if (Game.S.hp <= 0) return this.lose();
      this.foes.forEach(f => { if (f.stun > 0) f.stun--; if (f.chill > 0) f.chill--; if (f.brace > 0) f.brace--; }); if (this.heroChill > 0) this.heroChill--; if (this.heroGuard > 0) { this.heroGuard--; this.dropGuardFx(); }
    }
  }
  async playerTurn() {
    const S = Game.S;
    while (true) {
      this.msg.setText(`What will ${this.heroName} do?`);
      const cf = this.alive().find(f => f.charging); this.msg.setText(cf ? `${cf.name} is gathering power! Guard to halve the blow.` : `What will ${this.heroName} do?`);
      const c = await this.choose(['Attack', 'Skill', 'Item', 'Guard', 'Run'], { cols: 2, cancel: false, onMove: k => { if (k === 3) this.msg.setText('Guard: take half damage this round and regain 2 MP. Use it when a foe is charging.'); else this.msg.setText(cf ? `${cf.name} is gathering power! Guard to halve the blow.` : `What will ${this.heroName} do?`); } });
      if (c === 0) { const t = await this.pickTarget(); if (t) return { type: 'attack', target: t }; }
      if (c === 1) {
        const sk = Game.hero().skills.map(id => ({ id, ...SKILLS[id] })), dis = sk.map((s, i) => S.mp < s.mp ? i : -1).filter(i => i >= 0);
        const i = await this.choose(sk.map(s => `${s.name}  ${s.mp}MP`), { disabled: dis, x0: 630, colW: 0, onMove: k => this.msg.setText(sk[k].desc) });
        if (i >= 0) { const s = sk[i]; if (s.power) { const t = await this.pickTarget(); if (t) return { type: 'skill', skill: s, target: t }; } else return { type: 'skill', skill: s }; }
      }
      if (c === 2) {
        const ids = Object.keys(S.inv).filter(id => ITEMS[id] && ITEMS[id].type === 'consumable');
        if (!ids.length) { await this.say('Your backpack has nothing usable.', 700); continue; }
        const i = await this.choose(ids.map(id => `${ITEMS[id].name} ×${S.inv[id]}`), { x0: 630, onMove: k => this.msg.setText(ITEMS[ids[k]].desc), rowH: 30, y0: 404 });
        if (i >= 0) return { type: 'item', id: ids[i] };
      }
      if (c === 3) return { type: 'guard' };
      if (c === 4) return { type: 'run' };
    }
  }
  rand(a, b) { return Phaser.Math.Between(a, b); }
  /** attack-frame poses (tools/gen_attack_frames.py): 0 idle, 1 wind-up, 2 strike, 3 recover, 4 hurt */
  poseHero(fr, rest) { if (this.heroKey && this.heroSpr.active) { this.heroSpr.setFrame(fr); if (rest) this.time.delayedCall(rest, () => this.heroSpr.active && this.heroSpr.setFrame(0)); } }
  poseFoe(f, fr, rest) {
    const k = 'atk_' + f.def.sprite; if (!f.spr.active || !this.textures.exists(k)) return;
    if (f.spr.anims) f.spr.anims.stop(); f.spr.setTexture(k, fr);
    if (rest) this.time.delayedCall(rest, () => this.restFoe(f));
  }
  restFoe(f) { if (!f.spr.active || f.hp <= 0 || !this.textures.exists('atk_' + f.def.sprite)) return; f.spr.setTexture(f.def.sprite, 0); if (!f.def.single) f.spr.play(f.def.sprite + '_idle'); }
  wait(ms) { return new Promise(r => this.time.delayedCall(ms, r)); }
  /** crescent slash that sweeps across (x,y). dir 1 = hero striking right, -1 = foe striking left */
  slashFx(x, y, color = 0xffffff, dir = 1, big = 1) {
    const g = this.add.graphics().setDepth(26), R = 84 * big, cx = x - dir * 56 * big; const o = { p: 0 };
    this.tweens.add({ targets: o, p: 1, duration: 190, ease: 'Cubic.easeOut', onUpdate: () => {
      g.clear(); const a0 = dir > 0 ? -1.0 : Math.PI + 1.0, a1 = a0 + dir * 2.0 * o.p;
      g.lineStyle(14 * big * (1 - o.p * 0.55), color, 1 - o.p * 0.5); g.beginPath(); g.arc(cx, y, R, a0, a1, dir < 0); g.strokePath();
      g.lineStyle(5 * big, 0xffffff, 1 - o.p * 0.6); g.beginPath(); g.arc(cx, y, R - 10 * big, a0, a1, dir < 0); g.strokePath();
    }, onComplete: () => g.destroy() });
    for (let i = 0; i < 6; i++) { const s = this.add.rectangle(x, y, 4, 4, 0xffffff).setDepth(27); this.tweens.add({ targets: s, x: x + (Math.random() - 0.5) * 120, y: y + (Math.random() - 0.5) * 90, alpha: 0, duration: 320, onComplete: () => s.destroy() }); }
  }
  /** hero winds up and swings his equipped weapon at foe t. kind: swing | shot | burst */
  async swing(t, o = {}) {
    const hs = this.heroSpr, kind = o.kind || 'swing', wp = ITEMS[Game.S.equip.weapon], ty = t.y - t.h * 0.45;
    if (kind === 'swing') {
      Sfx.swing(); this.poseHero(1); this.tweens.add({ targets: hs, x: Math.max(300, t.x - 250), duration: 170, ease: 'Cubic.easeOut' }); await this.wait(160);
      let w = null; if (wp && this.textures.exists('wp_' + wp.icon)) { w = this.add.image(hs.x + 54, hs.y - 118, 'wp_' + wp.icon).setOrigin(0.2, 0.9).setScale(2.5).setDepth(12).setAngle(-95); this.tweens.add({ targets: w, angle: 75, duration: 150, ease: 'Cubic.easeIn' }); }
      this.poseHero(2); this.tweens.add({ targets: hs, angle: 6, duration: 80, yoyo: true }); await this.wait(130);
      this.slashFx(t.x, ty, o.color || 0xffffff, 1, o.big || 1); if (w) this.time.delayedCall(140, () => w.destroy());
    } else if (kind === 'shot') {
      Sfx.swing(); this.poseHero(2, 450); const ball = this.add.circle(hs.x + 60, hs.y - 110, 11, o.color || 0xdfefff).setStrokeStyle(3, 0xffffff).setDepth(26);
      this.tweens.add({ targets: ball, x: t.x - 30, y: ty, duration: 300, ease: 'Sine.easeIn', onComplete: () => { ball.destroy(); for (let i = 0; i < 10; i++) { const s = this.add.circle(t.x - 30, ty, 4, 0xffffff).setDepth(27); this.tweens.add({ targets: s, x: s.x + (Math.random() - 0.5) * 140, y: s.y + (Math.random() - 0.5) * 110, alpha: 0, duration: 380, onComplete: () => s.destroy() }); } } });
      await this.wait(310);
    } else {   // burst of light centred on the foe
      Sfx.stun(); this.poseHero(1); this.time.delayedCall(160, () => this.poseHero(2, 350));
      const ring = this.add.circle(t.x, ty, 12, o.color || 0xfff2a0, 0.9).setDepth(26); this.cameras.main.flash(180, 255, 244, 190);
      this.tweens.add({ targets: ring, scale: 9, alpha: 0, duration: 420, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() }); await this.wait(180);
    }
  }
  swingBack() { this.poseHero(3, 260); this.tweens.add({ targets: this.heroSpr, x: 230, duration: 200, ease: 'Sine.easeInOut' }); }
  async damageFoe(f, d, crit) {
    f.hp = Math.max(0, f.hp - d); if (crit) Sfx.crit(); else Sfx.hit();
    this.poseFoe(f, 4, 300); this.hitFlash(f.spr, 0xffffff); this.tweens.add({ targets: f.spr, x: f.x + 22, duration: 70, yoyo: true, ease: 'Quad.easeOut' }); if (d >= 12 || crit) this.cameras.main.shake(140, 0.006); this.floatText(f.x, f.y - f.h * 0.6, (crit ? '!' : '') + d, crit ? '#ffd24a' : '#ffffff');
  }
  async heroAct(a) {
    const S = Game.S, st = this.st, name = this.heroName, atkMul = this.heroChill > 0 ? 0.75 : 1;
    if (a.type === 'attack') {
      let t = a.target.hp > 0 ? a.target : this.alive()[0];
      await this.swing(t);
      const crit = Math.random() < 0.08; let d = Math.max(1, Math.round(((st.atk * atkMul) + this.rand(0, 3) - t.def.def * 0.6) * (crit ? 1.5 : 1) * (t.brace > 0 ? 0.5 : 1)));
      await this.damageFoe(t, d, crit); this.swingBack(); await this.say(`${name} strikes ${t.name} for ${d}!${crit ? ' A critical hit!' : ''}`, 900); await this.checkFoeDown(t);
    } else if (a.type === 'skill') {
      const s = a.skill; S.mp -= s.mp;
      if (s.heal) { const h = Math.min(s.heal, st.maxHp - S.hp); S.hp += h; Sfx.heal(); this.floatText(230, 240, '+' + h, '#7dff9a'); await this.say(`${name} uses ${s.name} and recovers ${h} HP.`); return; }
      const t = a.target.hp > 0 ? a.target : this.alive()[0];
      await this.swing(t, s.chill ? { kind: 'shot', color: 0xbfe4ff } : s.stun ? { kind: 'burst' } : { kind: 'swing', color: 0xff9a5a, big: 1.35 });
      const d = Math.max(1, Math.round((s.power + st.atk * 0.5 * atkMul - t.def.def * 0.4 + this.rand(0, 2)) * (t.brace > 0 ? 0.5 : 1)));
      await this.damageFoe(t, d, false); this.swingBack(); let txt = `${name} uses ${s.name} for ${d}!`;
      if (s.stun && Math.random() < s.stun && !t.def.boss) { t.stun = 2; txt += ` ${t.name} is stunned!`; }
      if (s.chill && Math.random() < s.chill) { t.chill = 3; Sfx.chill(); txt += ` ${t.name} shivers.`; }
      await this.say(txt, 1000);
      if (s.recoil) { S.hp = Math.max(1, S.hp - s.recoil); this.hitFlash(this.heroSpr); Sfx.hit(); await this.say(`${name} stumbles. -${s.recoil} HP.`, 700); }
      await this.checkFoeDown(t);
    } else if (a.type === 'item') {
      const it = ITEMS[a.id]; Game.remove(a.id); const h = it.heal ? Math.min(it.heal, st.maxHp - S.hp) : 0, m = it.mp ? Math.min(it.mp, st.maxMp - S.mp) : 0;
      S.hp += h; S.mp += m; Sfx.heal(); if (h) this.floatText(230, 240, '+' + h, '#7dff9a'); if (m) this.floatText(290, 260, '+' + m + ' MP', '#7ab8ff');
      await this.say(`${name} uses ${it.name}.`);
    } else if (a.type === 'guard') {
      Sfx.guard && Sfx.guard(); this.guardFx(); const m = Math.min(2, st.maxMp - S.mp); S.mp += m; if (m) this.floatText(290, 260, '+' + m + ' MP', '#7ab8ff');
      await this.say(`${name} braces for impact.`, 800);
    } else if (a.type === 'run') {
      if (this.boss) { await this.say('There is no escape from this one!'); return; }
      const fs = Math.max(...this.alive().map(f => f.def.spd)), chance = Phaser.Math.Clamp(0.55 + (st.spd - fs) * 0.06, 0.3, 0.95);
      if (Math.random() < chance) { await this.say(`${name} slips away into the snow!`, 800); this.finish('ran'); }
      else await this.say('Couldn\'t get away!');
    }
  }
  async checkFoeDown(f) {
    if (f.hp > 0) return;
    if (f.chargeFx) { f.chargeFx.destroy(); f.chargeFx = null; } this.tweens.add({ targets: [f.spr, f.sh], alpha: 0, y: '+=14', duration: 500 }); await this.say(`${f.name} crumbles into crumbs!`, 800);
  }
  /** blue guard ring around the hero for the round */
  guardFx() {
    const hs = this.heroSpr, r = this.add.ellipse(hs.x, hs.y - 70, 150, 190, 0x7ab8ff, 0.12).setStrokeStyle(4, 0xbfe4ff, 0.9).setDepth(22);
    this.tweens.add({ targets: r, alpha: 0.4, scaleX: 1.06, scaleY: 1.04, duration: 280, yoyo: true, repeat: -1 }); this.guardRing = r;
  }
  dropGuardFx() { if (this.guardRing) { const r = this.guardRing; this.guardRing = null; this.tweens.add({ targets: r, alpha: 0, duration: 200, onComplete: () => r.destroy() }); } }
  /** expected damage of a move against the hero (used by the foe AI) */
  expect(f, m, heavy) { return Math.max(1, Math.round(f.def.atk * (f.raged ? 1.3 : 1) * (m.power || 1) * (heavy ? HEAVY : 1) * (f.chill > 0 ? 0.7 : 1) + 1 - this.st.def * 0.6)); }
  /** foe move choice: finish a hurt hero, brace when hurt, don't re-chill a chilled hero, avoid repeating itself, summon when thin */
  chooseMove(f) {
    const S = Game.S, moves = f.def.moves, summon = moves.find(m => m.special === 'summon');
    if (summon && this.alive().length < 3 && f.hp < f.maxHp * 0.8 && Math.random() < 0.45) return summon;
    const pool = moves.filter(m => m.w > 0), light = pool.filter(m => !m.heavy), best = light.length ? light.reduce((a, b) => this.expect(f, a) >= this.expect(f, b) ? a : b) : null;
    if (best && S.hp <= this.expect(f, best) * 1.15) return best;                                           // go for the kill with an instant move
    if (f.def.brace && f.hp < f.maxHp * 0.35 && f.braces < 2 && Math.random() < 0.35) return { special: 'brace' };
    const ws = pool.map(m => { let w = m.w; if (m.chill && this.heroChill > 0) w *= 0.15; if (m.heavy && S.hp < this.st.maxHp * 0.35) w *= 1.5; if (f.last === m.name) w *= 0.4; return w; });
    let r = Math.random() * ws.reduce((a, b) => a + b, 0); for (let i = 0; i < pool.length; i++) if ((r -= ws[i]) < 0) return pool[i];
    return pool[0];
  }
  async foeAct(f) {
    if (f.stun > 0) { if (f.charging) { f.charging = null; f.spr.clearTint(); await this.say(`${f.name} is stunned — the charge is broken!`, 900); } else await this.say(`${f.name} is stunned and can't move!`, 800); return; }
    if (f.def.rage && !f.raged && f.hp < f.maxHp * 0.5) { f.raged = true; Sfx.crit(); this.cameras.main.shake(400, 0.012); f.spr.setTint(0xff9a9a); await this.say(f.def.rage, 1300); }
    const S = Game.S; let mv, heavy = false;
    if (f.charging) { mv = f.charging; f.charging = null; heavy = true; f.spr.clearTint(); if (f.raged) f.spr.setTint(0xff9a9a); if (f.chargeFx) { f.chargeFx.destroy(); f.chargeFx = null; } }
    else mv = this.chooseMove(f);
    if (mv.special === 'brace') {
      f.brace = 1; f.braces++; f.last = 'brace'; Sfx.guard && Sfx.guard(); this.tweens.add({ targets: f.spr, scaleX: f.spr.scaleX * 0.96, duration: 200, yoyo: true });
      await this.say(`${f.name} braces itself. Attacks will only do half!`, 1100); return;
    }
    if (mv.special === 'summon') {
      Sfx.summon(); await this.say(`${f.name} cries out: \"${f.def.summonCry || 'Guards! Fresh sugar!'}\"`, 1000);
      const n = this.alive().length === 1 ? 2 : 1;
      for (let i = 0; i < n && this.foes.length < 5; i++) { const slot = this.foes.length; if (slot > 2) { this.spawnSlots[slot] = [620 + (slot - 2) * 130, 330]; } const g = this.addFoe(f.def.summonId || 'gingerbread_guard'); this.foeNames.push(this.add.text(34, 28 + (this.foes.length - 1) * 46, g.name, { fontFamily: FONT_UI, fontSize: '15px', color: '#f1e6cf' }).setDepth(21)); }
      await this.say(f.def.summonMsg || 'Gingerbread guards crawl out of the walls!', 900); return;
    }
    if (mv.heavy && !heavy) {                                   // wind-up turn: no damage, but the player is warned
      f.charging = mv; f.last = mv.name; Sfx.charge && Sfx.charge(); f.spr.setTint(0xffb060);
      f.chargeFx = this.add.text(f.x, f.y - f.h - 6, '!', { fontFamily: FONT_UI, fontSize: '40px', fontStyle: 'bold', color: '#ffd24a', stroke: '#7a2630', strokeThickness: 6 }).setOrigin(0.5, 1).setDepth(35);
      this.tweens.add({ targets: f.chargeFx, scale: 1.3, duration: 260, yoyo: true, repeat: -1 }); this.tweens.add({ targets: f.spr, scaleX: f.spr.scaleX * 1.05, scaleY: f.spr.scaleY * 0.95, duration: 220, yoyo: true, repeat: 2 });
      await this.say(`${f.name} ${mv.charge || 'gathers its strength'}! Guard to brace for it.`, 1500); return;
    }
    f.last = mv.name;
    this.poseFoe(f, 1); await this.wait(220); this.poseFoe(f, 2); this.tweens.add({ targets: f.spr, x: f.x - 50, duration: 130, yoyo: true }); await this.wait(150); this.poseFoe(f, 3, 260);
    const guarded = this.heroGuard > 0, chill = f.chill > 0 ? 0.7 : 1;
    let d = Math.max(1, Math.round(f.def.atk * (f.raged ? 1.3 : 1) * (mv.power || 1) * (heavy ? HEAVY : 1) * chill + this.rand(0, 2) - this.st.def * 0.6));
    if (guarded) d = Math.max(1, Math.round(d * 0.5));
    S.hp = Math.max(0, S.hp - d); heavy ? Sfx.crit() : Sfx.hit(); Sfx.hurt && Sfx.hurt(); Ctl.rumble(heavy ? 0.9 : 0.45, heavy ? 260 : 120); this.slashFx(236, 300, mv.chill ? 0xbfe4ff : 0xff6a6a, -1, heavy ? 1.3 : 0.9); this.hitFlash(this.heroSpr); this.poseHero(4, 380); this.cameras.main.shake(heavy ? 300 : 180, heavy ? 0.012 : 0.006); this.floatText(230, 250, '' + d, guarded ? '#9fd0ff' : '#ff6a6a');
    let txt = `${f.name} ${mv.text}! -${d} HP.${guarded ? ' (guarded)' : ''}`;
    if (mv.chill && Math.random() < mv.chill * (guarded ? 0.5 : 1)) { this.heroChill = 3; Sfx.chill(); txt += ` ${this.heroName} is chilled.`; }
    await this.say(txt, 1000);
  }

  // ------------------------------------------------------------------ outcomes
  async win() {
    this.ended = true; Music.stop(); Sfx.win(); const S = Game.S;
    let xp = 0, coins = 0, drops = [];
    this.foes.forEach(f => { xp += f.def.xp; coins += this.rand(f.def.coins[0], f.def.coins[1]); f.def.drops.forEach(([id, p]) => { if (Math.random() < p) drops.push(id); }); });
    await this.say(this.boss ? `${this.foes[0] ? this.foes[0].name : 'The boss'} is defeated!` : 'Victory!', 1000);
    Game.addCoins(coins); const lv = Game.addXp(xp); await this.say(`Gained ${xp} XP and ${coins} coins.`, 1100);
    for (const id of drops) { const ok = Game.add(id); if (ok) Sfx.pickup(); await this.say(ok ? `Found ${ITEMS[id].name}!` : `Found ${ITEMS[id].name}, but the backpack is full.`, 800); }
    for (const m of lv) { Sfx.levelup(); await this.say(m + ' (HP, MP and stats up)', 1200); }
    S.kills = S.kills || {}; this.foes.forEach(f => { S.kills[f.id] = (S.kills[f.id] || 0) + 1; });
    S.defeated[this.enc.id] = true; if (this.enc.winFlag) Game.setFlag(this.enc.winFlag);
    this.finish('win');
  }
  async lose() {
    this.ended = true; Music.stop(); Sfx.lose(); const S = Game.S;
    await this.say(`${this.heroName} collapses in the snow...`, 1500);
    const st = Game.stats(), loss = Math.floor(S.coins * 0.2); S.hp = st.maxHp; S.mp = st.maxMp; Game.addCoins(-loss); S.map = 'house_main'; Game.setFlag('respawned');
    this.cameras.main.fadeOut(700); this.time.delayedCall(750, () => this.scene.start('World', { map: 'house_main', spawn: 'door' }));
  }
  finish(why) {
    this.ended = true; Music.stop(); this.cameras.main.fadeOut(500);
    this.time.delayedCall(520, () => this.scene.start('World', { map: this.ret.map, resume: true, fromBattle: true }));
  }
}
