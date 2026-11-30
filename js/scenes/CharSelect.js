class CharSelectScene extends Phaser.Scene {
  constructor() { super('CharSelect'); }
  create() {
    fitUi(this); Ctl.touchUi(false);
    this.cameras.main.setBackgroundColor('#0b0a14'); this.cameras.main.fadeIn(600);
    this.add.particles(0, 0, 'flake', { x: { min: 0, max: W }, y: -8, lifespan: 6000, speedY: { min: 20, max: 50 }, speedX: { min: -12, max: 4 }, scale: { min: 0.4, max: 1 }, alpha: { min: 0.2, max: 0.6 }, frequency: 120 });
    this.add.text(W / 2, 40, 'Who walks into Wintervale?', { fontFamily: FONT_STORY, fontSize: '34px', fontStyle: 'italic', color: '#f1d8a8' }).setOrigin(0.5);
    this.keys = ['sister', 'brother']; this.sel = 0; this.cards = [];
    this.keys.forEach((k, i) => {
      const h = HEROES[k], x = 250 + i * 460, c = this.add.container(x, 280);
      const frame = this.add.rectangle(0, 0, 400, 380, 0x171326).setStrokeStyle(3, 0x3a2a44);
      const sp = this.add.sprite(0, -70, h.sprite, 0).setScale(6); sp.play(`${h.sprite}_walk_down`);
      const nm = this.add.text(0, 62, h.name, { fontFamily: FONT_STORY, fontSize: '32px', color: '#ffffff' }).setOrigin(0.5);
      const tt = this.add.text(0, 96, h.title, { fontFamily: FONT_STORY, fontStyle: 'italic', fontSize: '18px', color: '#c8323c' }).setOrigin(0.5);
      const bio = this.add.text(0, 150, h.bio, { fontFamily: FONT_UI, fontSize: '15px', color: '#cdbfa8', align: 'center', wordWrap: { width: 340 } }).setOrigin(0.5);
      const st = this.add.text(0, 170 + 14, `HP ${h.base.hp}  MP ${h.base.mp}  ATK ${h.base.atk}  SPD ${h.base.spd}`, { fontFamily: FONT_UI, fontSize: '13px', color: '#8fd2a0' }).setOrigin(0.5, 0);
      c.add([frame, sp, nm, tt, bio, st]); c.setSize(400, 380).setInteractive({ useHandCursor: true });
      c.on('pointerover', () => { this.sel = i; this.refresh(); }); c.on('pointerdown', () => { this.sel = i; this.confirm(); });
      this.cards.push({ c, frame });
    });
    this.add.text(W / 2, H - 22, '← →  choose      Enter  confirm', { fontFamily: FONT_UI, fontSize: '14px', color: '#8a7d6e' }).setOrigin(0.5);
    const kb = this.input.keyboard;
    ['LEFT', 'A'].forEach(k => kb.on('keydown-' + k, () => { this.sel = 0; this.refresh(); Sfx.blip(); }));
    ['RIGHT', 'D'].forEach(k => kb.on('keydown-' + k, () => { this.sel = 1; this.refresh(); Sfx.blip(); }));
    ['ENTER', 'SPACE'].forEach(k => kb.on('keydown-' + k, () => this.confirm()));
    this.refresh(); Music.play('title');
  }
  refresh() { this.cards.forEach((o, i) => { o.frame.setStrokeStyle(3, i === this.sel ? 0xc8323c : 0x3a2a44); o.c.setScale(i === this.sel ? 1.03 : 0.97); o.c.setAlpha(i === this.sel ? 1 : 0.7); }); }
  confirm() {
    if (this.done) return; this.done = true; Sfx.select(); const k = this.keys[this.sel]; Game.newGame(k);
    this.cameras.main.fadeOut(600); this.time.delayedCall(620, () => this.scene.start('World', { map: 'village', resume: true }));
  }
}
