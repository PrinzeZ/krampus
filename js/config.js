/* KRAMPUS: THE NAUGHTY LIST — global constants */
const W = 960, H = 540, TS = 32;
const FONT_UI = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
const FONT_STORY = 'Georgia, "Palatino Linotype", "Times New Roman", serif';

const HEROES = {
  sister: {
    key: 'sister', name: 'Nora', sprite: 'player_sister', sibKey: 'brother', title: 'The Older Sister',
    bio: 'Caring and fiercely protective. Carries her brother, her grandmother and a lot of unsaid things.',
    base: { hp: 42, mp: 10, atk: 6, def: 3, spd: 6 }, skills: ['lantern_flash', 'steady_heart'],
  },
  brother: {
    key: 'brother', name: 'Theo', sprite: 'player_brother', sibKey: 'sister', title: 'The Younger Brother',
    bio: 'Quiet, empathetic, quicker than he looks. Would walk into the dark for the people he loves.',
    base: { hp: 36, mp: 14, atk: 7, def: 2, spd: 8 }, skills: ['snowball', 'reckless_dash'],
  },
};
const SIBLINGS = { sister: { name: 'Nora', sprite: 'player_sister', he: 'she', him: 'her', his: 'her' },
                   brother: { name: 'Theo', sprite: 'player_brother', he: 'he', him: 'him', his: 'his' } };
const BACKPACK_SLOTS = 8;

/** Fit a 960x540 "design space" into the real canvas (letterboxed, crisp). Call at the start of every non-world scene. */
function fitUi(scene) {
  const f = () => { const cam = scene.cameras.main, s = Math.min(scene.scale.width / W, scene.scale.height / H); cam.setZoom(s); cam.centerOn(W / 2, H / 2); };
  f(); scene.scale.on('resize', f); scene.events.once('shutdown', () => scene.scale.off('resize', f));
}
/** Integer world zoom: ~440 logical px of height visible, always a whole number so pixels stay square and crisp. */
function baseZoom(scene) { return Math.min(4, Math.max(1, Math.round(scene.scale.height / 440))); }
