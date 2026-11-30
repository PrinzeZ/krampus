/* World maps. Each entry is a FUNCTION returning a fresh definition so layouts can react to story flags.
 * Ground = 32px tiles (snow / path / floor).  Everything tall (trees, cabins, furniture) is a PROP sprite placed with m.put(),
 * y-sorted and given a collision footprint from FOOT (props.js) — a pine is ~2x a person, a cabin is a real building.
 *
 *   props[]    {k,x,y,id,tint,hidden}  (x,y = feet position in px)     exits[]  {r:[x0,y0,x1,y1],to,spawn,lock}  (walk into the rect)
 *   objects[]  {r:[px rect], script | chest}                           npcs[]   {id,sprite,x,y,dir,script,hideIf,wander,routine,follow}
 *   zones[]    tile-rect one-shot script triggers   seqZones[]  direction-sequence easter eggs    enter[]  scripts run on load
 *   anchors{}  named tile positions for cutscene staging                spawns{}  named entry points (tile coords)
 */
const MAP_NAMES = { village: 'Wintervale', house_main: 'Grandma\'s House', attic: 'The Attic', shop: 'Ivo\'s Shop', forest: 'The Taiga', bakery: 'The Old Bakery', lake: 'The Frozen Lake', crypt: 'The Crypt', workshop: 'The Toy Workshop' };
const px = t => t * TS + 16;           // tile -> pixel centre x
const py = t => t * TS + 30;           // tile -> pixel feet y

function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

class MB {
  constructor(w, h, fill = T.SNOW, seed = 1) {
    this.w = w; this.h = h; this.r = rng(seed); this.g = Array.from({ length: h }, () => Array(w).fill(fill));
    this.props = []; this.objects = []; this.exits = []; this.free = [];
    if (fill === T.SNOW) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.g[y][x] = SNOWS[Math.floor(this.r() * 4)];
  }
  set(x, y, t) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.g[y][x] = t; }
  get(x, y) { return (x < 0 || y < 0 || x >= this.w || y >= this.h) ? -1 : this.g[y][x]; }
  rect(x, y, w, h, t) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, t); }
  room(w, h, floor, wall = T.WALL) { this.rect(0, 0, w, h, floor); this.rect(0, 0, w, 2, wall); this.rect(0, 0, 1, h, wall); this.rect(w - 1, 0, 1, h, wall); this.rect(0, h - 1, w, 1, wall); }
  /** place a prop; (tx,ty) = tile holding its feet. returns the prop record */
  put(k, tx, ty, o = {}) {
    const [w, h] = ASSETS.props[k] || [16, 16];
    const p = { k, x: px(tx) + (o.dx || 0), y: py(ty) + (o.dy || 0), w, h, id: o.id, tint: o.tint, hidden: o.hidden, below: o.below, front: o.front };
    p.foot = o.foot !== undefined ? o.foot : footOf(k, w, h); this.props.push(p);
    if (o.obj) { const [fw, fh] = p.foot || [w * 0.6, 10]; this.objects.push(Object.assign({ r: [p.x - fw / 2 - 7, p.y - fh - 8, p.x + fw / 2 + 7, p.y + 8], prop: p }, o.obj)); }
    return p;
  }
  /** exit through a door sprite: rect just in front of its base */
  doorExit(p, to, spawn, dx = 0, lock) { this.exits.push({ r: [p.x + dx - 11, p.y + 1, p.x + dx + 11, p.y + 12], to, spawn, lock }); }
  doorObj(p, dx, script) { this.objects.push({ r: [p.x + dx - 14, p.y - 8, p.x + dx + 14, p.y + 16], script }); }
  cabin(tx, ty, o = {}) {                   // cabin + door sprite
    const cab = this.put('cabin', tx, ty, { tint: o.tint, id: o.id }), door = this.put(o.door || 'door_a', tx, ty, { dx: 30, dy: 1 }); return { cab, door };
  }
  /** modular house (tools/build_houses.py). Placed so its door lands exactly where the old cabin door was (door x = tile centre + ddx). */
  house(kind, tx, ty, o = {}) {
    const ddx = o.ddx !== undefined ? o.ddx : 30, hd = (HOUSES[kind] || { doorDx: 0 }).doorDx;
    const cab = this.put(kind, tx, ty, { dx: ddx - hd, tint: o.tint, id: o.id }), door = this.put(o.door || 'door_a', tx, ty, { dx: ddx, dy: 1, hidden: true }); return { cab, door };
  }
  free_(x, y, w, h) { this.free.push([x, y, w, h]); }
  inFree(tx, ty) { return this.free.some(r => tx >= r[0] && tx < r[0] + r[2] && ty >= r[1] && ty < r[1] + r[3]); }
  tree(tx, ty) {
    const r = this.r(), k = r < 0.34 ? 'pine_a' : r < 0.64 ? 'pine_b' : r < 0.78 ? 'pine_c' : r < 0.88 ? 'pine_small' : r < 0.95 ? 'dead_big' : 'sapling';
    this.put(k, tx, ty, { dx: Math.round((this.r() - 0.5) * 18), dy: Math.round((this.r() - 0.5) * 14) });
  }
  /** belt of trees along the map edge, `thick` tiles deep (skips free rects) */
  edge(thick) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if ((x < thick || y < thick + 1 || x >= this.w - thick || y >= this.h - thick) && !this.inFree(x, y) && this.r() < 0.9) this.tree(x, y + 1);
  }
  /** scatter trees over snow, away from paths/props */
  scatter(density, minDist = 44) {
    for (let y = 3; y < this.h - 3; y++) for (let x = 3; x < this.w - 3; x++) {
      if (!SNOWS.includes(this.g[y][x]) || this.inFree(x, y) || this.r() > density) continue;
      let ok = true; for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1; i++) if (!SNOWS.includes(this.get(x + i, y + j))) { ok = false; break; }
      const X = px(x), Y = py(y + 1); if (ok) for (const p of this.props) if (Math.abs(p.x - X) < minDist && Math.abs(p.y - Y) < minDist) { ok = false; break; }
      if (ok) this.tree(x, y + 1);
    }
  }
  fence(x0, x1, ty, key = 'fence_a') {
    const w = (ASSETS.props[key] || [80])[0] - 4;
    for (let x = x0 * 32 + w / 2; x < x1 * 32; x += w) this.put(key, 0, ty, { dx: x - 16 });
  }
  def(extra) { return Object.assign({ props: this.props, objects: this.objects, exits: this.exits, grid: this.g, w: this.w, h: this.h, npcs: [], zones: [], seqZones: [], enter: [], enemies: [], anchors: {} }, extra); }
}

const MAPS = {};

/* ============================================================ VILLAGE */
MAPS.village = () => {
  const G = Game, m = new MB(56, 38, T.SNOW, 7), open = G.S && G.flag('guard_open');
  m.rect(27, 0, 2, 34, T.PATH); m.rect(21, 16, 16, 6, T.PATH); m.rect(6, 32, 46, 2, T.PATH); m.rect(37, 20, 8, 2, T.PATH); m.rect(43, 19, 3, 1, T.PATH);
  m.rect(8, 30, 3, 2, T.PATH); m.rect(8, 12, 21, 2, T.PATH); m.rect(9, 11, 3, 1, T.PATH); m.rect(43, 11, 3, 2, T.PATH); m.rect(29, 11, 15, 2, T.PATH); m.rect(47, 30, 3, 2, T.PATH);
  const home = m.house('house_small', 9, 29), shop = m.house('house_inn', 44, 18), church = m.house('house_hall', 10, 11), cottage = m.house('house_shed', 48, 29, { door: 'door_b', ddx: 0 });
  const post = m.house('house_shed', 44, 10, { door: 'door_b', ddx: 0 }), postDoor = post.door;
  m.put('well_roof', 24, 18, { obj: { script: 'well' } }); m.put('bell_post', 33, 18, { obj: { script: 'bell' } }); m.put('postbox', 22, 20, { obj: { script: 'postbox' } });
  for (const [x, y, dx] of [[21, 15, 0], [36, 15, 0], [21, 21, 0], [36, 21, 0], [26, 9, -6], [29, 9, 6], [26, 26, -6], [29, 26, 6], [26, 32, -6], [29, 32, 6], [11, 31, 0], [45, 20, 0]]) m.put(x === 26 || x === 29 ? 'lamp_tall' : 'lamp_double', x, y, { dx });
  m.put('sign_stand_a', 25, 7, { obj: { script: 'sign_gate' } }); m.put('notice_board', 20, 16, { obj: { script: 'sign_square' } }); m.put('sign_stand_b', 13, 32, { obj: { script: 'sign_rhyme' } }); m.put('sign_stand_c', 25, 33, { obj: { script: 'sign_bus' } });
  [[4, 14], [6, 15], [14, 14], [16, 15], [3, 16], [15, 17]].forEach(([x, y]) => m.put('grave_cross', x, y, { dx: (x * 7) % 9 }));
  m.put('xmas_tree', 24, 14); m.put('barrel_a', 40, 19); m.put('barrel_small_a', 41, 19, { dx: 8 }); m.put('crates_a', 39, 19, { dx: -10 }); m.put('stump_a', 7, 26); m.put('rock_big', 17, 29); m.put('snow_mound_b', 20, 25, { foot: null }); m.put('snow_mound_a', 38, 25, { foot: null });
  m.put('snowman', 31, 22); m.put('bonfire', 16, 20, { obj: { script: 'camp_village' } }); if (!(G.S && G.flag('parcel_village'))) m.put('parcel', 32, 25, { id: 'parcel_village', obj: { script: 'parcel_village' } }); m.put('hay', 3, 28); m.put('cart', 40, 27); m.put('clothesline', 14, 28, { dy: 4 }); m.put('bush_berry', 5, 27); m.put('bush_red', 12, 24); m.put('log_a', 18, 24); m.put('sled', 31, 24, { foot: null });
  m.put('lantern_hang', 9, 29, { dx: 56, dy: -20, front: true }); m.put('sign_potion', 44, 18, { dx: -46, dy: -26, front: true }); m.put('pot_poinsettia', 9, 29, { dx: -52, dy: 2 }); m.put('pot_holly', 44, 18, { dx: 52, dy: 2 }); m.put('banner', 10, 11, { dx: 54, dy: -14, front: true });
  m.fence(16, 27, 5); m.fence(29, 40, 5);
  if (!open) m.put('iron_gate', 28, 5, { dx: -16, id: 'gate' });
  m.doorExit(home.door, 'house_main', 'door'); m.doorExit(shop.door, 'shop', 'door');
  m.doorExit(church.door, 'crypt', 'door', 0, { item: 'crypt_key', flag: 'crypt_open', script: 'church_locked', unlock: 'crypt_unlock' }); m.doorObj(postDoor, 0, 'postoffice_locked'); m.doorObj(cottage.door, 0, 'cabin_locked');
  m.exits.push({ r: [27 * 32, 0, 29 * 32, 3 * 32], to: 'forest', spawn: 'south' });
  [[26, 0, 4, 34], [20, 14, 18, 9], [6, 30, 46, 5], [8, 8, 22, 6], [7, 25, 5, 5], [42, 14, 5, 6], [8, 8, 5, 5], [42, 6, 5, 5], [46, 25, 5, 6], [41, 17, 7, 5]].forEach(r => m.free_(...r));
  m.edge(3); m.scatter(0.07);
  if (G.S && G.flag('woke')) for (let y = 7; y < 31; y += 3) m.set(29, y, T.HOOF);
  return m.def({
    name: 'Wintervale', music: 'village', ambient: 0.22, dark: false, night: G.S && G.flag('night'),
    spawns: { door_grandma: { x: 9, y: 30, dir: 'down' }, door_shop: { x: 44, y: 19, dir: 'down' }, south: { x: 27, y: 6, dir: 'down' }, door_church: { x: Math.floor(church.door.x / 32), y: 13, dir: 'down' } },
    anchors: { door: [9, 31], bus: [24, 33], lane: [14, 33], bell: [33, 20] },
    npcs: [
      { id: 'sib', sprite: 'SIB', x: 25, y: 33, dir: 'left', script: 'sibling_village', follow: true, hideIf: g => g.flag('entered_house') && !g.flag('reunion_pending') },
      { id: 'mother', sprite: 'mother', x: 27, y: 16, dir: 'up', script: 'sibling_village', hideIf: g => !g.flag('reunion_pending') || g.flag('ending_done') },
      { id: 'stepfather', sprite: 'stepfather', x: 28, y: 17, dir: 'up', script: 'sibling_village', hideIf: g => !g.flag('reunion_pending') || g.flag('ending_done') },
      { id: 'grandma', sprite: 'grandma', x: 26, y: 20, dir: 'up', script: 'sibling_village', hideIf: g => !g.flag('reunion_pending') || g.flag('ending_done') },
      { id: 'guard', sprite: 'guard', x: 25, y: 6, dir: 'right', script: 'guard_talk', routine: [[25, 6, 5000, 'right'], [26, 6, 4000, 'down'], [25, 5, 3500, 'right']] },
      { id: 'ansel', sprite: 'priest', x: 12, y: 13, dir: 'down', script: 'priest_talk', wander: 1.5 },
      { id: 'pavel', sprite: 'villager_a', x: 23, y: 17, dir: 'down', script: 'villager_a', wander: 2 },
      { id: 'marta', sprite: 'villager_b', x: 31, y: 19, dir: 'left', script: 'villager_b', wander: 2 },
      { id: 'lars', sprite: 'postman', x: 23, y: 21, dir: 'left', script: 'postman', hideIf: g => g.flag('letter_posted'), routine: [[23, 21, 4000, 'left'], [23, 19, 3000, 'down'], [22, 21, 3000, 'right']] },
    ],
    enter: [{ cond: g => !g.flag('intro'), script: 'intro', flag: 'intro' }, { cond: g => g.flag('reunion_pending') && !g.flag('ending_done'), script: 'reunion' }],
  });
};

/* ============================================================ GRANDMA'S HOUSE */
MAPS.house_main = () => {
  const G = Game, aftermath = G.S && G.flag('night'), m = new MB(20, 14, T.FLOOR, 3); m.room(20, 14, T.FLOOR);
  m.put('window_lit', 4, 1, { dy: 2, id: 'win_a' }); m.put(aftermath ? 'window_dark' : 'window_lit', 11, 1, { dy: 2, id: 'win_burst' });
  if (aftermath) {
    const wx = 11 * 32 + 16, wy = 1 * 32 + 30 + 2;                                    // snow that blew in through the window and the door, and tracked-in prints
    [['snow_pile_a', -10, 40], ['snow_pile_b', 24, 62], ['snow_pile_a', -42, 78], ['snow_pile_b', 10, 96], ['snow_pile_a', 36, 110]].forEach(([k, dx, dy]) => m.props.push({ k, x: wx + dx, y: wy + dy, w: ASSETS.props[k][0], h: ASSETS.props[k][1], foot: null }));
    const dx0 = 10 * 32, dy0 = 13 * 32 + 30; [['snow_pile_a', -26, -12], ['snow_pile_b', 22, -2], ['snow_pile_a', 0, -40]].forEach(([k, dx, dy]) => m.props.push({ k, x: dx0 + dx - 16, y: dy0 + dy, w: ASSETS.props[k][0], h: ASSETS.props[k][1], foot: null }));
    [[9, 12], [9, 11], [8, 11], [7, 10], [8, 10]].forEach(([x, y]) => m.set(x, y, T.HOOF));
  }
  m.put('fireplace', 15, 2, { obj: { script: 'hearth' } }); m.put('bookshelf_a', 8, 2); m.put('bookshelf_b', 2, 2); m.put('clock', 6, 2); m.put('desk', 4, 3, { obj: { script: 'desk_write' } });
  m.put('books_a', 4, 3, { dx: 14, dy: -20 }); m.put('inkwell', 4, 3, { dx: 22, dy: -17 }); m.put('candle_stand', 6, 4, { dx: -6 });
  m.put('paper', 4, 3, { dx: -4, dy: -22, id: 'paper', hidden: true });
  m.put('ladder', 18, 2); m.exits.push({ r: [18 * 32 + 2, 3 * 32 - 2, 18 * 32 + 30, 3 * 32 + 12], to: 'attic', spawn: 'ladder' });
  m.put('rug_red', 12, 9, { below: true, dy: 10 }); m.put('table_chairs', 12, 8); m.put('barrel_a', 18, 7); m.put('crates_a', 18, 9, { dx: -2 }); m.put('pot_poinsettia', 1, 6); m.put('bench_wood', 10, 12); m.put('xmas_tree', 17, 12);
  m.put('bed_single', 3, 11, { obj: { script: 'bed' } }); m.put('bed_single', 6, 11, { obj: { script: 'bed_sib' } });
  m.set(9, 13, T.MAT); m.set(10, 13, T.MAT); m.exits.push({ r: [9 * 32, 13 * 32, 11 * 32, 14 * 32], to: 'village', spawn: 'door_grandma' });
  return m.def({
    windSnow: aftermath ? { x: 11 * 32 + 16, y: 1 * 32 + 8 } : null,
    name: 'Grandma\'s House', music: 'house', ambient: 0.06, indoor: true, dark: false,
    spawns: { door: { x: 9, y: 12, dir: 'up' }, ladder: { x: 18, y: 4, dir: 'down' }, bed: { x: 4, y: 10, dir: 'down' } },
    anchors: { desk: [4, 5], door: [9, 12], hearth: [15, 4], table: [14, 6], bed_sib: [6, 10], bed_hero: [3, 10], kitchen: [14, 7], desk_side: [6, 4], window: [11, 4] },
    npcs: [
      { id: 'grandma', sprite: 'grandma', x: 15, y: 5, dir: 'down', script: 'grandma_talk', routine: [[15, 4, 4500, 'up'], [14, 6, 3500, 'down'], [12, 6, 3000, 'right'], [16, 6, 3500, 'up']] },
      { id: 'sib_h', sprite: 'SIB', x: 6, y: 9, dir: 'down', script: 'sibling_house', hideIf: g => g.flag('night'), wander: 1.5 },
    ],
    enter: [
      { cond: g => !g.flag('grandma_greet'), script: 'grandma_greet' },
      { cond: g => g.flag('night') && !g.flag('woke'), script: 'wake' },
      { cond: g => g.flag('respawned'), script: 'grandma_found_you', clear: 'respawned' },
    ],
  });
};

/* ============================================================ ATTIC */
MAPS.attic = () => {
  const m = new MB(18, 12, T.FLOOR_ATTIC, 4); m.room(18, 12, T.FLOOR_ATTIC); m.put('window_dark', 12, 1, { dy: 2 }); m.put('window_dark_b', 5, 1, { dy: 2 });
  m.put('ladder', 2, 2); m.exits.push({ r: [2 * 32 + 2, 3 * 32 - 2, 2 * 32 + 30, 3 * 32 + 12], to: 'house_main', spawn: 'ladder' });
  m.put('trunk', 12, 4, { obj: { script: 'attic_envelope' } }); m.put('bookshelf_b', 8, 2, { obj: { script: 'attic_diary' } }); m.put('stand_a', 5, 3, { obj: { script: 'attic_photo' } }); m.put('clothesline', 9, 5, { dy: -22 });
  m.put('crates_a', 4, 6); m.put('crates_b', 15, 6); m.put('parcel', 14, 9); m.put('barrel_a', 16, 4); m.put('hay', 2, 6, { dx: 4 }); m.put('chest_iron', 4, 9, { obj: { chest: { items: { lamp_oil: 1, cat_ears: 1 }, coins: 15 } } }); m.put('globe', 9, 8, { dy: -12 });
  m.put('table_small', 9, 8); m.put('barrel_small_b', 11, 9); m.put('candle_stand', 14, 4, { dx: 4 });
  return m.def({ name: 'The Attic', music: 'night', ambient: 0.12, indoor: true, dark: false, spawns: { ladder: { x: 2, y: 4, dir: 'down' } }, anchors: { trunk: [12, 5] } });
};

/* ============================================================ SHOP */
MAPS.shop = () => {
  const m = new MB(14, 10, T.FLOOR, 5); m.room(14, 10, T.FLOOR); m.put('window_lit_big', 5, 1, { dy: 4 });
  m.put('bookshelf_a', 2, 2); m.put('bookshelf_b', 11, 2); m.put('barrel_potion_a', 8, 2, { dx: 18 }); m.put('barrel_potion_b', 8, 2, { dx: 36 }); m.put('sign_potion', 7, 2, { dx: 40, dy: -8 }); m.put('lantern_hang', 3, 3, { dx: 10, dy: -22 });
  m.put('table_long', 7, 5); m.put('barrel_a', 1, 6); m.put('crates_a', 12, 6); m.put('crates_b', 12, 8, { dy: -2 }); m.put('xmas_tree', 1, 9); m.put('pot_holly', 4, 9);
  m.set(6, 9, T.MAT); m.set(7, 9, T.MAT); m.exits.push({ r: [6 * 32, 9 * 32, 8 * 32, 10 * 32], to: 'village', spawn: 'door_shop' });
  return m.def({
    name: 'Ivo\'s Shop', music: 'house', ambient: 0.05, indoor: true, dark: false, spawns: { door: { x: 7, y: 8, dir: 'up' } },
    npcs: [{ id: 'ivo', sprite: 'merchant', x: 7, y: 4, dir: 'down', script: 'merchant_talk', routine: [[7, 4, 5000, 'down'], [5, 4, 3500, 'right'], [9, 4, 3500, 'left']] }],
  });
};

/* ============================================================ FOREST (dark, lantern-lit) */
MAPS.forest = () => {
  const m = new MB(44, 44, T.SNOW, 11);
  [[20, 32, 4, 12], [20, 10, 4, 23], [6, 22, 32, 5], [4, 19, 9, 11], [30, 18, 11, 11], [24, 14, 8, 3], [12, 14, 8, 3], [14, 2, 16, 9], [38, 21, 6, 4], [24, 11, 3, 4], [24, 28, 3, 4], [18, 37, 3, 3]].forEach(r => m.free_(...r));
  m.rect(21, 6, 2, 38, T.PATH); m.rect(21, 22, 23, 2, T.PATH); m.rect(7, 23, 14, 2, T.PATH);
  for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) { if (m.inFree(x, y)) continue; const edge = x < 2 || y < 2 || x > 41 || y > 41; if (edge || m.r() < 0.55) m.tree(x, y + 1); }
  const bk = m.house('house_small', 22, 5, { tint: 0xffc9a8 }), ab = m.house('house_shed', 36, 20, { tint: 0x8a8aa0, door: 'door_b', ddx: 0 }), abDoor = ab.door;
  for (const [x, y] of [[17, 6], [27, 6], [17, 9], [27, 9]]) m.put('candy_cane', x, y);
  m.put('sign_stand_c', 23, 35, { obj: { script: 'forest_sign' } }); m.put('stump_a', 12, 15, { obj: { script: 'mitten' } });
  m.put('chest_wood', 31, 15, { obj: { chest: { items: { lamp_oil: 2 }, coins: 25 } } }); m.put('chest_steel', 31, 26, { obj: { chest: { items: { bakery_key: 1 } } } });
  m.put('chest_gold', 39, 25, { obj: { chest: { items: { icicle_dagger: 1, antlers: 1 }, coins: 15 } } }); m.put('chest_wood', 20, 34, { obj: { chest: { items: { honey_cookie: 2 }, coins: 10 } } });
  m.put('bonfire', 25, 13, { obj: { script: 'camp_taiga' } }); m.put('bonfire', 25, 30, { obj: { script: 'camp_taiga_s' } });
  if (!Game.flag('parcel_forest')) m.put('parcel', 19, 38, { id: 'parcel_forest', obj: { script: 'parcel_forest' } });
  m.put('dead_big', 5, 21); m.put('rock_big', 6, 28); m.put('stump_b', 11, 20); m.put('log_b', 14, 28); m.put('bush_c', 9, 27);
  for (let y = 42; y > 7; y -= 3) m.set(22, y, T.HOOF);
  m.doorExit(abDoor, 'workshop', 'door', 0, { item: 'workshop_key', flag: 'workshop_open', script: 'forest_cabin_locked', unlock: 'workshop_unlock' });
  m.put('sign_stand_b', 40, 21, { obj: { script: 'lake_sign' } }); m.exits.push({ r: [42 * 32, 21 * 32, 44 * 32, 25 * 32], to: 'lake', spawn: 'west' });
  m.exits.push({ r: [20 * 32, 43 * 32, 24 * 32, 44 * 32], to: 'village', spawn: 'south' });
  m.doorExit(bk.door, 'bakery', 'door', 0, { item: 'bakery_key', flag: 'bakery_open', script: 'bakery_locked', unlock: 'bakery_unlock' });
  return m.def({
    name: 'The Taiga', music: 'forest', ambient: 0.4, dark: true,
    spawns: { south: { x: 21, y: 41, dir: 'up' }, bakery_door: { x: 22, y: 7, dir: 'down' }, east: { x: 40, y: 22, dir: 'left' }, workshop_door: { x: 36, y: 22, dir: 'down' } },
    npcs: [{ id: 'marek', sprite: 'baker', x: 23, y: 12, dir: 'left', script: 'marek_talk', wander: 1 }],
    enemies: [
      { id: 'f1', x: 21, y: 37, t: 'gingerbread' }, { id: 'f2', x: 22, y: 29, t: 'gingerbread' }, { id: 'f3', x: 11, y: 25, t: 'corrupted_elf' }, { id: 'f4', x: 28, y: 23, t: 'snowman' },
      { id: 'f5', x: 35, y: 25, t: 'nutcracker' }, { id: 'f6', x: 33, y: 23, t: 'gingerbread', count: 2 }, { id: 'f7', x: 22, y: 18, t: 'corrupted_elf' }, { id: 'f8', x: 28, y: 15, t: 'snowman' },
      { id: 'f9', x: 15, y: 15, t: 'gingerbread' }, { id: 'f10', x: 20, y: 8, t: 'nutcracker' }, { id: 'f11', x: 25, y: 8, t: 'gingerbread', count: 2 },
    ],
    zones: [{ x: 20, y: 39, w: 4, h: 1, script: 'krampus_glimpse', flag: 'glimpse' }],
    seqZones: [{ x: 6, y: 22, w: 5, h: 5, seq: ['up', 'up', 'left', 'right', 'down', 'down'], script: 'hollow_reward', flag: 'secret_hat' }],
  });
};

/* ============================================================ BAKERY (boss arena) */
MAPS.bakery = () => {
  const m = new MB(20, 14, T.CANDY, 6); m.room(20, 14, T.CANDY, T.GINGER_WALL);
  m.put('oven', 3, 3); m.put('oven', 16, 3); m.put('throne', 10, 3, { dx: -16 }); m.put('table_long', 6, 6); m.put('table_long', 14, 6);
  for (const [x, y] of [[3, 9], [16, 9], [3, 11], [16, 11]]) m.put('candy_cane', x, y);
  m.put('stove', 14, 12, { obj: { script: 'camp_bakery' } }); m.put('barrel_a', 1, 6); m.put('barrel_small_b', 18, 6); m.put('window_lit_big', 4, 1, { dy: 4 }); m.put('window_lit_big', 15, 1, { dy: 4 }); m.put('candle_a', 8, 3, { dx: -34, dy: -2 }); m.put('banner', 7, 2, { dx: -8, dy: 4 });
  m.set(9, 13, T.MAT); m.set(10, 13, T.MAT); m.exits.push({ r: [9 * 32, 13 * 32, 11 * 32, 14 * 32], to: 'forest', spawn: 'bakery_door' });
  return m.def({
    name: 'The Old Bakery', music: 'night', ambient: 0.05, indoor: true, dark: false, spawns: { door: { x: 9, y: 12, dir: 'up' } },
    npcs: [
      { id: 'king', sprite: 'KING', x: 9, y: 5, dir: 'down', script: 'king_intro', hideIf: g => g.flag('king_defeated') },
      { id: 'krampus', sprite: 'KING', bossSprite: 'krampus_big', scale: 0.8, x: 9, y: 5, dir: 'down', script: 'krampus_intro', hideIf: g => !g.flag('king_after_done') || g.flag('krampus_defeated') },
    ],
    zones: [
      { x: 2, y: 8, w: 16, h: 1, script: 'king_intro', flag: 'king_defeated', cond: g => !g.flag('king_defeated') },
      { x: 2, y: 8, w: 16, h: 1, script: 'krampus_intro', flag: 'krampus_defeated', cond: g => g.flag('king_after_done') },
    ],
    enter: [
      { cond: g => g.flag('king_defeated') && !g.flag('king_after_done'), script: 'king_after' },
      { cond: g => g.flag('krampus_defeated') && !g.flag('reunion_pending'), script: 'krampus_after' },
    ],
  });
};


/* ============================================================ FROZEN LAKE (Flodur's arena; optional) */
MAPS.lake = () => {
  const m = new MB(40, 26, T.SNOW, 13); const cx = 22, cy = 13, rx = 14.5, ry = 9;
  [[0, 10, 8, 6], [8, 4, 28, 19], [2, 2, 8, 6]].forEach(r => m.free_(...r));
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if ((((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) < 1) { const q = m.r(); m.set(x, y, q < 0.10 ? T.ICE4 : q < 0.20 ? T.ICE3 : q < 0.35 ? T.ICE2 : T.ICE); }
  m.edge(2); m.scatter(0.05);
  const hut = m.house('house_shed', 5, 6, { door: 'door_b', ddx: 0 }); m.doorObj(hut.door, 0, 'fishing_hut');
  m.put('sign_stand_b', 5, 12, { obj: { script: 'lake_sign' } }); m.put('lamp_double', 7, 10); m.put('lamp_double', 7, 16);
  for (const [x, y] of [[17, 9], [26, 17], [29, 8], [14, 16], [31, 14]]) m.put('rock_big', x, y);
  for (const [x, y] of [[12, 6], [33, 19]]) m.put('snow_mound_a', x, y, { foot: null });
  m.put('bonfire', 6, 14, { obj: { script: 'camp_lake' } }); if (!Game.flag('parcel_lake')) m.put('parcel', 11, 19, { id: 'parcel_lake', obj: { script: 'parcel_lake' } });
  m.put('dead_big', 9, 20); m.put('dead_big', 35, 5); m.put('log_a', 4, 17); m.put('stump_a', 3, 9); m.put('sled', 6, 19, { foot: null });
  m.put('chest_steel', 4, 21, { obj: { chest: { items: { honey_cookie: 2, lamp_oil: 1 }, coins: 20 } } });
  m.exits.push({ r: [0, 11 * 32, 64, 15 * 32], to: 'forest', spawn: 'east' });
  return m.def({
    name: 'The Frozen Lake', music: 'lake', ambient: 0.35, dark: false, night: true,
    spawns: { west: { x: 3, y: 13, dir: 'right' } },
    npcs: [{ id: 'flodur', sprite: 'KING', bossSprite: 'flodur', anim: 'flodur_idle', scale: 0.75, x: 28, y: 13, dir: 'left', script: 'flodur_intro', hideIf: g => g.flag('flodur_defeated') }],
    zones: [{ x: 13, y: 4, w: 1, h: 19, script: 'flodur_intro', flag: 'flodur_defeated' }],
    enter: [{ cond: g => g.flag('flodur_defeated') && !g.flag('flodur_done'), script: 'flodur_after', flag: 'flodur_done' }],
  });
};

/* ============================================================ TOY WORKSHOP (Elf Manager's arena; optional, needs the Workshop Key) */
MAPS.workshop = () => {
  const m = new MB(24, 14, T.FLOOR_DARK, 8); m.room(24, 14, T.FLOOR_DARK);
  m.put('window_lit_big', 4, 1, { dy: 4 }); m.put('window_lit_big', 19, 1, { dy: 4 }); m.put('banner', 11, 2, { dx: -8, dy: 4 });
  m.put('bookshelf_a', 2, 2); m.put('bookshelf_b', 8, 2); m.put('bookshelf_a', 15, 2); m.put('stove', 21, 2, { dx: 4, obj: { script: 'camp_workshop' } });
  m.put('candle_stand', 10, 4, { dx: -26 }); m.put('candle_stand', 13, 4, { dx: 26 });
  for (const [x, y] of [[5, 6], [18, 6], [5, 10], [18, 10]]) { m.put('table_long', x, y); m.put('candle_stand', x, y, { dx: -22, dy: -26 }); }
  m.put('crates_b', 1, 12); m.put('crates_a', 22, 12); m.put('barrel_a', 22, 4); m.put('hay', 1, 7); m.put('xmas_tree', 21, 8);
  m.put('chest_steel', 2, 4, { obj: { chest: { items: { lamp_oil: 2, honey_cookie: 2 }, coins: 25 } } });
  m.set(11, 13, T.MAT); m.set(12, 13, T.MAT); m.exits.push({ r: [11 * 32, 13 * 32, 13 * 32, 14 * 32], to: 'forest', spawn: 'workshop_door' });
  const worker = (id, x, y, dir, script) => ({ id, sprite: 'KING', bossSprite: 'corrupted_elf_world', anim: 'corrupted_elf_world_idle', scale: 0.9, x, y, dir, script });
  return m.def({
    name: 'The Toy Workshop', music: 'workshop', ambient: 0.05, indoor: true, dark: false, spawns: { door: { x: 11, y: 12, dir: 'up' } },
    npcs: [
      { id: 'elfm', sprite: 'KING', bossSprite: 'elf_manager', anim: 'elf_manager_idle', scale: 0.7, x: 11, y: 5, dir: 'down', script: 'elf_intro', hideIf: g => g.flag('elf_defeated') },
      worker('w1', 8, 6, 'left', 'elf_worker_a'), worker('w2', 15, 6, 'right', 'elf_worker_b'), worker('w3', 8, 10, 'left', 'elf_worker_c'), worker('w4', 15, 10, 'right', 'elf_worker_a'),
    ],
    zones: [{ x: 2, y: 8, w: 20, h: 1, script: 'elf_intro', flag: 'elf_defeated' }],
    enter: [{ cond: g => g.flag('elf_defeated') && !g.flag('elf_done'), script: 'elf_after', flag: 'elf_done' }],
  });
};


/* ============================================================ CRYPT (lore + chest; optional, needs the Crypt Key from Father Ansel) */
MAPS.crypt = () => {
  const m = new MB(18, 12, T.STONE, 9); m.room(18, 12, T.STONE);
  for (let y = 2; y < 11; y++) for (let x = 1; x < 17; x++) { const q = (x * 7 + y * 13 + x * y) % 10; m.set(x, y, q < 6 ? T.STONE : q < 9 ? T.STONE2 : T.STONE3); }    // deterministic flagstone mix
  m.put('bookshelf_a', 3, 2, { obj: { script: 'crypt_records' } }); m.put('bookshelf_b', 14, 2, { obj: { script: 'crypt_names' } });
  m.put('table_long', 9, 5, { obj: { script: 'crypt_slab' } }); m.glows = []; [[6, 3, 0], [11, 3, 0], [5, 8, 8], [13, 8, -8]].forEach(([x, y, dx], k) => { m.put('candle_stand', x, y, { dx, id: 'candle_' + k, obj: { script: 'crypt_candle_' + k } }); if (Game.flag('candle_' + k)) m.glows.push({ x: px(x) + dx, y: py(y) - 30 }); });
  [[3, 5], [15, 5], [3, 9], [15, 9]].forEach(([x, y]) => m.put('grave_cross', x, y));
  m.put('barrel_a', 1, 4); m.put('crates_a', 16, 4); m.put('chest_gold', 15, 7, { obj: { chest: { items: { wizard_hat: 1, honey_cookie: 3, lamp_oil: 2 }, coins: 40 } } });
  m.set(8, 11, T.MAT); m.set(9, 11, T.MAT); m.exits.push({ r: [8 * 32, 11 * 32, 10 * 32, 12 * 32], to: 'village', spawn: 'door_church' });
  return m.def({ glows: m.glows, name: 'The Crypt', music: 'crypt', ambient: 0.03, indoor: true, dark: false, spawns: { door: { x: 8, y: 10, dir: 'up' } } });
};
