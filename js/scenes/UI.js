/* Always-on overlay scene: HUD, objective, toasts, location banner, dialogue box and the script interpreter. */
class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    fitUi(this);
    this.hudOn = false; this.pending = null; this.choiceRes = null; this.typeEv = null; this.toasts = [];
    this.hud = this.add.container(0, 0).setDepth(10).setVisible(false);
    this.hudFrame = this.add.image(8, 8, 'ui_hud_frame').setOrigin(0).setDisplaySize(240, 104);
    this.hpFrame = this.add.image(16, 37, 'ui_health_frame').setOrigin(0).setDisplaySize(208, 20);
    this.mpFrame = this.add.image(16, 60, 'ui_mana_frame').setOrigin(0).setDisplaySize(208, 20);
    this.hudG = this.add.graphics(); this.hudT = this.add.text(22, 15, '', { fontFamily: FONT_UI, fontSize: '13px', fontStyle: 'bold', color: '#f1e6cf', stroke: '#120e1c', strokeThickness: 2 });
    this.hpT = this.add.text(120, 47, '', { fontFamily: FONT_UI, fontSize: '10px', color: '#fff', stroke: '#2a0a0e', strokeThickness: 3 }).setOrigin(0.5);
    this.mpT = this.add.text(120, 70, '', { fontFamily: FONT_UI, fontSize: '10px', color: '#fff', stroke: '#0c1a2a', strokeThickness: 3 }).setOrigin(0.5);
    this.hudC = this.add.text(22, 82, '', { fontFamily: FONT_UI, fontSize: '12px', color: '#f0c850' });
    this.obj = this.add.text(W - 14, 12, '', { fontFamily: FONT_STORY, fontStyle: 'italic', fontSize: '15px', color: '#ffd99a', align: 'right', wordWrap: { width: 420 }, stroke: '#000', strokeThickness: 3 }).setOrigin(1, 0);
    this.hud.add([this.hudFrame, this.hpFrame, this.mpFrame, this.hudG, this.hudT, this.hpT, this.mpT, this.hudC, this.obj]);
    this.banner_ = this.add.text(W / 2, 110, '', { fontFamily: FONT_STORY, fontSize: '40px', fontStyle: 'italic', color: '#f1e6cf', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setAlpha(0).setDepth(20);

    // Dialogue box: frames are cut (tools/build_dialogue_frames.py) to the box proportions, so they are shown at native aspect (never squashed).
    this.box = this.add.container(0, 0).setDepth(30).setVisible(false);
    this.themes = {
      winter: { frame: 'dlg_winter', pf: 'dialogue_portrait_winter_v2', sw: 1100, sh: 290, hole: [150, 124, 962, 224], pf_w: 124, pf_a: 1.025, pf_hole: [0.196, 0.284, 0.766, 0.785], pf_fit: [0.60 * 124, 0.58 * 121], pf_back: 0x241713, back: 0x241713, bow: 28, text: '#f1e6cf', narr: '#cfd8ea', name: '#f4b860', more: '#e8bd70', dw: 930 },
      post:   { frame: 'dlg_postletter', pf: 'dialogue_portrait_postletter_v2', sw: 1215, sh: 347, hole: [135, 124, 1110, 232], pf_w: 132, pf_a: 0.87, pf_hole: [0.287, 0.223, 0.794, 0.655], pf_fit: null, pf_back: 0x1d1519, back: 0x17110f, bow: 0, text: '#d9cbbb', narr: '#bcaeaa', name: '#d49b72', more: '#ba8066', dw: 930 },
    };
    this.theme = 'winter';
    this.boxPanel = this.add.rectangle(0, 0, 10, 10, 0x241713, 1).setOrigin(0).setDepth(0);
    this.boxBg = this.add.image(0, 0, 'dlg_winter').setOrigin(0).setDepth(1);
    this.portPanel = this.add.rectangle(0, 0, 10, 10, 0x17131b, 1).setDepth(2);
    this.port = this.add.image(0, 0, 'portrait_grandma').setDepth(3);
    this.portBg = this.add.image(0, 0, 'dialogue_portrait_winter_v2').setDepth(4);
    this.namePlate = this.add.rectangle(0, 0, 10, 24, 0x1b100c, 0.96).setOrigin(0, 0.5).setStrokeStyle(2, 0x8a5a33).setDepth(5);
    this.nameTag = this.add.text(0, 0, '', { fontFamily: FONT_STORY, fontSize: '17px', fontStyle: 'bold', color: '#f4b860', stroke: '#21130d', strokeThickness: 2 }).setOrigin(0, 0.5).setDepth(6);
    this.msg = this.add.text(0, 0, '', { fontFamily: FONT_STORY, fontSize: '17px', color: '#f1e6cf', wordWrap: { width: 600 }, lineSpacing: 3, stroke: '#171018', strokeThickness: 2 }).setDepth(6);
    this.more = this.add.text(0, 0, '▼', { fontFamily: FONT_UI, fontSize: '13px', color: '#e8bd70', stroke: '#171018', strokeThickness: 2 }).setOrigin(1, 1).setDepth(6);
    this.tweens.add({ targets: this.more, alpha: 0.35, duration: 450, yoyo: true, repeat: -1 });
    this.box.add([this.boxPanel, this.boxBg, this.portPanel, this.port, this.portBg, this.namePlate, this.nameTag, this.msg, this.more]);
    this.layoutBox('winter', false);
    this.choiceBox = this.add.container(0, 0).setDepth(31).setVisible(false);

    const kb = this.input.keyboard;
    ['E', 'SPACE', 'ENTER'].forEach(k => kb.on('keydown-' + k, () => this.onConfirm()));
    ['UP', 'W'].forEach(k => kb.on('keydown-' + k, () => this.moveChoice(-1))); ['DOWN', 'S'].forEach(k => kb.on('keydown-' + k, () => this.moveChoice(1)));
    this.input.on('pointerdown', () => { if (this.pending && !this.choiceRes) this.onConfirm(); });
    this.cache_ = '';
  }

  setHud(v) { this.hudOn = v; if (this.hud) this.hud.setVisible(v); if (v) this.refreshObjective(); if (!v) this.hideBox(); }
  refreshObjective(flash) { if (!Game.S) return; this.obj.setText(Game.objective() ? '◆ ' + Game.objective() : ''); if (flash) { this.obj.setAlpha(0); this.tweens.add({ targets: this.obj, alpha: 1, duration: 600 }); this.toast('New objective'); } }
  reset() { this.pending = null; this.choiceRes = null; if (this.typeEv) this.typeEv.remove(); this.hideBox(); this.choiceBox.setVisible(false); }

  /** Position every dialogue element for a theme. hasPortrait shifts the text right of the portrait. */
  layoutBox(theme, hasPortrait, hasName) {
    const T = this.themes[theme], k = T.dw / T.sw, fw = T.dw, fh = T.sh * k, fx = (W - fw) / 2, fy = H - fh - 3;
    this.boxBg.setTexture(T.frame).setDisplaySize(fw, fh).setPosition(fx, fy);
    const hx0 = fx + T.hole[0] * k, hy0 = fy + T.hole[1] * k, hx1 = fx + T.hole[2] * k, hy1 = fy + T.hole[3] * k;
    this.boxPanel.setPosition(hx0 - 6, hy0 - 4).setSize(hx1 - hx0 + 12, hy1 - hy0 + 8).setFillStyle(T.back, theme === 'winter' ? 1 : 0);
    this.holeRect = { x0: hx0, y0: hy0, x1: hx1, y1: hy1 };
    // portrait: a framed bust that overlaps the top-left corner of the box
    // Each theme's portrait frame has its own aspect ratio and window position (measured from the art), so the frame keeps its
    // proportions and the portrait is centred on the frame's real window; both themes put that window in the same screen spot.
    const wh = this.themes.winter, wCx = fx + 72 + wh.pf_w * ((wh.pf_hole[0] + wh.pf_hole[2]) / 2 - 0.5), wCy = fy + 28 + (wh.pf_w / wh.pf_a) * ((wh.pf_hole[1] + wh.pf_hole[3]) / 2 - 0.5);
    const pw = T.pf_w, ph = pw / T.pf_a, hcx = (T.pf_hole[0] + T.pf_hole[2]) / 2, hcy = (T.pf_hole[1] + T.pf_hole[3]) / 2, hw = (T.pf_hole[2] - T.pf_hole[0]) * pw, hh = (T.pf_hole[3] - T.pf_hole[1]) * ph;
    const pcx = wCx - pw * (hcx - 0.5), pcy = wCy - ph * (hcy - 0.5);
    this.portBg.setTexture(T.pf).setDisplaySize(pw, ph).setPosition(pcx, pcy);
    this.portPanel.setPosition(wCx, wCy).setSize(hw * 1.02, hh * 1.02).setFillStyle(T.pf_back, 1);
    this.portCenter = { x: wCx, y: wCy, w: T.pf_fit ? T.pf_fit[0] : hw * 1.05, h: T.pf_fit ? T.pf_fit[1] : hh * 1.22 };
    const pwFull = 124;
    const tx = hasPortrait ? fx + 72 + pwFull / 2 + 4 : hx0 + 14, tw = hx1 - tx - 14;
    const ny = fy + 9 * k + 3;                       // name plate straddles the top rail
    this.namePlate.setPosition(tx - 4, ny);
    this.nameTag.setPosition(tx + 6, ny);
    // Clear text zone: below the bow's hanging ribbons (T.bow, in frame-art px) and above the bottom snow; fitMsg centres the text inside it.
    // Narration (no speaker, no portrait) is centred in the whole window; spoken lines are left-aligned beside the portrait.
    const bow = (T.bow || 0) * k, top = hy0 + Math.max(7, bow + 3), bot = hy1 - 8;
    this.textBox = { x: tx, y: top, w: tw, h: bot - top, narr: !hasPortrait && !hasName };
    this.msg.setPosition(tx, top); this.more.setPosition(hx1 - 16, hy1 - 9);
    this.nameTag.setColor(T.name); this.more.setColor(T.more);
  }
  /** Fit + centre a line in the clear text zone and return it pre-wrapped (so words never jump lines while it types out). */
  fitMsg(full, narr) {
    const B = this.textBox, T = this.themes[this.theme];
    this.msg.setWordWrapWidth(B.w).setFontStyle(narr ? 'italic' : '').setColor(narr ? T.narr : T.text);
    this.msg.setAlign(B.narr ? 'center' : 'left').setFixedSize(B.narr ? B.w : 0, 0);
    let fs = (window.Ctl && Ctl.touchOn) ? 20 : 17; this.msg.setFontSize(fs + 'px').setText(full);   // a little bigger on phones
    while (this.msg.height > B.h && fs > 12) { fs--; this.msg.setFontSize(fs + 'px'); }
    const wrapped = this.msg.getWrappedText(full).join('\n'); this.msg.setText(wrapped);
    this.msg.setPosition(B.x, B.y + Math.max(0, (B.h - this.msg.height) / 2));
    this.msg.setText('');
    return wrapped;
  }
  applyPostmailTheme() {
    if (!Game.S) return;
    const dark = Game.flag('letter_posted');
    if (this.postmailTheme === dark) return;
    this.postmailTheme = dark;
    if (document.body) document.body.classList.toggle('postmail-dark', dark);
    const pick = (obj, normal, after) => { const key = dark ? after : normal; if (obj && obj.setTexture && this.textures.exists(key)) obj.setTexture(key); else console.error('[Krampus UI] Missing dialogue/HUD texture:', key); };
    this.theme = dark ? 'post' : 'winter'; this.layoutBox(this.theme, this.boxHasPort, this.boxHasName);
    pick(this.hudFrame, 'ui_hud_frame', 'ui_postmail_hud_frame');
    pick(this.hpFrame, 'ui_health_frame', 'ui_postmail_health_frame');
    pick(this.mpFrame, 'ui_mana_frame', 'ui_postmail_mana_frame');
    if (this.hudT) this.hudT.setColor(dark ? '#d7c6b0' : '#f1e6cf');
    if (this.hudC) this.hudC.setColor(dark ? '#bd8b63' : '#f0c850');
    if (this.obj) this.obj.setColor(dark ? '#d6bda0' : '#ffd99a');
  }

  update() {
    if (!Game.S) return;
    this.applyPostmailTheme();
    if (!this.hudOn) return;
    const S = Game.S, st = Game.stats(), dark = Game.flag('letter_posted'), key = [S.hp, S.mp, st.maxHp, st.maxMp, S.coins, S.level, dark].join();
    if (key === this.cache_) return; this.cache_ = key;
    const g = this.hudG; g.clear();
    g.fillStyle(dark ? 0x8b3438 : 0xc83c45, 1).fillRect(21, 42, 198 * Math.max(0, S.hp) / st.maxHp, 10);
    g.fillStyle(dark ? 0x536779 : 0x668fb7, 1).fillRect(21, 65, 198 * Math.max(0, S.mp) / st.maxMp, 10);
    this.hudT.setText(`${Game.hero().name}  ·  Lv ${S.level}`); this.hpT.setText(`HP ${S.hp} / ${st.maxHp}`); this.mpT.setText(`MP ${S.mp} / ${st.maxMp}`);
    this.hudC.setText(`◆ ${S.coins} coins`);
  }

  banner(t) { this.banner_.setText(t).setAlpha(0); this.tweens.killTweensOf(this.banner_); this.tweens.add({ targets: this.banner_, alpha: 1, duration: 700, yoyo: true, hold: 1400 }); }
  toast(t) {
    const x = this.add.text(W / 2, H - 190, t, { fontFamily: FONT_UI, fontSize: '16px', color: '#fff1d6', backgroundColor: '#120e1ccc', padding: { x: 12, y: 6 } }).setOrigin(0.5).setDepth(40);
    this.toasts.forEach(o => o.y -= 30); this.toasts.push(x);
    this.tweens.add({ targets: x, alpha: 0, delay: 2200, duration: 600, onComplete: () => { x.destroy(); this.toasts = this.toasts.filter(o => o !== x); } });
  }

  caption(text, ms = 2200) {
    return new Promise(res => {
      const y = Math.round(H * 0.64), post = Game.flag('letter_posted'), T = this.themes[post ? 'post' : 'winter'], frameW = 820, frameH = T.sh * frameW / T.sw;
      const dim = this.add.rectangle(0, 0, W, H, 0x05050a, 0.20).setOrigin(0).setDepth(50);
      const k = frameW / T.sw, panel = this.add.rectangle(W / 2, y - frameH / 2 + (T.hole[1] + T.hole[3]) / 2 * k + frameH / 2 - frameH / 2, (T.hole[2] - T.hole[0]) * k + 12, (T.hole[3] - T.hole[1]) * k + 8, T.back, 1).setDepth(51);
      const frame = this.add.image(W / 2, y, T.frame).setDisplaySize(frameW, frameH).setDepth(52);
      const hTop = y - frameH / 2 + T.hole[1] * k, hBot = y - frameH / 2 + T.hole[3] * k, cyc = (hTop + Math.max(7, (T.bow || 0) * k + 3) + hBot - 8) / 2;
      const t = this.add.text(W / 2, cyc, Game.fmt(text), {
        fontFamily: FONT_STORY, fontStyle: 'italic', fontSize: '19px', color: post ? '#d4c0ad' : '#f1e6cf',
        align: 'center', wordWrap: { width: (T.hole[2] - T.hole[0]) * k - 60 }, lineSpacing: 4,
        stroke: '#171018', strokeThickness: 3
      }).setOrigin(0.5).setDepth(53);
      const nodes = [dim, panel, frame, t];
      this.tweens.add({ targets: nodes, alpha: 1, duration: 220 });
      this.time.delayedCall(ms, () => {
        this.tweens.add({ targets: nodes, alpha: 0, duration: 260, onComplete: () => { nodes.forEach(n => n.destroy()); res(); } });
      });
    });
  }

  /** "You can't move" — eyelids: open 0 (shut) .. 1 (fully open). */
  eyelid(open, ms = 600) {
    if (!this.lidT) { this.lidT = this.add.rectangle(0, 0, W, 0, 0x000000, 1).setOrigin(0, 0).setDepth(25); this.lidB = this.add.rectangle(0, H, W, 0, 0x000000, 1).setOrigin(0, 1).setDepth(25); this.lidV = { h: 0 }; }
    return new Promise(res => this.tweens.add({ targets: this.lidV, h: (H / 2) * (1 - open), duration: ms, onUpdate: () => { this.lidT.height = this.lidV.h; this.lidB.height = this.lidV.h; }, onComplete: () => res() }));
  }
  /** A painted illustration inserted over the game (letterboxed, slow push-in, typed caption). Resolves after the text + a key press (or ms). */
  illustration(a) {
    return new Promise(res => {
      const D = 60, barH = 56, vh = H - barH * 2, nodes = [];
      const bg = this.add.rectangle(0, 0, W, H, 0x000000, 1).setOrigin(0).setDepth(D).setAlpha(0); nodes.push(bg);
      const mg = this.make.graphics({ add: false }); mg.fillStyle(0xffffff).fillRect(0, barH, W, vh); const mask = mg.createGeometryMask();
      const img = this.add.image(W / 2, H / 2, a.img).setDepth(D + 1).setAlpha(0).setMask(mask); nodes.push(img);
      const place = t => { const z = Math.min(1.4, Phaser.Math.Linear(a.zoom[0], a.zoom[1], t)), s = (W / img.width) * z, dw = img.width * s, dh = img.height * s, f = a.focus || [0.5, 0.5];
        img.setScale(s).setPosition(dw >= W ? Phaser.Math.Clamp(W / 2 - (f[0] - 0.5) * dw, W - dw / 2, dw / 2) : W / 2, dh >= vh ? Phaser.Math.Clamp(H / 2 - (f[1] - 0.5) * dh, H - barH - dh / 2, barH + dh / 2) : H / 2); };
      place(0); const prog = { t: 0 };
      this.tweens.add({ targets: bg, alpha: 1, duration: 450 }); this.tweens.add({ targets: img, alpha: 1, duration: 650 });
      this.tweens.add({ targets: prog, t: 1, duration: (a.ms || 6000) + 1200, ease: 'Sine.easeInOut', onUpdate: () => place(prog.t) });
      const shade = this.add.rectangle(0, H - barH - 100, W, 100, 0x000000, 0.5).setOrigin(0).setDepth(D + 2).setMask(mask); nodes.push(shade);
      const txt = this.add.text(W / 2, H - barH - 50, '', { fontFamily: FONT_STORY, fontSize: '20px', color: '#f1e6cf', align: 'center', wordWrap: { width: W - 140 }, lineSpacing: 5, stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(D + 3); nodes.push(txt);
      const full = Game.fmt(a.text); let ci = 0, done = false, closing = false;
      const close = () => { if (closing) return; closing = true; this.tweens.add({ targets: nodes, alpha: 0, duration: 500, onComplete: () => { nodes.forEach(n => n.destroy()); res(); } }); };
      const tm = this.time.addEvent({ delay: 34, loop: true, callback: () => { ci++; txt.setText(full.slice(0, ci)); if (ci >= full.length) { tm.remove(); done = true; this.time.delayedCall(Math.max(900, (a.ms || 6000) - full.length * 34), close); } } });
      const skip = () => { if (!done) { ci = full.length; txt.setText(full); tm.remove(); done = true; this.time.delayedCall(700, close); } else close(); };
      this.input.keyboard.once('keydown-SPACE', skip); this.input.keyboard.once('keydown-ENTER', skip);
    });
  }

  // ------------------------------------------------------------ dialogue
  portraitKey(p) {
    if (!p) return null; let k;
    if (p === 'hero') k = 'portrait_' + Game.hero().sprite; else if (p === 'sib') k = 'portrait_' + Game.sib().sprite; else k = 'portrait_' + p;
    return this.textures.exists(k) ? k : null;
  }
  hideBox() { if (this.box) this.box.setVisible(false); document.body.classList.remove('dlg-open', 'dlg-choice'); }
  say(st) {
    return new Promise(res => {
      const text = Game.fmt(st.text), who = Game.fmt(st.who || ''), pk = this.portraitKey(st.p);
      this.box.setVisible(true); this.choiceBox.setVisible(false);
      if (!document.body.classList.contains('dlg-open')) { document.body.classList.add('dlg-open'); if (window.Ctl) Ctl.releaseTouch(); } document.body.classList.remove('dlg-choice');   // phone: the pad would cover the box
      this.boxHasPort = !!pk; this.boxHasName = !!who; this.layoutBox(this.theme, !!pk, !!who);
      this.nameTag.setText(who).setVisible(!!who); this.namePlate.setVisible(!!who);
      if (who) this.namePlate.setSize(this.nameTag.width + 20, 24);
      this.port.setVisible(!!pk); this.portBg.setVisible(!!pk); this.portPanel.setVisible(!!pk);
      if (pk) { this.port.setTexture(pk); const c = this.portCenter, s = Math.min(c.w / this.port.width, c.h / this.port.height); this.port.setScale(s).setPosition(c.x, c.y); }
      this.full = this.fitMsg(text, !who);
      this.full0 = text; this.ci = 0; this.msg.setText(''); this.more.setVisible(false);
      if (this.typeEv) this.typeEv.remove();
      this.typeEv = this.time.addEvent({ delay: 22, loop: true, callback: () => { this.ci += { slow: 1, normal: 2, fast: 4, instant: 9999 }[Settings.textSpeed] || 2; this.msg.setText(this.full.slice(0, this.ci)); if (this.ci % 6 < 2 && who) Sfx.text(); if (this.ci >= this.full.length) this.doneType(); } });
      this.pending = { res };
    });
  }
  doneType() { if (this.typeEv) this.typeEv.remove(); this.typeEv = null; this.msg.setText(this.full); this.more.setVisible(true); this.typed = true; }
  onConfirm() {
    if (this.choiceRes) { this.pickChoice(); return; }
    if (!this.pending) return;
    if (this.typeEv) { this.doneType(); return; }
    const r = this.pending.res; this.pending = null; this.typed = false; r();
  }
  choose(opts) {
    return new Promise(res => {
      this.choiceBox.removeAll(true); this.copts = opts; this.csel = 0;
      const rh = (window.Ctl && Ctl.touchOn) ? 46 : 34;                                   // bigger tap targets on phones
      const h = opts.length * rh + 16, y0 = H - 168 - h - 6, x0 = W - 30 - 340;
      const bg = this.add.rectangle(x0, y0, 340, h, 0x100b17, 0.98).setOrigin(0).setStrokeStyle(5, 0x9b3341); this.choiceBox.add(bg);
      this.clabels = opts.map((t, i) => {
        const l = this.add.text(x0 + 16, y0 + 10 + i * rh, '', { fontFamily: FONT_UI, fontSize: '18px', color: '#f1e6cf', padding: { x: 0, y: (rh - 24) / 2 - 4 } }).setInteractive({ useHandCursor: true });
        l.on('pointerover', () => { this.csel = i; this.drawChoice(); }); l.on('pointerdown', () => { this.csel = i; this.pickChoice(); });
        this.choiceBox.add(l); return l;
      });
      this.drawChoice(); this.choiceBox.setVisible(true); this.more.setVisible(false); this.choiceRes = res; document.body.classList.add('dlg-choice');
    });
  }
  drawChoice() { this.clabels.forEach((l, i) => { l.setText((i === this.csel ? '▶ ' : '   ') + this.copts[i]); l.setColor(i === this.csel ? '#ffd99a' : '#f1e6cf'); }); }
  moveChoice(d) { if (!this.choiceRes) return; this.csel = (this.csel + d + this.copts.length) % this.copts.length; Sfx.blip(); this.drawChoice(); }
  pickChoice() { const r = this.choiceRes; this.choiceRes = null; this.choiceBox.setVisible(false); document.body.classList.remove('dlg-choice'); Sfx.select(); r(this.csel); }

  // ------------------------------------------------------------ script interpreter
  async run(steps, world) { await this.runSteps(steps, world); if (!world || !world.aborted) this.hideBox(); }
  async runSteps(steps, world) {
    for (const st of steps) { if (world && world.aborted) return; await this.step(st, world); }
  }
  delay(ms) { return new Promise(r => this.time.delayedCall(ms, r)); }
  async step(st, world) {
    if (st.text !== undefined) { await this.say(st); return; }
    if (st.set) Game.setFlag(st.set);
    if (st.unset) Game.setFlag(st.unset, false);
    if (st.give) {
      const n = st.n || 1, it = ITEMS[st.give];
      if (Game.add(st.give, n)) { this.toast(`Got ${it.name}${n > 1 ? ' ×' + n : ''}`); Sfx.pickup(); } else this.toast(`Backpack full! Left ${it.name} behind.`);
    }
    if (st.take) Game.remove(st.take);
    if (st.coins) { Game.addCoins(st.coins); if (st.coins > 0) { this.toast(`+${st.coins} coins`); Sfx.coin(); } }
    if (st.quest) { if (Game.S.quest !== st.quest) Sfx.quest(); Game.S.quest = st.quest; this.refreshObjective(true); }
    if (st.note) { if (Game.addNote(st.note)) this.toast('Journal updated: ' + Game.fmt(JOURNAL[st.note][0])); }
    if (st.if !== undefined) await this.runSteps(Game.flag(st.if) ? (st.then || []) : (st.else || []), world);
    if (st.ifItem !== undefined) await this.runSteps(Game.has(st.ifItem) ? (st.then || []) : (st.else || []), world);
    if (st.run) await this.runSteps(st.run(Game), world);
    if (st.choice) { const i = await this.choose(st.choice.map(c => c.t)); await this.runSteps(st.choice[i].do || [], world); }
    if (st.sfx && Sfx[st.sfx]) Sfx[st.sfx]();
    if (st.toast) this.toast(st.toast);
    if (st.shake && world && world.cameras) world.cameras.main.shake(st.shake, 0.012);
    if (st.wait) { this.hideBox(); await this.delay(st.wait); }
    if (st.fade && world) { this.hideBox(); await world.fade(st.fade); }
    if (st.ev && world) { this.hideBox(); await world.ev[st.ev](st.args); }
    if (st.illustration) { this.hideBox(); await this.illustration(st.illustration); }
  }
}
