# STATUS / what's left (handoff)

## Session 10 - dialogue UI fix, phone/Android pass, settings, credits + licensing
Fixed / added (all verified by running the game in headless Chromium; see tools/browser_tests/input_checks.py):
- DIALOGUE BOX: text used to hug the top of the window and the bow's ribbons overlapped the first line; narration (no speaker) started at the left edge. Now: the text zone starts below the bow (`bow` per theme in UI.js `themes`),
  text is vertically centred in the clear zone, narration is centred, text is pre-wrapped (no word-jumping while typing), the "more" arrow moved off the snow. `caption()` uses the same maths.
  Layout test: every combination (speech/narration x winter/dark x short/long) stays inside the window and clear of the bow.
- PHONE: pad hides while an HTML menu is open (it covered the menu); during dialogue only a raised A button shows (the pad covered the text box); choices are bigger tap targets;
  joystick touch area enlarged; first tap goes fullscreen + landscape lock (Android); screen wake-lock; audio unlock also on pointerup/touchend and resumes after tab switch; dialogue text slightly larger on touch devices.
- INSTALLABLE: manifest.webmanifest + icons (assets/icons/), apple-touch-icon, favicon, `.nojekyll` for GitHub Pages.
- SETTINGS: text speed (slow/normal/fast/instant) and "screen shake & flashes" (reduce motion) added to Settings; both persisted.
- CREDITS: single config file js/data/credits.js (author, contributors, art/audio lines, version). The old placeholder line "You (and the people who contribute)" is gone.
- DOCS: README rewritten (GitHub Pages + phone instructions, where to edit credits/license), docs/LICENSING.md (art provenance still to be filled in by the owner), THIRD_PARTY_NOTICES.md.
- Removed a stray pyoxipng wheel from the project root.

### Still NOT done / not verifiable here
- Real-device checks: an actual Android phone (touch feel, fullscreen/orientation lock behaviour per browser, notch/safe areas), iPhone Safari (no fullscreen API; installing to Home Screen is the workaround), a controller and a 4K monitor.
- Hand-play for feel (walk speed, interaction reach, fight difficulty) and listening to the generated audio.
- Hand-drawn NPC side/back walk art and attack frames; real recorded music/voice.
- docs/LICENSING.md section 2 (who made the art, under what terms) must be filled in by the owner; set the copyright holder in LICENSE and your name in js/data/credits.js.
- No auto-save (design choice: manual save at save points). On a phone the browser can kill the tab; consider an "auto-save on leaving a map" slot if players complain.
- No service worker / offline mode (26 MB of assets). All 8 cinematics (1920x1080) are decoded at load, which could stress very old phones.

## Session 9b - download size 40.5 MB -> ~26 MB
- The 8 ending cinematics (assets/cinematics/cine_*) are now JPEG q93, 4:4:4, still 1920x1080 (was PNG, 16.6 MB -> ~4.2 MB). Preload.js loads cine_* as .jpg and title_* as .png.
  The original PNGs are NOT kept in the zip; if you want lossless masters, regenerate/keep them outside the repo.
- All other PNGs (354 + tools/source) recompressed LOSSLESSLY with oxipng; pixel data verified identical. Audio, sprites, tiles, UI untouched.
- FOUND + FIXED an old bug: cine_wintervale_dawn, cine_family and cine_grandma_hug were never in assets_manifest.js, so those three ending panels were
  never loaded (blank/missing texture). They are registered now and verified loading at 1920x1080; the ending still reaches the credits with no errors.
- Further size options if ever needed: re-encode audio (ogg + m4a both ship, 7.5 MB), drop tools/source (7 MB, only needed to regenerate art).

## Session 9 - verification pass after the session 8 UI.js / art changes (headless Chromium, software GL)
Verified by actually running the game:
- Combat bot re-run (640x360 viewport, after the UI.js change): WON all four - Krampus L6 (34 HP left), Krampus L7 (41), Flodur L3 (42), Gingerbread King L5 (33).
  Guard / charge-warning turns ran in every fight; zero console or page errors.
- tools/browser_tests/input_checks.py (NEW): phone landscape pad visible + joystick drag moves player + A button advances dialogue;
  phone portrait shows "turn your phone"; fake gamepad: stick moves player, A advances dialogue, Start opens menu;
  dialogue portrait visible in BOTH the winter and the dark (post-letter) theme; dark portrait frame centre is transparent. Result: 10/10 PASS, no page errors (movement checks use a loose >8px threshold because the sandbox is slow).
- Dark + winter dialogue screenshots reviewed by eye: Krampus's portrait is clearly visible in both frames.
- NPC side-view art reviewed IN ENGINE (all 10 NPC sheets, 4 directions each): the generated left/right rows read as a mild 3/4 turn
  (narrower body, head nudged toward the facing side, one eye). Grandma reads best; stepfather/guard/merchant are subtle and still look close to front-facing.
  They are a stand-in, clearly better than a copied front view, NOT real profile art.
Test-harness notes: set story flags BEFORE starting World (otherwise the intro cutscene locks the player and movement checks fail);
software GL at 2x DPR drops to ~3 fps, so run phone checks at DPR 1 (the game itself scales fine, see Session 7).

### Still NOT done / not verifiable here
- Hand-drawn NPC side/back walk art (Mom, Dan, Grandma, baker, guard, merchant, postman, priest, villagers). Current rows are derived from the front frames.
- Real hardware: an actual phone (touch feel, safe areas, notch), a real controller, a real 4K monitor, and listening to the audio (synthesised, never heard by a human).
- Hand-play for feel: sandbox runs ~3-18 fps so walk speed, interaction reach, fight difficulty and animation smoothness could not be judged.
- Real recorded music / voice (current tracks are code-rendered). Drop same-named files into assets/audio/ to replace them.
- Dark dialogue theme: the frame art's top edge is ragged/semi-transparent so snow shows between frame and text on some lines (readable, a polish item).

## Session 8
- FIXED: dark (post-letter) dialogue theme hid the speaker portrait (frame art had an opaque centre). tools/fix_postmail_portrait_frame.py cuts it out;
  UI.js now lays out each theme's portrait frame by its own measured aspect/window (themes.*.pf_*). Checked in game screenshots (winter + dark).
- FIXED: Krampus portrait too dark: tools/lift_krampus_portrait.py (character only, backdrop untouched; pristine copy in tools/source/).
- NPC left/right walk rows regenerated for mother, stepfather, baker, guard, merchant, postman, priest, villager_a/b (tools/gen_npc_dirs.py);
  Grandma's front row, side rows and grey back-of-head rebuilt. These are DERIVED from the front sprites (not hand-drawn); in-game screenshot of them not reviewed.
- Ending flow re-run: reaches credits, no errors (640x360 viewport; the 1280x720 run was too slow in the sandbox).
- NOT re-run after the UI.js change: combat bot, phone/gamepad checks.
- Still open: hand-drawn NPC side art, real hardware tests (phone, pad, 4K), listening to audio, hand-play feel, real recordings.


## Session 7 - first real browser verification (headless Chromium, software GL)
Verified by actually running the game (scripts in tools/browser_tests/):
- Boots with zero console/page errors; all 32 SFX files decode; title -> new game -> intro -> village.
- Combat: bot fought all four bosses with the new charge/Guard/brace AI and WON at the intended levels (Krampus L6 won with 20 HP left,
  L7 with 34; Flodur L3; King L5). Charge warning, Guard and stun-breaks-charge ran with no errors.
- Ending: reunion -> confession -> Grandma -> 8-panel ending -> credits, no errors, `ending_done` set.
- Scaling: canvas = device pixels and integer zoom at 1920x1080 (2x), 3840x2160 (4x) and 1080p@2x DPR (4x); text resolution scales.
- Phone: landscape shows the pad (joystick, RUN, phone, MENU, A); portrait shows the "turn your phone" overlay; joystick drag moves the player.
- Gamepad (simulated pad object): stick moves the player, A -> Enter, Start -> Escape opens the menu.
Fixed this session: dialogue camera now lifts the subject above the dialogue box for every conversation (not just Krampus);
per-tile snow shading toned down (it showed as square patches); "F8 DEV TOOLS" hint hidden unless ?dev=1; end-of-game objective text.
Corrections to older notes: all item icons exist (no missing icons); both heroes and the siblings already have real 4-direction walk cycles.
### Still NOT done / not verifiable here
- NPC side/back walk art: Mom, Dan, Grandma, baker, guard, villagers etc. reuse their front view for left/right (needs real sprites).
- Real hardware: an actual phone, a real controller, a real 4K monitor, and listening to the audio (it is synthesised, never heard by a human).
- Hand-play for feel: the sandbox runs ~7-18 fps so timings/animation smoothness could not be judged.
- Krampus's post-letter portrait is very dark; the dark dialogue theme was not re-screenshotted.
- Real recorded music/voice (current tracks are code-rendered).


## Session 6 (this checkpoint) - what changed, honestly
**Nothing in this session was run in a browser** (the build sandbox has no browser). Every JS file passes `node --check`; the foe AI
and charge/guard flow were unit-tested in node with stubs; the audio was measured numerically (levels, loop seams) but never listened to.
- Combat: telegraphed heavy attacks ("!" + [CHARGING!], no damage on the wind-up turn, hit x2.0 next turn), Guard command (half damage, +2 MP),
  stun breaks a charge, bosses brace (half damage, max twice) when hurt, foe AI: finishes a hurt hero with an instant move, doesn't re-chill, avoids repeating itself.
  Rebalanced with `tools/balance_sim.py` (rewritten; models all of it). Intended levels unchanged: Flodur ~3, King/Elf ~4-5, Krampus ~5-6.
- Ending: reunion rewritten (the sibling confesses the altered letter, Dan/Mom/Dad resolved, Grandma walks up the road), 8-panel ending
  (dawn, reunion, family, Grandma hug, new letter, empty envelope, "Merry Christmas"), credits updated. Uses `cine_*` art already in assets.
- Audio: `tools/make_audio.py` renders 12 loops + 32 SFX (ogg + m4a, ~7.5 MB) into assets/audio/; `audio.js` loads them (synth fallback). New SFX hooked up: swing, hurt, guard, charge, chill, stun, summon, levelup, pickup, unlock, chest, save, quest.
- Controls: portrait guard, safe areas, no pinch/scroll, touch pad hidden in battle/cutscenes, padded battle tap targets, on-screen Back/Skip,
  controller connect toast, rumble/vibration, fullscreen webkit fallback + landscape lock.
- World: blue "◆" story marker over the NPC to talk to next (existing "!"/"?" side-quest markers kept), contextual prompt ("E Talk" / "A Examine"),
  ground decals (stones, twigs, tufts, footprints, ice cracks) and faint per-tile tint variation.
- Resolution: re-fit on visualViewport / DPR change; cinematics use smooth filtering; `tools/resolution_check.py` for screenshots.
- Cleanup (earlier): changelog .md files removed, F6/F7/F8 dev panel only with `?dev=1`.
### Still NOT done
- Real directional walk art (back/side frames are still synthesised), redrawn portraits (Krampus's post-letter portrait is very dark), icon set gaps.
- Nobody has played any of this. See docs/TESTING.md.


Run: `./start.sh` (or `start.bat`) -> http://localhost:8000  (F = fullscreen, M = mute)

## Verified (headless Chromium, scripted input, 1280x720)
Title -> prologue -> char select -> letter swap -> attic -> postbox -> night abduction -> wake -> lantern -> forest gate,
battles, shop, save/load, bakery key door, Gingerbread King, ending -> credits.

## NOT verified
- Nobody has hand-played it; mid-cutscene odd inputs untested.
- Real-monitor sharpness at 1080p/4K and the F fullscreen button (only screenshots in software GL).
- Audio (synthesised in code, never listened to). Balance (King tuned for ~lv 3-4).
- Re-run of the whole flow from a fresh Title after the last super-resolution + zoom-cap (1.4) change; only the
  story chain to the forest gate and the ending->credits path were re-run.

## Still to do (priority order)
1. Play it by hand end to end; fix feel issues (walk speed, interaction reach, camera zoom).
2. Face/portrait clarity: super-resolved portraits are smoother but still from ~27px sprites. Need real portraits or
   the 1920x1080 cinematics (see docs/ASSET_REQUESTS.md).
3. Replace synthesised walk cycles (back/side views are faked) with real 4dir x 4frame sheets.
4. Use the props sheet fully: modular houses/inns/church from roof+wall+window+door pieces (houses still reuse one log cabin);
   windows glowing, lamps, signs, crates/chests everywhere they belong.
5. Ground: replace procedural snow/path/floor with clean tiles + edge/transition tiles.
6. Abduction scene in top-down: add more polish (snow drift accumulating, wind sfx, door slam).
7. Missing content: an on-screen Mother/Stepfather scene (Mom only texts the phone; she appears in dialogue after the Krampus fight).
8. Missing icons: mitten, scarf, ginger crumbs, sugar shard, hats (frost cap, glop hat, gingerbread crown).
9. Battle backdrops are procedural + pines; replace with painted art.
10. Real music + SFX.
11. Tune: character scale `SC = 0.75` in tools/build_from_sheet.py; view size `440` in baseZoom() (js/config.js).
    Rebuild art with `python3 tools/build_from_sheet.py`.

## Progress log (this session)
- [x] Modular houses (tools/build_houses.py -> assets/props/house_*.png + js/data/houses.js). Village, shop, church, post office, bakery, forest cabin now use them.
- [x] Ground: tools/gen_ground.py -> clean pixel-art snow (4 variants), packed-snow trail and 16 trail/snow edge variants. World.renderGrid() picks the variant per tile (visual only; logic grid unchanged). Run after build_from_sheet.py.
- Verified after these two changes: story chain to the forest gate, forest <-> village, walking into Grandma's door and the shop door.
- [x] Interior snow splatter tiles (row 2 of tileset) replace the blue hoofprint squares inside buildings; wall-mounted signs/lanterns/banners draw in front of houses.

## Progress log (latest session)
- [x] NPCs: Father Ansel (priest, village square by the church) and Marek (baker, hiding in the taiga near the bakery; gives 3 Honey Cookies + hints). Mom and Dan now text the phone after the night event.
- [x] Frozen Lake map (js/data/maps.js `MAPS.lake`): east exit from the taiga trail, new ice tiles (tile ids 40/41, made in tools/gen_ground.py), rocks as obstacles, fishing hut, lamps. Boss: Flodur (optional), triggered by walking onto the ice or talking to him. Gives the Workshop Key.
- [x] Toy Workshop map (`MAPS.workshop`): the forest cabin is now a locked door that needs the Workshop Key. Boss: The Elf Manager (optional), who summons Overworked Elves. Rewards: Brass Lantern + Santa Hat + coins/XP.
- [x] Battle: boss-specific summon text/minions (`summonId`, `summonCry`, `summonMsg` in ENEMIES), painted-style `lake` and `workshop` backdrops, victory text uses the boss's own name.
- [x] World: any NPC can be a big sprite via `bossSprite`, `scale`, `anim` in a map's npcs list.
- Both side bosses are OPTIONAL and must be done BEFORE the Gingerbread King, because beating the King starts the ending.
- Verified (headless, 1280x720): lake zone trigger -> Flodur intro -> battle -> flodur_after -> key; forest cabin unlock -> workshop -> Elf Manager intro -> battle -> rewards; summon spawns 2 Overworked Elves; priest/Marek scripts; story chain to the forest gate.
- NOT verified: balance of Flodur (hp 78) and the Elf Manager (hp 95); Elf Manager and Flodur fights were only force-won in tests, never fought by hand. The ice tile pattern repeats visibly (only 2 variants).

## Progress log (session 4: combat feel, finale, crypt)
- [x] Battle swing animations: hero lunges, equipped-weapon icon arcs (weapon icons preloaded as `wp_<icon>`), crescent slash FX (`slashFx`), snowball `shot`, lantern `burst`; enemy flash + knockback + camera shake on big hits; foes slash the hero. Hero no longer clipped by the bottom panel. (Battle.js: `swing`, `slashFx`, `swingBack`.)
- [x] Krampus final fight (`ENEMIES.krampus`): optional-order story is now King -> `king_after` -> `krampus_intro` (bakery enter) -> fight -> `krampus_after` (sibling returns, Mom text) -> ending cutscene -> credits. Rage phase below 50% HP (`rage` text, x1.3 damage, red tint).
- [x] Crypt map (`MAPS.crypt`): Father Ansel gives the Crypt Key after the night event; the church door in the village is now a locked exit (`crypt_unlock`). Contains lore ledgers (journal entry `ledger`), a slab, and a gold chest (wizard hat, cookies, oil, 40 coins).
- [x] Balance pass using `tools/balance_sim.py` (Monte-Carlo of the battle formulas). Intended hero level: Flodur ~3, King ~4-5, Elf Manager ~4-5, Krampus ~5-6 (with ~5 cookies, axe/hook). Stats now: Flodur hp 88, Elf Manager hp 80 / def 2, Krampus hp 125 / atk 9. This is a MODEL: re-check by hand.
- Verified (headless 1280x720): swing -> damage lands; priest key -> church door unlock -> crypt -> ledgers -> exit; bakery after King -> Krampus intro -> battle -> rage -> win -> krampus_after -> ending cutscene; full story chain to the forest gate; save slot write.
- NOT verified: nobody has hand-played any of it; mid-swing visuals only seen in screenshots under slow software GL; real-monitor sharpness; audio.

## Progress log (session 5: attack frames, side quests, save points, objectives)
- [x] Battle attack frames: tools/gen_attack_frames.py builds 5-pose strips (idle, wind-up, strike, recover, hurt) for both heroes and every foe/boss; Battle.js swaps them during attacks, hits and foe turns.
- [x] 4 side quests (`SIDE` in items.js): Cookie Cutter (Boris, kill 5 gingerbread), Marek's Recipe (4 Ginger Crumbs), Pavel's Parcels (3 parcels: village, taiga, lake), Ansel's Candles (light 4 crypt candles). Rewards: coins, XP, cocoa/oil, Wreath Hat, Beanie. Kill counts are stored in `S.kills`.
- [x] Save points: campfires in the village, taiga (2), lake; stoves in the workshop and bakery.
- [x] Objectives: HUD + journal show the optional area's goal (lake, workshop, crypt), the main quest, and active side quests (relevant map first). Journal has a Side quests section.
- [x] Pre-boss readiness prompt before the King and Krampus lists what is undone and lets you walk away; after the King you are placed back in the bakery with a hint that you can still leave.
- Verified (headless 1280x720): all of the above plus a full Krampus battle start/swing and a save slot with kills + flags. No console errors.
- NOT verified: hand play; the reward values; how the pose frames look in motion on a real GPU (only stills under software GL).


## Latest session
- Done: settings/volume/rebinding/gamepad/touch, Esc re-open fix, crypt stone floor, ice variants + shoreline tiles, side-quest reward rebalance (tools/reward_balance.py), 13 phone searches + 3 quest texts.
- Open: not tested with a real gamepad/phone; synthesized audio never heard; whole game never hand-played; see HANDOFF_CONTEXT.md 'Known gaps'.
