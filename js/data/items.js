/* Items, skills and enemies. Add new content here — no engine changes needed. */
const ITEMS = {
  honey_cookie: { name: 'Honey Cookie', type: 'consumable', icon: 'gingerbread', heal: 15, price: 6, desc: 'Grandma\'s recipe. Restores 15 HP.' },
  hot_cocoa:    { name: 'Grandma\'s Provisions', type: 'consumable', icon: 'sack', heal: 25, mp: 4, price: 12, desc: 'Bread, dried apple, a flask of cocoa. Restores 25 HP and 4 MP.' },
  lamp_oil:     { name: 'Lamp Oil', type: 'consumable', icon: 'potion', mp: 8, price: 8, desc: 'Fuels courage. Restores 8 MP.' },
  crumbs:       { name: 'Ginger Crumbs', type: 'junk', icon: 'crumbs', sell: 2, desc: 'Still twitching. Probably sells for something.' },
  sugar_shard:  { name: 'Sugar Shard', type: 'junk', icon: 'shard', sell: 6, desc: 'A pink crystal of hardened candy glass.' },
  shovel:       { name: 'Grandpa\'s Mallet', type: 'weapon', icon: 'hammer', atk: 1, desc: 'Heavier than it looks. ATK +1.' },
  poker:        { name: 'Iron Poker', type: 'weapon', icon: 'staff', atk: 4, price: 45, desc: 'Hearth-warm and mean. ATK +4.' },
  axe:          { name: 'Woodcutter\'s Axe', type: 'weapon', icon: 'axe', atk: 5, price: 60, desc: 'Cuts firewood. Cuts worse things. ATK +5.' },
  cane_hook:    { name: 'Candy-Cane Hook', type: 'weapon', icon: 'candy_hook', atk: 3, price: 28, desc: 'Sweet and sharp. ATK +3.' },
  icicle_dagger:{ name: 'Icicle Dagger', type: 'weapon', icon: 'crystal', atk: 5, desc: 'It never melts. ATK +5.' },
  old_lantern:  { name: 'Grandfather\'s Lantern', type: 'lamp', icon: 'lantern_old', radius: 150, mp: 0, desc: 'Dented and loyal. Light radius: medium.' },
  brass_lantern:{ name: 'Brass Lantern', type: 'lamp', icon: 'lantern_brass', radius: 225, mp: 4, price: 70, desc: 'Bright and warm. Light radius: wide. MP +4.' },
  frost_cap:    { name: 'Frost Cap', type: 'hat', icon: 'hat_winter_hat', hat: 'winter_hat', desc: 'Cosmetic. Found where the woods listen.' },
  glop_hat:     { name: 'Glop Halo', type: 'hat', icon: 'glop_hat', hat: 'glop', desc: 'Cosmetic. A little halo of living slime, inspired by the Glop mascot.' },
  gingercrown:  { name: 'Gingerbread Crown', type: 'hat', icon: 'hat_crown', hat: 'crown', desc: 'Cosmetic. Sticky. Regal. Slightly edible.' },
  santa_hat:    { name: 'Santa Hat', type: 'hat', icon: 'hat_santa_hat', hat: 'santa_hat', price: 40, desc: 'Cosmetic. Ironic, given the circumstances.' },
  earmuffs:     { name: 'Earmuffs', type: 'hat', icon: 'hat_earmuffs', hat: 'earmuffs', price: 30, desc: 'Cosmetic. Muffles bells. Does not muffle dread.' },
  top_hat:      { name: 'Top Hat', type: 'hat', icon: 'hat_top_hat', hat: 'top_hat', price: 60, desc: 'Cosmetic. For the well-dressed taiga explorer.' },
  antlers:      { name: 'Reindeer Antlers', type: 'hat', icon: 'hat_antlers', hat: 'antlers', desc: 'Cosmetic. Flodur would not approve.' },
  cat_ears:     { name: 'Cat Ears', type: 'hat', icon: 'hat_cat_ears', hat: 'cat_ears', desc: 'Cosmetic. Found in the attic. Don\'t ask.' },
  wizard_hat:   { name: 'Wizard Hat', type: 'hat', icon: 'hat_wizard_hat', hat: 'wizard_hat', desc: 'Cosmetic. Provides zero actual magic.' },
  beanie:       { name: 'Wool Beanie', type: 'hat', icon: 'hat_beanie', hat: 'beanie', desc: 'Cosmetic. Warm.' },
  wreath_hat:   { name: 'Holly Wreath', type: 'hat', icon: 'hat_wreath_hat', hat: 'wreath_hat', desc: 'Cosmetic. Festive and mildly prickly.' },
  letter:       { name: 'Your Letter to Santa', type: 'key', icon: 'envelope', desc: 'Folded in your pocket. The last line looks darker than the rest...' },
  sealed_letter:{ name: 'Sealed Envelope', type: 'key', icon: 'envelope', desc: 'Stamped, sealed, and addressed in faded rust-coloured ink.' },
  bakery_key:   { name: 'Bakery Key', type: 'key', icon: 'key', desc: 'Sticky with sugar. Opens the old bakery in the taiga.' },
  workshop_key: { name: 'Workshop Key', type: 'key', icon: 'key', desc: 'Warm brass. Its teeth are shaped like antler tines. Opens the cabin on the trail.' },
  crypt_key:    { name: 'Crypt Key', type: 'key', icon: 'key', desc: 'Black iron, cold to the touch. Opens the chained door of the church.' },
  mitten:       { name: 'Frozen Mitten', type: 'key', icon: 'mitten', desc: 'A mitten you recognise. Stiff with ice.' },
  scarf:        { name: 'Red Scarf', type: 'key', icon: 'scarf', desc: 'It still smells like home.' },
};

const SKILLS = {
  lantern_flash: { name: 'Lantern Flash', mp: 4, power: 10, desc: 'Blinding light. May stun.', stun: 0.35 },
  steady_heart:  { name: 'Steady Heart', mp: 5, heal: 16, desc: 'Breathe. Restore 16 HP.' },
  snowball:      { name: 'Snowball', mp: 3, power: 9, desc: 'Cold shot. Chills the target.', chill: 0.6 },
  reckless_dash: { name: 'Reckless Dash', mp: 4, power: 17, recoil: 4, desc: 'Big damage. Hurts you a little.' },
};

const ENEMIES = {
  gingerbread: {
    name: 'Gingerbread Man', hp: 20, atk: 5, def: 1, spd: 4, xp: 12, coins: [3, 8], sprite: 'gingerbread_battle', world: 'gingerbread_world', scale: 3.2,
    drops: [['crumbs', 0.55], ['honey_cookie', 0.2], ['sugar_shard', 0.1]],
    moves: [{ name: 'Nibble', power: 1, w: 5, text: 'bites down with sugary teeth' }, { name: 'Icing Smear', power: 0.7, w: 3, chill: 0.4, text: 'flings freezing icing' }, { name: 'Sugar Rush', power: 1.2, w: 2, heavy: true, charge: 'crouches, vibrating with sugar', text: 'charges in a sugar frenzy' }],
  },
  corrupted_elf: {
    name: 'Corrupted Elf', hp: 22, atk: 6, def: 1, spd: 7, xp: 15, coins: [4, 9], sprite: 'corrupted_elf_battle', world: 'corrupted_elf_world', scale: 3.2,
    drops: [['lamp_oil', 0.2], ['sugar_shard', 0.15], ['crumbs', 0.3]],
    moves: [{ name: 'Rotten Gift', power: 1, w: 4, text: 'hurls a rotten present' }, { name: 'Jingle Hex', power: 0.5, w: 3, chill: 0.7, text: 'rings a bell that freezes the air' }, { name: 'Cheap Shot', power: 1.4, w: 1, text: 'kicks you where it hurts' }],
  },
  nutcracker: {
    name: 'Nutcracker', hp: 34, atk: 6, def: 3, spd: 3, xp: 19, coins: [5, 11], sprite: 'nutcracker_battle', world: 'nutcracker_world', scale: 3.2,
    drops: [['honey_cookie', 0.25], ['sugar_shard', 0.15]],
    moves: [{ name: 'Crack', power: 1.0, w: 3, heavy: true, charge: 'opens its wooden jaw wide',  text: 'swings its jaw shut with a bone-dry crack' }, { name: 'Marching Drum', power: 0.8, w: 3, text: 'drums out a marching beat' }],
  },
  snowman: {
    name: 'Hollow Snowman', hp: 28, atk: 5, def: 2, spd: 3, xp: 16, coins: [3, 9], sprite: 'snowman_battle', world: 'snowman_world', scale: 3.2,
    drops: [['lamp_oil', 0.15], ['crumbs', 0.2]],
    moves: [{ name: 'Frost Hug', power: 0.8, w: 4, chill: 0.7, text: 'wraps cold twig arms around you' }, { name: 'Snowball Barrage', power: 1.1, w: 3, text: 'pelts you with ice-packed snowballs' }],
  },
  gingerbread_guard: {
    name: 'Gingerbread Guard', hp: 9, atk: 4, def: 0, spd: 5, xp: 4, coins: [0, 2], sprite: 'gingerbread_battle', world: 'gingerbread_world', scale: 2.4, drops: [],
    moves: [{ name: 'Poke', power: 1, w: 1, text: 'jabs with a candy spear' }],
  },
  elf_worker: {
    name: 'Overworked Elf', hp: 10, atk: 4, def: 0, spd: 5, xp: 4, coins: [0, 3], sprite: 'corrupted_elf_battle', world: 'corrupted_elf_world', scale: 2.4, drops: [],
    moves: [{ name: 'Staple Gun', power: 1, w: 1, text: 'fires a staple at your ankle' }],
  },
  flodur: {
    name: 'Flodur', hp: 88, brace: true, atk: 8, def: 2, spd: 8, xp: 60, coins: [30, 30], boss: true, sprite: 'flodur', single: true, scale: 2.2,
    drops: [['honey_cookie', 1], ['sugar_shard', 1]],
    moves: [{ name: 'Charge', power: 1.7, w: 3, heavy: true, charge: 'paws the ice and lowers its antlers', text: 'lowers its antlers and thunders across the ice' }, { name: 'Antler Gore', power: 1.2, w: 3, text: 'swings its antlers in a wide arc' }, { name: 'Frost Breath', power: 0.6, w: 2, chill: 0.9, text: 'exhales a plume of killing frost' }],
  },
  elf_manager: {
    name: 'The Elf Manager', hp: 80, brace: true, atk: 8, def: 2, spd: 4, xp: 90, coins: [60, 60], boss: true, sprite: 'elf_manager', single: true, scale: 2.0,
    summonId: 'elf_worker', summonCry: 'Workers! The quota will not meet itself!', summonMsg: 'Overworked elves shuffle out from behind the machinery!',
    drops: [['brass_lantern', 1], ['santa_hat', 1]],
    moves: [{ name: 'Performance Review', power: 1.4, w: 2, heavy: true, charge: 'opens a very thick folder', text: 'delivers a devastating performance review' }, { name: 'Mandatory Overtime', power: 0.7, w: 2, chill: 0.5, text: '"volunteers" you for overtime' }, { name: 'Paper Cut', power: 0.9, w: 2, text: 'flicks a very sharp memo at you' }, { name: 'Summon Workers', special: 'summon', w: 0 }],
  },
  krampus: {
    name: 'Krampus', hp: 125, brace: true, atk: 9, def: 3, spd: 6, xp: 150, coins: [100, 100], boss: true, sprite: 'krampus_big', single: true, scale: 1.35,
    rage: 'Krampus roars. Every bell in the taiga rings at once!',
    drops: [['antlers', 1]],
    moves: [{ name: 'Birch Lash', power: 1.3, w: 3, text: 'lashes out with a bundle of birch twigs' }, { name: 'Chain Rattle', power: 0.7, w: 2, chill: 0.6, text: 'rattles his chains, and the air turns to ice' }, { name: 'Hoof Stomp', power: 1.8, w: 2, heavy: true, charge: 'rears up on his hind legs', text: 'stomps, and the floor cracks' }],
  },
  gingerbread_king: {
    name: 'The Gingerbread King', hp: 85, brace: true, atk: 8, def: 2, spd: 5, xp: 70, coins: [40, 40], boss: true, sprite: 'gingerbread_king', single: true, scale: 2.1,
    drops: [['sugar_shard', 1], ['gingercrown', 1]],
    moves: [{ name: 'Scepter Slam', power: 1.5, w: 2, heavy: true, charge: 'raises the candy-cane scepter high', text: 'brings the candy-cane scepter down' }, { name: 'Icing Trap', power: 0.6, w: 2, chill: 1, text: 'spreads freezing icing across the floor' }, { name: 'Royal Decree', power: 0.9, w: 2, text: 'stamps a decree flat against your head' }, { name: 'Summon Guards', special: 'summon', w: 0 }],
  },
};

/* Side quests. Accepting sets flag sq_<id>, finishing sets sq_<id>_done. Givers/rewards are in dialogue.js. */
const SIDE = {
  cookies: { npc: 'guard', avail: G => G.flag('guard_open'), name: 'Cookie Cutter', maps: ['village', 'forest'], text: G => G.kills('gingerbread') >= 5 ? 'Report back to Boris at the north gate.' : `Defeat Gingerbread Men in the taiga (${G.kills('gingerbread')}/5).`, ready: G => G.kills('gingerbread') >= 5 },
  crumbs:  { npc: 'marek', avail: G => G.flag('marek_gift'), name: "Marek's Recipe", maps: ['forest'], text: G => (G.S.inv.crumbs || 0) >= 4 ? 'Bring the crumbs to Marek in the taiga.' : `Collect 4 Ginger Crumbs (${Math.min(4, G.S.inv.crumbs || 0)}/4). Gingerbread Men drop them.`, ready: G => (G.S.inv.crumbs || 0) >= 4 },
  parcels: { npc: 'pavel', avail: G => G.flag('night'), name: "Pavel's Parcels", maps: ['village', 'forest', 'lake'], text: G => { const n = ['village', 'forest', 'lake'].filter(k => G.flag('parcel_' + k)).length; return n >= 3 ? 'Return the parcels to Old Pavel in the village.' : `Find Pavel's lost parcels (${n}/3): the village square, the taiga trail, the frozen lake.`; }, ready: G => ['village', 'forest', 'lake'].every(k => G.flag('parcel_' + k)) },
  candles: { npc: 'ansel', avail: G => G.flag('crypt_key_given'), name: "Ansel's Candles", maps: ['crypt', 'village'], text: G => { const n = [0, 1, 2, 3].filter(k => G.flag('candle_' + k)).length; return n >= 4 ? 'Tell Father Ansel by the church.' : `Light the candles in the crypt (${n}/4).`; }, ready: G => [0, 1, 2, 3].every(k => G.flag('candle_' + k)) },
  shards:  { npc: 'ivo', avail: G => G.flag('night'), name: "Ivo's Sweet Tooth", maps: ['shop', 'forest'], text: G => (G.S.inv.sugar_shard || 0) >= 3 ? 'Bring the shards to Ivo in his shop.' : `Collect 3 Sugar Shards (${Math.min(3, G.S.inv.sugar_shard || 0)}/3). Gingerbread Men and Corrupted Elves drop them.`, ready: G => (G.S.inv.sugar_shard || 0) >= 3 },
  soldiers: { npc: 'guard', avail: G => G.flag('sq_cookies_done'), name: 'Wooden Soldiers', maps: ['village', 'forest'], text: G => (G.kills('nutcracker') >= 3 && G.kills('snowman') >= 3) ? 'Report back to Boris at the north gate.' : `Defeat Nutcrackers (${Math.min(3, G.kills('nutcracker'))}/3) and Hollow Snowmen (${Math.min(3, G.kills('snowman'))}/3).`, ready: G => G.kills('nutcracker') >= 3 && G.kills('snowman') >= 3 },
};

const QUESTS = {
  arrive:     'Go inside Grandma\'s house.',
  krampus:    'The King is dust. Krampus waits in the bakery. Finish anything you want to before facing him.',
  letter:     'Write your letter to Santa at the desk.',
  envelope:   'The postman clears the box at dusk. Find an envelope — Grandma mentioned the attic.',
  post:       'Post your letter in the village postbox.',
  bed:        'Go back to Grandma\'s house and get some rest.',
  wake:       '{sib} is gone. Find Grandma.',
  north:      'Follow the hoofprints north. Speak to the guard at the gate.',
  forest:     'Find {sib} in the taiga. Something sweet is rotting in the north.',
  bakery:     'Reach the old bakery at the end of the trail. It is locked. (Optional first: the frozen lake, the toy workshop, the crypt.)',
  done:       'The bells are quiet. Go home to Grandma.',
};

const JOURNAL = {
  rhyme:    ['Old rhyme', 'Two to the north, one to the west, one to the east, two to the south — the hollow tree keeps the rest.'],
  diary:    ['Grandfather\'s diary', '"Dec 24. The mark was never meant for me. It waits for the next name written in anger."'],
  envelope: ['The old envelope', 'Rust-brown ink. A seal like a drop of blood. I put my letter inside without reading the name.'],
  bell:     ['The village bell', 'Five rings, and the bells answered from far to the north. Something is listening.'],
  mitten:   ['{sib}\'s mitten', 'Frozen stiff, lying at the edge of the trail. Hoofprints continue north.'],
  glimpse:  ['What watched me', 'Horns. Red eyes. It looked at me and said "not yet." I think it was being kind. That frightens me more.'],
  glop:     ['FOSS', 'A search result on the phone: free software is built by people who share. Someone left a gift inside it.'],
  crypt:    ['The crypt', 'Father Ansel keeps the village\'s records in a crypt beneath the church. Every name written in anger, he says. The door is chained.'],
  flodur:   ['Flodur', 'The fallen reindeer who pulled Grandfather\'s sleigh. The cold got into his head. He gave me a brass key before he lay down.'],
  elfs:     ['The workshop', 'Elves at their benches, working without rest. The Manager\'s clipboard lists {sib}\'s name under "Intake". The trail goes on through the bakery.'],
  ledger:   ['The ledgers', 'Every Christmas Eve, one name written in anger. Grandfather paid with Flodur\'s freedom. The last page lists {sib} and me, and under it: "written in anger — not meant".'],
  list:     ['The Naughty List', 'A page, written in rusty ink. Two names are underlined: {sib}\'s... and mine.'],
};

/** Main-story hand-offs: a blue ◆ floats over the NPC you should talk to next (see World.updateMarkers). */
const STORY_TALK = {
  grandma: G => G.S.quest === 'wake' && !G.flag('grandma_help'),
  guard:   G => G.S.quest === 'north' && !G.flag('guard_open'),
  ansel:   G => G.flag('night') && !G.flag('crypt_key_given'),
  marek:   G => G.flag('night') && !G.flag('marek_gift') && G.flag('guard_open'),
};
