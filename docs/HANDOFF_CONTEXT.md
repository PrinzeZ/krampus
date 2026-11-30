# HANDOFF CONTEXT: paste this into a new chat together with the ZIP

## Latest session (10) in one paragraph
Fixed the dialogue-box text layout (below the bow, centred; narration centred), made the phone/Android experience proper (pad hides under menus, single raised A during dialogue, first-tap fullscreen + landscape lock, wake-lock, audio unlock, install manifest + icons, `.nojekyll`), added text-speed and reduce-motion settings, moved credits/version into `js/data/credits.js`, rewrote README, added `docs/LICENSING.md` + `THIRD_PARTY_NOTICES.md`. All browser checks pass (see docs/STATUS.md "Session 10" for the exact list and what is still open: real-device tests, art provenance to fill in, hand-drawn NPC side art, real audio).
Where the owner edits things: credits -> `js/data/credits.js`; copyright holder -> `LICENSE` line 3; art/audio provenance -> `docs/LICENSING.md` section 2.

## What this is
KRAMPUS: The Naughty List. A top-down pixel RPG in the browser: JavaScript + Phaser 3 (vendored in /vendor, no build step).
Real-time exploration, turn-based Pokemon-style battles, manual save only, loot + coins, no crafting. (Concept sheet said "Pygame": wrong, engine is Phaser 3.)
Run: `./start.sh` (or `start.bat`) -> http://localhost:8000 (needs the local server). F = fullscreen, M = mute.

## User's standing rules (IMPORTANT)
1. ALWAYS deliver the ZIP (to /mnt/user-data/outputs + present_files) BEFORE tokens run out; re-package after every step; mention what is left.
2. Use the user's two sprite sheets (the props/terrain sheet and the character/monster/UI sheet). Never block-shape CSS-looking art; must look hand-made, correct proportions (people SHORTER than trees, signs, doors), sharp, cinematic.
3. Things must visibly move and be shown in-world (NPCs wander/pace, abduction shown top-down + cutscene, snow blowing in).
4. Combat = turn-based with swing animations and sprite attack frames (done).
5. The uploaded ZIP has repeatedly been MISSING the previous session's edits: grep for the features listed below before assuming they exist. Canary greps: `grep -c "const SIDE" js/data/items.js` (1), `ls js/data/battle_frames.js assets/battle`, `grep -c readiness js/data/dialogue.js` (>0), `grep -c camp_village js/data/dialogue.js` (>0), `grep -c poseHero js/scenes/Battle.js` (>0), `ls js/core/settings.js`, `grep -c ICE3 js/data/tiles.js` (1), `ls tools/reward_balance.py`, `grep -c justClosed js/scenes/World.js` (>0).
6. The user wants a context summary at the end of each session (this file).

## Story flow (all implemented)
Title -> prologue -> char select (Nora/older sister or Theo/younger brother) -> arrive at Grandma Agda's -> write letter (sibling swaps it: staged cutscene) -> attic envelope -> post it -> bed -> night abduction (window bursts, Krampus carries sibling out, snow spills in) -> wake, lantern from Grandma -> guard opens the north gate -> Taiga (dark, lantern radius, 4 enemy types) -> bakery key (steel chest) -> Gingerbread King (bakery) -> king_after (scarf + Naughty List) -> Krampus intro/fight (same room) -> krampus_after -> ending cutscene -> credits.
Optional (do before the King, they're not gated by the ending): Priest Ansel gives Crypt Key -> church door -> Crypt (lore + chest). Marek (baker in taiga) gives cookies. East of the taiga trail: Frozen Lake -> Flodur boss -> Workshop Key -> forest cabin -> Toy Workshop -> Elf Manager boss (summons Overworked Elves).
Secrets: phone search "FOSS" (Glop Hat), ring the village bell 5x, forest glade direction rhyme (up,up,left,right,down,down in the glade at x6-10,y22-26).

## Code map (/js)
- config.js: HEROES, display/zoom (`baseZoom()`, the 440), fullscreen. core/state.js (Game: save/load, stats, inv, flags, journal), core/audio.js (synth music/SFX), core/menu.js (DOM menus).
- data/maps.js: map builders `MAPS.<id>()` using `MB` helper (put props by tile, doorExit locks, npcs, zones, enter scripts). Maps: village, house_main, attic, shop, forest, bakery, lake, workshop, crypt.
- data/dialogue.js (SCRIPTS: dialogue steps, see header comment), data/story_staging.js (staged cutscenes with moving actors), data/items.js (ITEMS, SKILLS, ENEMIES, QUESTS, JOURNAL), houses.js/props.js/tiles.js, assets_manifest.js (generated).
- scenes/: Preload, Title, CharSelect, Cutscene, World (exploration, events, `runScript`, `leaveTo`), Battle (menus, `swing`, `slashFx`, foeAct, summon, rage), UI (HUD, dialogue box, script interpreter), Credits.
- Side quests: `SIDE` in data/items.js (name, maps, text(G), ready(G)); flags `sq_<id>` / `sq_<id>_done`; givers + rewards in dialogue.js (`sqOffer`, `sqDone`); `Game.kills(id)`, `Game.objective()` (state.js) builds the HUD/journal text: optional-area goal, main quest, then side quests. `readiness(G, lvl)` (dialogue.js) is the pre-boss "still undone" prompt before the King and Krampus.
- Save points: bonfires/stoves with `obj: { script: 'camp_*' }` (village, taiga x2, lake, workshop, bakery) + Grandma's hearth. Script `camp()` = Rest and save / Rest only / Leave.
- Battle poses: tools/gen_attack_frames.py -> assets/battle/<name>_atk.png (5 frames: idle, wind-up, strike, recover, hurt) + js/data/battle_frames.js. Battle.js `poseHero` / `poseFoe`. Frames are nearest-neighbour squash/lean transforms of the existing sprites, NOT hand-drawn.
- /tools (Python, PIL/numpy/scipy): build_from_sheet.py (cuts sprites from the sheets; `SC = 0.75` = character scale), build_houses.py, gen_ground.py (snow/path/ice/splatter tiles; run AFTER build_from_sheet), gen_tiles.py, sheet_cut.py, balance_sim.py (boss win-rate model), tools/source/ = original sheets.
- Quick test hook in the browser console: `__game`, `Game.newGame('sister')`, `Game.setFlag('x')`, `__game.scene.start('World',{map:'crypt',spawn:'door'})`.

## Verified (headless Chromium, software GL, 1280x720, scripted keys; NOT hand-played)
Full chain to the forest gate; save slot write; lake/Flodur/key; workshop/Elf Manager/summon; priest key -> crypt; King -> Krampus -> rage -> ending; swing animation + damage; attack-frame poses (hero 0/1/3/4 and foe 2/3/4 frames seen in a live battle, Krampus recoil frame screenshot); 4 side quests end to end (Cookie Cutter, Pavel's Parcels, Marek's Recipe, Ansel's Candles); objectives in lake/workshop/crypt; camp objects in village, taiga x2, lake, workshop, bakery; readiness prompt before the King (Prepare first returns to the forest) and Krampus; save slot stores kills + side-quest flags. Zero console errors.

## Added in the latest sessions (all verified headless, zero console errors)
- js/core/settings.js: `Settings` (volume master/music/sfx, key rebinding, touch mode; localStorage `krampus_settings`) and `Ctl` (turns rebinding, gamepad and touch into synthetic native key events, so every scene works unchanged). Settings tab in the menu and on the title screen. Gamepad: stick/D-pad move, A talk, B back/menu, Start menu, Y phone, X/trigger run; the pad also navigates DOM menus. Touch: joystick + A/Menu/Phone/Run (Auto/On/Off).
- World.js: `justClosed` guard so the Esc that closes a menu does not re-open it.
- Tiles (tools/gen_ground.py, run AFTER build_from_sheet.py): stone floor ids 42-44 (crypt), ice variants 45-46, ice->snow shoreline autotile ids 48+mask (tileset row 3); `renderGrid` in World.js picks them. tiles.js has ICES / STONES.
- Rewards: tools/reward_balance.py; side-quest rewards trimmed (total ~95 XP, 215 coins). Keep dialogue.js `sqDone` lines in sync with NEW in that script.
- Phone: 13 more searches (whole-word matching in menu.js `doSearch`) and 3 side-quest completion messages.

## Known gaps / what's left (priority order)
1. HAND-PLAY end to end: walk speed, interaction reach, zoom, boss feel (balance was only simulated: tools/balance_sim.py).
2. Real art to replace fakes: 4-dir x 4-frame walk sheets (back/side views are synthesized), sharper portraits (they're super-resolved from ~27px sprites), 1920x1080 cinematics, clean ground tiles + shoreline/edge tiles for ice, bakery/church/post-office exteriors, battle backdrops (procedural + pines), missing icons (some hats).
3. On-screen Mother/Stepfather scene after the ending (currently only a Mom text in dialogue/phone).
4. Real music/SFX (all synthesized, never listened to). Volume, rebinding, gamepad and touch are DONE in code but only tested with simulated input: try a real pad and phone.
5. Attack frames are generated transforms; hand-drawn wind-up/strike frames for the hero, King, Elf Manager, Flodur and Krampus would look much better.
6. More side quests/phone searches (4 side quests + 7 save points exist now). Rewards were not balance-simulated.
7. Side-quest NPCs only react to the quest when talked to; no quest markers on the map.
8. Not checked on a real monitor: sharpness at 1080p/4K, F-fullscreen button.
