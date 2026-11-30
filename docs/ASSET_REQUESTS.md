# Asset requests (what would make this look *fully* hand-made)

Everything in the game now comes from `tools/source/concept_sheet.png` via `tools/build_from_sheet.py`, except the items listed under "painted to match" below. The sheet is low-resolution reference art, so these are the gaps — send any of them as PNGs (same filenames are fine) and the build script / loader will pick them up.

## Highest value
1. **Real walk sheets** for Nora, Theo, their "alternate sibling" versions, Grandma and the 9 NPCs: 4 directions × 4 frames, ideally 32×48 or similar. The sheet only has front/three-quarter poses, so back views are synthesised (hair mass), side views are the three-quarter pose, and the walk cycle is a leg-shuffle. These are the most noticeable "not hand-drawn" tells.
2. **Cinematic illustrations at 1920×1080** (the four samples are ~330 px wide, so zooms get soft). Also wanted: the *letter-swap* close-up (sibling's hand over the letter), Krampus in the bedroom doorway, the empty bed with the open window, and the ending shot.
3. **Ground tiles**: clean seamless snow, packed-snow path, wooden floor, log wall, plus **edge/transition tiles** for snow↔path (the ground is currently painted procedurally in the sheet's palette).

## Props missing from the sheet (currently painted to match, in `build_painted()`)
lamp post, postbox, bell post, wall ladder, stove, shop counter, chests (closed/open), attic trunk, crates, sign board, throne, oven, candy-cane post, letter-on-desk. Also exteriors: **gingerbread bakery**, church, post office (the log cabin is reused and tinted).

## Smaller
- Item icons: mitten, scarf, ginger crumbs, sugar shard, the three hats (frost cap, glop hat, gingerbread crown) and 18×11 hat overlays for the sprites.
- Battle backdrops (forest clearing, bakery interior). Currently a gradient + your pine sprites.
- UI frame art (dialogue box / menu 9-slice). UI is drawn in code/CSS in the sheet's dark-red style.
- Music + SFX (the game ships procedural placeholders), or tell me which CC0 packs you want.

## Still wanted after the second sheet
- Modular **building facades/roofs** are on the sheet but houses still use the first sheet's single log cabin; assembling bigger inns/churches from the roof/wall/door pieces is not done.
- Higher-resolution originals of the cinematics (the build super-resolves the ~330px samples) and a close-up for the letter swap.
- Real walk sheets (4 directions x 4 frames) for all characters; back/side views are still synthesised.
- Postbox, stove, oven, throne, candy-cane post and the gingerbread-bakery exterior (currently painted/tinted placeholders).
