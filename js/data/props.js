/* Collision footprints [w,h] in px at a sprite's bottom-centre. Value types: array | function(w,h) | 'full' (whole sprite) | 'none'.
 * Unlisted props get a 70%-wide, 10px-deep footprint. */
const fw = (f, d) => (w) => [Math.round(w * f), d];
const FOOT = {
  pine_a: () => [12, 10], pine_b: () => [10, 10], pine_c: () => [10, 10], pine_small: () => [8, 8], dead_big: () => [12, 10], sapling: () => [6, 6],
  cabin: 'full', cabin_side: 'full', house_small: 'full', house_inn: 'full', house_hall: 'full', house_shed: 'full', door_a: 'none', door_b: 'none', grave_cross: () => [12, 8],
  well_roof: fw(.7, 20), well_open: fw(.7, 20), well_stone: fw(.7, 20), iron_gate: fw(.85, 10), fence_a: fw(.95, 8), fence_b: fw(.95, 8), fence_c: fw(.95, 8), stone_wall: fw(.95, 10), fence_posts: fw(.95, 8),
  lamp_tall: () => [8, 6], lamp_double: () => [8, 6], lamp_curved: () => [8, 6], banner: () => [6, 6], bell_post: fw(.85, 8), postbox: () => [16, 8],
  notice_board: fw(.8, 10), sign_stand_a: fw(.8, 8), sign_stand_b: fw(.8, 8), sign_stand_c: fw(.8, 8),
  barrel_a: fw(.8, 10), barrel_small_a: fw(.8, 8), barrel_small_b: fw(.8, 8), crates_a: fw(.75, 12), crates_b: fw(.75, 12), parcel: fw(.8, 10),
  chest_wood: fw(.85, 10), chest_iron: fw(.85, 10), chest_steel: fw(.85, 10), chest_gold: fw(.85, 10), chest_wood_open: fw(.85, 10), chest_iron_open: fw(.85, 10), chest_steel_open: fw(.85, 10), chest_gold_open: fw(.85, 10), trunk: fw(.85, 12),
  bookshelf_a: fw(.85, 16), bookshelf_b: fw(.85, 16), fireplace: fw(.85, 20), clock: fw(.8, 10), bed_red: fw(.9, 22), bed_single: () => [30, 34], desk: () => [54, 18], desk_small: fw(.9, 12), table_small: fw(.9, 12),
  table_chairs: () => [60, 22], table_long: () => [70, 22], bench_wood: fw(.9, 10), globe: fw(.6, 8), candle_stand: fw(.5, 8), xmas_tree: () => [20, 12], oven: () => [36, 16], throne: () => [34, 16], candy_cane: () => [8, 6],
  hay: fw(.7, 12), bonfire: fw(.6, 10), snowman: fw(.55, 10), cart: fw(.85, 14), clothesline: () => [8, 6], barrel_potion_a: () => [16, 12], barrel_potion_b: () => [16, 12], stand_a: () => [18, 10], plant: () => [18, 10],
  bush_berry: fw(.8, 10), bush_small: fw(.8, 10), bush_red: fw(.8, 10), bush_c: fw(.8, 10), rock_big: fw(.85, 18), stump_a: fw(.7, 12), stump_b: fw(.7, 12), log_a: fw(.85, 10), log_b: fw(.85, 10),
  pot_flower: fw(.7, 8), pot_poinsettia: fw(.7, 8), pot_holly: fw(.7, 8), wreath_pot: fw(.7, 8), vase_a: fw(.7, 8), vase_b: fw(.7, 8), crates_c: fw(.75, 12), boxes: () => [32, 14], throne2: () => [34, 16],
  ladder: 'none', rug_red: 'none', paper: 'none', planks: 'none', sled: 'none', snow_pile_a: 'none', snow_pile_b: 'none', snow_mound_a: 'none', snow_mound_b: 'none', snow_mound_c: 'none', snow_mound_d: 'none',
  window_lit: 'none', window_lit_b: 'none', window_lit_big: 'none', window_dark: 'none', window_dark_b: 'none', window_dark_c: 'none', window_wide: 'none',
  lantern_hang: 'none', lantern_bracket: 'none', lantern_a: 'none', lantern_b: 'none', lantern_c: 'none', sign_bread: 'none', sign_hammer: 'none', sign_cafe: 'none', sign_bed: 'none', sign_potion: 'none', sign_book: 'none', sign_arrow: 'none',
  books_a: 'none', books_b: 'none', book_open: 'none', scroll_a: 'none', inkwell: 'none', quill_ink: 'none', candle_a: 'none', candle_b: 'none', bucket: 'none', bell: 'none', rope: 'none',
};
function footOf(key, w, h) {
  const f = FOOT[key]; if (f === 'none') return null; if (f === 'full') return [w - 8, h - 14]; if (typeof f === 'function') return f(w, h); if (f) return f; return [Math.round(w * 0.7), 10];
}
