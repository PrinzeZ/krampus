/* Illustrated cutscenes: the concept-sheet paintings, letterboxed, with slow focus-zoom pans, grain and typed text.
 * Panel spec: { img, focus:[x,y] (0-1), zoom:[from,to], text, sfx, shake, flash, dur, black:true (no image) } */
class CutsceneScene extends Phaser.Scene {
  constructor() { super('Cutscene'); }
  init(d) { this.def = CUTSCENES[d.id]; this.idx = -1; this.typing = false; this.ready = false; this.leaving = false; }
  create() {
    fitUi(this); Ctl.touchUi(false);
    ['cine_'].forEach(pre => this.textures.getTextureKeys().filter(k => k.startsWith(pre)).forEach(k => this.textures.get(k).setFilter(Phaser.Textures.FilterMode.LINEAR)));   // painted art: smooth when scaled to 1080p/4K (pixelArt mode would make it blocky)
    const ui = this.scene.get('UI'); if (ui && ui.setHud) ui.setHud(false);
    this.cameras.main.setBackgroundColor('#000'); this.img = null;
    this.barH = 56; this.vh = H - this.barH * 2;                                         // letterbox viewport 960x428
    const mg = this.make.graphics({ add: false }); mg.fillStyle(0xffffff).fillRect(0, this.barH, W, this.vh); this.mask = mg.createGeometryMask();
    this.grad = this.add.rectangle(0, H - this.barH - 110, W, 110, 0x000000, 0.0).setOrigin(0).setDepth(9);
    this.add.rectangle(0, H - this.barH - 90, W, 90, 0x000000, 0.45).setOrigin(0).setDepth(9).setMask(this.mask);
    this.txt = this.add.text(W / 2, H - this.barH - 46, '', { fontFamily: FONT_STORY, fontSize: '20px', color: '#f1e6cf', align: 'center', wordWrap: { width: W - 140 }, lineSpacing: 5, stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(11);
    this.more = this.add.text(W - 30, H - 20, '▼', { fontFamily: FONT_UI, fontSize: '14px', color: '#c8323c' }).setOrigin(0.5).setDepth(11).setVisible(false);
    this.tweens.add({ targets: this.more, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
    const sk = this.add.text(W - 16, 10, Ctl.touchOn ? 'Skip ▶▶' : 'Esc: skip', { fontFamily: FONT_UI, fontSize: '14px', color: '#8a7d72', padding: { x: 10, y: 8 } }).setOrigin(1, 0).setDepth(30).setInteractive({ useHandCursor: true }); sk.on('pointerdown', () => this.finish());
    this.add.particles(0, 0, 'flake', { x: { min: 0, max: W }, y: this.barH, lifespan: 5000, speedY: { min: 20, max: 44 }, speedX: { min: -20, max: -4 }, scale: { min: 1, max: 2 }, alpha: { min: 0.2, max: 0.6 }, frequency: 90 }).setDepth(8).setMask(this.mask);
    const adv = () => this.advance(); this.input.keyboard.on('keydown-SPACE', adv); this.input.keyboard.on('keydown-ENTER', adv); this.input.keyboard.on('keydown-E', adv); this.input.on('pointerdown', adv);
    this.input.keyboard.on('keydown-ESC', () => this.finish());
    Music.play(this.def.music || 'night'); this.next();
  }
  place(img, p, t) {                                      // t: 0..1 progress of the move
    const base = W / img.width, z = Math.min(1.4, Phaser.Math.Linear(p.zoom[0], p.zoom[1], t)), s = base * z, f = p.focus || [0.5, 0.5];
    const dw = img.width * s, dh = img.height * s;
    // keep the focus point centred but never reveal outside the painting
    const cx = Phaser.Math.Clamp(W / 2 - (f[0] - 0.5) * dw, W - dw / 2, dw / 2), cy = Phaser.Math.Clamp(H / 2 - (f[1] - 0.5) * dh, H - this.barH - dh / 2, this.barH + dh / 2);
    img.setScale(s).setPosition(dw >= W ? cx : W / 2, dh >= this.vh ? cy : H / 2);
  }
  next() {
    this.idx++; if (this.idx >= this.def.panels.length) { this.finish(); return; }
    const p = this.def.panels[this.idx], old = this.img; p.zoom = p.zoom || [1, 1.12];
    if (!p.black) {
      const img = this.add.image(W / 2, H / 2, p.img).setAlpha(0).setDepth(1).setMask(this.mask); this.place(img, p, 0);
      const prog = { t: 0 }; this.tweens.add({ targets: prog, t: 1, duration: p.dur || 12000, ease: 'Sine.easeInOut', onUpdate: () => this.place(img, p, prog.t) });
      this.tweens.add({ targets: img, alpha: 1, duration: 800 }); this.img = img;
    } else this.img = null;
    if (old) this.tweens.add({ targets: old, alpha: 0, duration: 800, onComplete: () => old.destroy() });
    if (p.sfx && Sfx[p.sfx]) Sfx[p.sfx]();
    if (p.flash) { const f = this.add.rectangle(0, 0, W, H, 0xffffff, 0.85).setOrigin(0).setDepth(20); this.tweens.add({ targets: f, alpha: 0, duration: 600, onComplete: () => f.destroy() }); }
    if (p.shake) this.cameras.main.shake(p.shake, 0.01);
    this.full = Game.fmt(p.text); this.txt.setText(''); this.more.setVisible(false); this.typing = true; this.ready = false; this.ci = 0;
    if (this.tm) this.tm.remove();
    this.tm = this.time.addEvent({ delay: 36, loop: true, callback: () => { this.ci++; this.txt.setText(this.full.slice(0, this.ci)); if (this.ci >= this.full.length) this.doneTyping(); } });
  }
  doneTyping() { if (this.tm) this.tm.remove(); this.typing = false; this.more.setVisible(true); this.time.delayedCall(300, () => this.ready = true); }
  advance() { if (this.leaving) return; if (this.typing) { this.ci = this.full.length; this.txt.setText(this.full); this.doneTyping(); } else if (this.ready) this.next(); }
  finish() {
    if (this.leaving) return; this.leaving = true; if (this.tm) this.tm.remove(); this.cameras.main.fadeOut(800, 0, 0, 0);
    this.time.delayedCall(820, () => this.scene.start(this.def.next.scene, this.def.next.data));
  }
}
