class CreditsScene extends Phaser.Scene {
  constructor() { super('Credits'); }
  init(d) { this.fromTitle = d && d.fromTitle; }
  create() {
    fitUi(this); Ctl.touchUi(false);
    const ui = this.scene.get('UI'); if (ui && ui.setHud) ui.setHud(false);
    this.cameras.main.setBackgroundColor('#06050b'); this.cameras.main.fadeIn(800); Music.play('ending');
    const lines = this.fromTitle ? [] : ['— THE END —', 'The Naughty List is a little shorter.', '', ''];
    const C = CREDITS, blk = (head, body) => { const b = [].concat(body).filter(Boolean); if (b.length) lines.push(head, ...b, ''); };
    lines.push(C.title, C.version, '');
    blk('Design & direction', [C.author]); blk('Community contributors', C.contributors);
    blk('Engine', C.engine); blk('Art', C.art); blk('Music & sound effects', C.audio); blk('Open source', [C.license, ...C.openSource]);
    blk('Still to come', C.stillToCome); blk('Special thanks', C.thanks);
    lines.push(C.closing, '', 'Press any key');
    const t = this.add.text(W / 2, H + 20, lines.join('\n'), { fontFamily: FONT_STORY, fontSize: '22px', color: '#e8dcc8', align: 'center', lineSpacing: 10 }).setOrigin(0.5, 0);
    this.tw = this.tweens.add({ targets: t, y: 70 - t.height + 460 > 60 ? 60 : 60 - (t.height - 440), duration: 26000, ease: 'Linear' });
    this.add.particles(0, 0, 'flake', { x: { min: 0, max: W }, y: -8, lifespan: 7000, speedY: { min: 20, max: 50 }, scale: { min: 0.4, max: 1 }, alpha: { min: 0.2, max: 0.5 }, frequency: 100 });
    const go = () => { if (this.left) return; this.left = true; this.scene.start('Title'); };
    this.time.delayedCall(1200, () => { this.input.keyboard.on('keydown', go); this.input.on('pointerdown', go); });
  }
}
