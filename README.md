# KRAMPUS: The Naughty List

A top-down, turn-based-combat RPG set in a snowy taiga village. Two siblings visit their grandmother for Christmas. One angry letter to Santa later, one of them is taken by Krampus.

**Stack:** JavaScript + [Phaser 3](https://phaser.io) (vendored in `vendor/`, MIT). No build step, no npm install. Version 0.3.0.

## Play it
**Locally**
```
./start.sh            # or start.bat on Windows, or: python3 -m http.server 8000
```
Then open http://localhost:8000 (a web server is required; opening index.html by double-click will not load assets).

**On GitHub Pages (works on phones too)**
1. Push this folder to a GitHub repo (the ZIP is ~26 MB, well under GitHub's limits).
2. Repo → *Settings → Pages → Build and deployment → Deploy from a branch → `main` / root*.
3. Open `https://<your-name>.github.io/<repo>/` on your computer or phone. All asset paths are relative, so a sub-folder URL works; `.nojekyll` is included so nothing is filtered.

**On a phone (Android / iPhone)**: open the page in **landscape**. The first tap goes fullscreen and locks landscape (Android Chrome). The on-screen pad appears automatically: left stick to walk, **RUN**, **☎** phone, **MENU**, and the big **A** to talk / confirm. Menus, battles and cutscenes are tap-driven (tap the screen or the choices). For the full-screen app experience use the browser menu → *Add to Home screen / Install app* (iPhone: Share → *Add to Home Screen*; iPhone Safari has no fullscreen API, so installing is the way to hide the bars). Portrait shows a "turn your phone" notice.

## Controls
| Action | Keyboard | Gamepad | Phone |
|---|---|---|---|
| Move / run | Arrows or WASD / hold Shift | Stick or D-pad / X or trigger | Left stick / RUN |
| Talk / examine / confirm | E, Space, Enter (or click) | A | A (or tap the screen) |
| Menu (backpack, gear, journal, phone, save) | Esc, I or Tab | Start / B | MENU |
| Phone | P | Y | ☎ |
| Fullscreen / Mute | F / M | | ⛶ and 🔊 buttons |
| Battle menus | Arrows + Enter, Esc to go back | D-pad + A / B | Tap the options |

Keyboard keys are rebindable in **Settings** (title screen or pause menu). Settings also has text speed, a *reduce screen shake & flashes* option, volume sliders and touch-pad mode (Auto / On / Off).

## What's in this build (vertical slice, ~20-30 min)
Main menu (attic) → illustrated prologue → character select (Nora or Theo) → village → Grandma's house → write the letter → attic envelope → post it → night cinematic (Krampus) → wake up → lantern → guard's gate → dark taiga (lantern radius, roaming Gingerbread Men, chests, secrets) → key → bakery → **Gingerbread King** boss → Krampus → reunion → eight-panel ending → credits.

Also: turn-based battles (Attack/Skill/Item/Guard/Run, stun/chill, charge warnings, summons), level-ups, backpack (8 slots) + equipment (weapon, lantern, cosmetic hat), coins + shop, journal, phone with messages and web search, **manual save only** (3 slots, at save points such as Grandma's hearth), music and sound effects rendered by code.

### Secrets
Phone search "FOSS" · ring the village bell 5 times · the old rhyme (journal) + the glade in the taiga. Find them yourself.

## Display
The canvas renders at your screen's real resolution (capped at 2x device pixels for phones) with an **integer world zoom** chosen from the window height (`baseZoom()` in `js/config.js`), so pixels stay square and sharp. UI, battle and cutscenes are laid out in a 960x540 design space scaled to fit. Dialogue text is a little larger on touch devices.

## Credits, license, attribution - where to change things
| What | Where |
|---|---|
| Names / art / audio lines in the in-game Credits roll, version string | **`js/data/credits.js`** (`CREDITS`, `GAME_VERSION`) |
| Copyright holder of the code | **`LICENSE`**, line 3 (`Copyright (c) 2026 ...`) |
| Who made the art, music, fonts and under what terms; third-party notices | **`docs/LICENSING.md`** and **`THIRD_PARTY_NOTICES.md`** |
| Phaser's own license (must ship with the game) | `vendor/PHASER_LICENSE.txt` (leave as is) |
| App name, icon and colours when installed on a phone | `manifest.webmanifest`, `assets/icons/` |
| Page title / description | `index.html` |

**License summary:** the source code is MIT (see `LICENSE`). Art, audio and writing are covered separately in `docs/LICENSING.md`; read it and fill in the provenance lines before you publish.

## Art pipeline (important)
All characters, monsters, bosses, props, item icons, tiles and cinematics are **cut out of `tools/source/concept_sheet.png`** by `python3 tools/build_from_sheet.py` (needs `pillow numpy scipy`). Art stays at the sheet's native pixel size and the world camera renders it at an integer **2x zoom**, so every sprite shares one pixel scale (a pine is ~2x a person; a cabin is a building). To use better art, drop PNGs into `assets/<folder>/` with the same names, or adjust the script. See `docs/ASSET_REQUESTS.md` for what's still synthesised or painted-to-match.

## Project layout
```
index.html  start.sh/.bat  package.json
vendor/phaser.min.js           css/style.css (DOM menus)
js/config.js                   constants, heroes
js/main.js                     boot, canvas scaling, fullscreen, audio unlock, wake-lock, reduce-motion hook
js/data/   tiles.js props.js (collision footprints)  maps.js (all maps: props, npcs, exits, zones)
           items.js (items/skills/enemies/quests/journal)  dialogue.js (scripts, phone)
           story_staging.js (staged beats: characters walk/turn, cutscene panels)  assets_manifest.js (generated)
js/core/   state.js  audio.js  menu.js (HTML menus)  settings.js (settings + keyboard/gamepad/touch input)
js/data/credits.js             <- EDIT THIS: in-game credits + version
js/scenes/ Preload Title Cutscene CharSelect UI World Battle Credits
assets/    actors/ monsters/ props/ tiles/ items/ ui/ cinematics/ audio/ icons/   (generated from the sheets)
manifest.webmanifest           installable-app metadata (Add to Home Screen)
tools/     build_from_sheet.py  sheet_cut.py  gen_tiles.py  source/concept_sheet.png
docs/      DESIGN.md  ASSETS.md  ASSET_REQUESTS.md  ISSUES.md  LICENSING.md  STATUS.md  TESTING.md  HANDOFF_CONTEXT.md  brief/
```

## Where to add content
- **New enemy / item / skill:** `js/data/items.js`
- **New dialogue or quest step:** `js/data/dialogue.js` (script step reference at top of file) + `QUESTS` in items.js
- **New map:** a function in `js/data/maps.js` (tile coords; exits, objects, npcs, enemies, zones)
- **Replace art:** drop PNGs into `assets/` with the same names/frame sizes (see docs/ASSETS.md)

## Testing
`tools/browser_tests/` has headless-Chromium checks (combat bot, ending flow, phone/gamepad/dialogue layout, install manifest). See `tools/browser_tests/README.md` and `docs/TESTING.md`. Hand-play on a real phone is still the final check.

## Known limitations
See `docs/ISSUES.md` and `docs/STATUS.md`. Back views / side walk rows for NPCs are derived from front poses; audio is synthesised; there is no offline mode (the game needs the web server, not a service worker).

## Contributing
See `CONTRIBUTING.md`. By contributing you agree your code is MIT and that art you submit is yours or CC0/CC-BY with credit.
