const DIRS = ['down', 'left', 'right', 'up'];
const MONSTER_WORLD = ['gingerbread', 'corrupted_elf', 'nutcracker', 'snowman'];

class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }
  preload() {
    fitUi(this);
    this.add.rectangle(W / 2, H / 2 + 20, 400, 10, 0x2a1c24);
    const bar = this.add.rectangle(W / 2 - 200, H / 2 + 20, 0, 10, 0xb0343f).setOrigin(0, 0.5);
    this.add.text(W / 2, H / 2 - 20, 'KRAMPUS', { fontFamily: FONT_STORY, fontSize: '40px', color: '#c8323c', fontStyle: 'bold' }).setOrigin(0.5);
    this.load.on('progress', v => bar.width = 400 * v);
    const L = this.load;
    L.image('tileset', 'assets/tiles/tileset.png'); L.image('light', 'assets/tiles/light.png'); L.image('title_village_pixel', 'assets/cinematics/title_village_pixel.png');
    ['ui_hud_frame','ui_health_frame','ui_mana_frame','ui_portrait_frame','ui_icon_frame','ui_panel_frame','ui_button','ui_tab_active','ui_tab_idle','ui_slider_track','ui_slider_knob','ui_divider'].forEach(k => L.image(k, `assets/ui/${k}.png`));
    ['ui_christmas_dialogue_frame','ui_christmas_portrait_frame','ui_christmas_button_wood','ui_christmas_button_red','ui_christmas_hp_frame','ui_christmas_mp_frame','ui_christmas_icons'].forEach(k => L.image(k, `assets/ui/${k}.png`));
    ['ui_postmail_button', 'ui_postmail_button_red', 'ui_postmail_button_wood', 'ui_postmail_dialogue_frame', 'ui_postmail_divider', 'ui_postmail_health_frame', 'ui_postmail_hp_frame', 'ui_postmail_hud_frame', 'ui_postmail_icon_frame', 'ui_postmail_mana_frame', 'ui_postmail_mp_frame', 'ui_postmail_panel', 'ui_postmail_panel_frame', 'ui_postmail_portrait_frame', 'ui_postmail_slider_knob', 'ui_postmail_slider_track', 'ui_postmail_slot', 'ui_postmail_tab_active', 'ui_postmail_tab_idle'].forEach(k => L.image(k, `assets/ui/${k}.png`));
    // Dedicated, unambiguous dialogue aliases: keep the in-game frame independent of menu/UI key lists.
    L.image('dlg_winter', 'assets/ui/dlg_winter.png'); L.image('dlg_postletter', 'assets/ui/dlg_postletter.png');
    L.image('dialogue_frame_winter_v2', 'assets/ui/ui_christmas_dialogue_frame.png');
    L.image('dialogue_portrait_winter_v2', 'assets/ui/ui_christmas_portrait_frame.png');
    L.image('dialogue_frame_postletter_v2', 'assets/ui/ui_postmail_dialogue_frame.png');
    L.image('dialogue_portrait_postletter_v2', 'assets/ui/ui_postmail_portrait_frame.png');
    L.on('loaderror', file => console.error('[Krampus asset load failed]', file && file.key, file && file.src));
    ['forest', 'bakery', 'church', 'village'].forEach(k => L.image('battle_bg_' + k, `assets/battle/bg_${k}.png`));
    ASSETS.actors.forEach(k => L.spritesheet(k, `assets/actors/${k}.png`, { frameWidth: 32, frameHeight: 44 }));
    ASSETS.hats.forEach(h => L.image('hat_' + h, `assets/actors/hat_${h}.png`));
    ASSETS.backs.forEach(k => L.image('back_' + k, `assets/actors/${k}_back.png`));
    Object.entries(ASSETS.monsters).forEach(([k, d]) => { if (d.n > 1) L.spritesheet(k, `assets/monsters/${k}.png`, { frameWidth: d.fw, frameHeight: d.fh }); else L.image(k, `assets/monsters/${k}.png`); });
    Object.keys(ASSETS.props).forEach(k => L.image('p_' + k, `assets/props/${k}.png`));
    ASSETS.portraits.forEach(k => L.image('portrait_' + k, `assets/ui/portrait_${k}.png`));
    [...new Set(Object.values(ITEMS).filter(i => i.type === 'weapon').map(i => i.icon))].forEach(k => L.image('wp_' + k, `assets/items/${k}.png`));
    Object.entries(ATK_FRAMES).forEach(([k, d]) => L.spritesheet('atk_' + k, `assets/battle/${k}_atk.png`, { frameWidth: d.fw, frameHeight: d.fh }));
    ASSETS.cinematics.forEach(k => L.image(k, `assets/cinematics/${k}.${k.startsWith('cine_') ? 'jpg' : 'png'}`));   // painted cinematics are JPEG, title art is PNG
  }
  create() {
    // Keep all character sheets pixel-crisp at every scale; no bilinear smoothing.
    ASSETS.actors.forEach(k => this.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST));
    ASSETS.hats.forEach(h => this.textures.get('hat_' + h).setFilter(Phaser.Textures.FilterMode.NEAREST));
    ASSETS.cinematics.forEach(k => this.textures.get(k).setFilter(Phaser.Textures.FilterMode.LINEAR));
    this.textures.get('title_village_pixel').setFilter(Phaser.Textures.FilterMode.NEAREST);
    ASSETS.portraits.forEach(k => this.textures.get('portrait_' + k).setFilter(Phaser.Textures.FilterMode.NEAREST));
    ['ui_hud_frame','ui_health_frame','ui_mana_frame','ui_portrait_frame','ui_icon_frame','ui_panel_frame','ui_button','ui_tab_active','ui_tab_idle','ui_slider_track','ui_slider_knob','ui_divider','ui_christmas_dialogue_frame','ui_christmas_portrait_frame','ui_christmas_button_wood','ui_christmas_button_red','ui_christmas_hp_frame','ui_christmas_mp_frame','ui_christmas_icons','ui_postmail_mp_frame','ui_postmail_dialogue_frame','ui_postmail_slot','ui_postmail_hp_frame','ui_postmail_button_red','ui_postmail_portrait_frame','ui_postmail_panel','ui_postmail_button_wood'].forEach(k => this.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST));
    ['dlg_winter','dlg_postletter','dialogue_frame_winter_v2','dialogue_portrait_winter_v2','dialogue_frame_postletter_v2','dialogue_portrait_postletter_v2'].forEach(k => { if (this.textures.exists(k)) this.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST); });
    const g = this.make.graphics({ x: 0, y: 0, add: false }); g.fillStyle(0xffffff, 1); g.fillRect(0, 0, 2, 2); g.generateTexture('flake', 2, 2); g.destroy();
    ASSETS.actors.forEach(k => DIRS.forEach((d, r) => this.anims.create({ key: `${k}_walk_${d}`, frames: [1, 2, 3, 2].map(c => ({ key: k, frame: r * 4 + c })), frameRate: 7, repeat: -1 })));
    Object.entries(ASSETS.monsters).forEach(([k, d]) => { if (d.n > 1) this.anims.create({ key: k + '_idle', frames: this.anims.generateFrameNumbers(k, { start: 0, end: d.n - 1 }), frameRate: k.endsWith('_world') ? 5 : 4, repeat: -1 }); });
    Menu.init(); DevTools.init(); this.scene.launch('UI'); this.scene.start('Title');
  }
}
