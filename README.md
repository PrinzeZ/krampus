# KRAMPUS: The Naughty List

A top-down pixel RPG with turn-based combat, set in a snowy taiga village. Two siblings visit their grandmother for Christmas. One angry letter to Santa later, one of them is taken by Krampus.

**Stack:** JavaScript + [Phaser 3](https://phaser.io) (vendored in `vendor/`). No build step, no npm install. Version 0.3.0.
**Creator:** Ibraheem Mohammed Basheer, Technical Team, FOSS Club TKMCE.
**Status:** playable end to end (about 20-30 minutes). This repository is the FOSS Club TKMCE's first open-source competition project: find bugs, fix them, polish, add features.

## Run it
```
sh start.sh          # or start.bat on Windows, or: python3 -m http.server 8000
```
Open http://localhost:8000. A web server is required; double-clicking `index.html` will not load assets.
GitHub Pages: Settings -> Pages -> Deploy from branch -> `main` / root. All paths are relative and `.nojekyll` is included.
Phones: open in landscape; an on-screen pad appears automatically.

## Controls
| Action | Keyboard | Gamepad | Phone |
|---|---|---|---|
| Move / run | Arrows or WASD / Shift | Stick or D-pad / X | Left stick / RUN |
| Talk / confirm | E, Space, Enter | A | A |
| Menu | Esc, I, Tab | Start / B | MENU |
| Phone | P | Y | phone button |
| Fullscreen / Mute | F / M | | on-screen buttons |

Keys are rebindable in Settings. Dev tools (2x speed, free flight): add `?dev=1` to the URL, then F6/F7/F8.

## Contributing
Read `CONTRIBUTING.md`, then pick a task from `docs/TASKS.md` (easy / medium / hard, each with reproduction steps and file pointers). Do not open duplicate issues for listed tasks.

## Project layout
```
index.html  start.sh  start.bat  package.json  manifest.webmanifest
vendor/    Phaser 3 and its licence
js/config.js, js/main.js
js/core/   state.js (save/load, inventory) audio.js menu.js (HTML menus) settings.js (input) devtools.js
js/data/   maps.js items.js (items, skills, enemies, quests) dialogue.js story_staging.js credits.js assets_manifest.js (generated)
js/scenes/ Preload Title Cutscene CharSelect UI World Battle Credits
assets/    art and audio    tools/ Python asset and test scripts    docs/ documentation
```
More: `docs/DESIGN.md` (as built), `docs/ASSETS.md`, `docs/TESTING.md`, `docs/LICENSING.md`, `docs/DESIGN_BIBLE.md` (original brief, historical).

## Tests
`tools/browser_tests/` holds headless-Chromium checks (needs `pip install playwright && playwright install chromium`, game served on :8000). See `tools/browser_tests/README.md`.

## Licence
Code: MIT (`LICENSE`). Art, story text and audio: CC BY 4.0 (`LICENSE-ASSETS.md`). Phaser: MIT (`vendor/PHASER_LICENSE.txt`). Everything may be edited and reused with credit. Details and provenance: `docs/LICENSING.md`.
