# Licensing map (read this before publishing)

This file says what is covered by which license and **what you still need to fill in**. It is a practical checklist, not legal advice.

## 1. What is licensed how

| Part | Files | License / status |
|---|---|---|
| Game source code | `js/`, `css/`, `index.html`, `tools/*.py`, start scripts | **MIT** - `LICENSE`. Change the copyright holder on line 3 of `LICENSE` to your name / studio. |
| Phaser 3 engine | `vendor/phaser.min.js` | **MIT**, (c) Richard Davey / Phaser Studio Inc. Must ship with `vendor/PHASER_LICENSE.txt` (already included). |
| Pixel art, portraits, props, tiles, icons, painted cinematics | `assets/actors, monsters, props, tiles, items, ui, cinematics, battle, icons` and the sources in `tools/source/` | **Not stated in the repo - YOU decide and write it below.** The art is cut from two concept/prop sheets (`tools/source/concept_sheet.png`, `props_sheet.png`). Whoever made those sheets holds the rights unless transferred. |
| Music and sound effects | `assets/audio/*.ogg, *.m4a` | Rendered by code (`tools/make_audio.py`) from original synthesis; no samples from other works. Same license as the code (MIT) unless you say otherwise. Replace with recordings if you want. |
| Story, dialogue, names | `js/data/dialogue.js`, `story_staging.js`, `items.js` | Original writing. Same license as the code unless you say otherwise. |
| Fonts | none bundled | The game uses fonts already on the player's device (Georgia / Trebuchet MS / fallbacks). No font files are shipped, so no font license applies. |
| Super-resolution model | not shipped | `build_from_sheet.py` can download the EDSR x4 model when *you* rebuild art (OpenCV `dnn_superres`). Check that model's license yourself before redistributing the model file; the game does not need it to run. |

## 2. Fill this in for the art (the one real gap)
Pick the line that is true and edit it here (and in `js/data/credits.js` -> `art`):

- [ ] I drew / painted the concept sheets myself -> I license them under: ______ (e.g. all rights reserved / CC BY 4.0 / CC BY-NC 4.0)
- [ ] The sheets were made with an AI image tool -> tool + date: ______; its terms say commercial use is: ______. (Some countries do not give copyright to purely AI-generated images, so you may not be able to stop others copying them. Say so honestly in the credits if you publish.)
- [ ] The sheets were made by another artist -> name + written permission: ______

Until this is filled in, treat the art as **"all rights reserved by the project owner"**: fine to play and share a link to, not fine for others to reuse. If you want others to reuse it, use CC BY 4.0 and say so here.

## 3. Publishing checklist
- [ ] `LICENSE` line 3 has the right name.
- [ ] Section 2 above is filled in and `credits.js` matches it.
- [ ] `vendor/PHASER_LICENSE.txt` is still in the repo.
- [ ] No other people's art, music, sound or fonts were added (CONTRIBUTING.md asks contributors for CC0 / CC-BY with credit; list any CC-BY items in `THIRD_PARTY_NOTICES.md`).
- [ ] If you add real music / voice recordings, add who made them and under what license to `THIRD_PARTY_NOTICES.md` and `credits.js`.
