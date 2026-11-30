# Open issues / roadmap (seed list for contributors)

**Content**
- [x] Elf Manager and Flodur wired up as optional bosses (lake + workshop maps).
- [x] Krampus final fight (rage phase) + Elf Manager + Flodur
- [x] Church crypt, frozen lake and toy workshop maps
- [x] Priest and Baker (Marek) are in. [ ] Mother / Stepfather on-screen scene (currently only phone texts).
- [x] 4 side quests (cookies, crumbs, parcels, candles). [ ] More quests, more phone searches and messages
- [ ] Proper hand-drawn art and licensed/CC0 or original music

**Engine / polish**
- [ ] Gamepad support
- [ ] NPC idle/patrol animation. [x] Attack frames in battle (generated transforms; hand-drawn frames still wanted)
- [ ] Hand-play balance pass (simulated only: see tools/balance_sim.py)
- [ ] Screen-reader / accessibility options, volume sliders, key rebinding
- [ ] Autosave is intentionally absent (manual saves only) - consider a "quicksave to slot 3 at safe rooms"
- [x] More save points (6 campfires/stoves + Grandma's hearth)
- [ ] Mobile / touch controls
- [ ] Unit tests for state.js / battle math

**Known bugs / quirks**
- Enemies can re-engage quickly after fleeing (2.5 s grace only).
- Fully scripted flows were tested headlessly via the debug API; manual playtesting for edge cases (e.g. opening menus mid-cutscene) is welcome.
- [ ] More ice tile variants + shoreline edge tiles for the lake (currently 2 repeating tiles, hard edge).
- [ ] Balance pass on Flodur and the Elf Manager.
- [ ] Mother / Stepfather on-screen scene at the village gate after the ending.
- [ ] Crypt uses the dark plank floor; a stone-floor tile would suit it better.
- [ ] Hand-drawn attack frames to replace the generated poses.
- [x] Objective text in the crypt/lake/workshop now shows the area goal + main quest + side quests.
- [ ] Quest markers on the map for side-quest givers.


## Latest session
- Done: settings/volume/rebinding/gamepad/touch, Esc re-open fix, crypt stone floor, ice variants + shoreline tiles, side-quest reward rebalance (tools/reward_balance.py), 13 phone searches + 3 quest texts.
- Open: not tested with a real gamepad/phone; synthesized audio never heard; whole game never hand-played; see HANDOFF_CONTEXT.md 'Known gaps'.
