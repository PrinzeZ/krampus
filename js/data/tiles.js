/* Ground tiles only (32x32, from the concept sheet). Everything tall — trees, houses, furniture — is a prop sprite. */
const T = { SNOW: 0, SNOW2: 1, SNOW3: 2, SNOW4: 3, PATH: 4, FLOOR: 6, FLOOR_DARK: 7, WALL: 8, WALL_WIN: 9, FLOOR_ATTIC: 10, CANDY: 11, GINGER_WALL: 12, MAT: 13, RUG: 14, HOOF: 15, ICE: 40, ICE2: 41, STONE: 42, STONE2: 43, STONE3: 44, ICE3: 45, ICE4: 46 };
const ICES = [T.ICE, T.ICE2, T.ICE3, T.ICE4];       // frozen-lake tiles: shoreline edge variants live in tileset row 3 (id 48 + mask)
const STONES = [T.STONE, T.STONE2, T.STONE3];
const BLOCKING = new Set([T.WALL, T.WALL_WIN, T.GINGER_WALL]);
const SNOWS = [T.SNOW, T.SNOW2, T.SNOW3, T.SNOW4];
