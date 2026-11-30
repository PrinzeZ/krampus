# Competition tasks
Each task: where to look, how to reproduce, expected result. Debug tip: open the browser console; `Game`, `Menu`, `__game` are global (`Game.newGame('sister')`, `Game.setFlag('x')`, `__game.scene.start('World',{map:'crypt',spawn:'door'})`).

## Easy
**E1 Marta and Lars say nothing.** Village square: talk to Marta (east of the well) or Lars the postman. Nothing happens; console warns `missing script`. Expected: a short line each. `js/data/maps.js` (npcs reference `villager_b`, `postman`), add scripts in `js/data/dialogue.js` (`MARTA`, `LARS` helpers exist).
**E2 Title hint lies.** Title screen says "ESC MENU" but Esc does nothing. Fix the text or make Esc open Settings. `js/scenes/Title.js`.
**E3 Grandfather's surname.** Crypt ledgers say "Anton Hale"; the phone search "anton" says "Anton Volkov". Make them consistent. `js/data/dialogue.js` (`crypt_records`, search list).
**E4 "lad" for Nora.** Old Pavel's parcel lines say "lad" even when playing Nora. Use neutral wording. `js/data/dialogue.js` (`villager_a`).
**E5 Fullscreen steals Enter/Space.** Press Tab (opens menu, focus lands on the fullscreen button), close the menu, then press Enter or Space while walking: fullscreen toggles. Expected: the buttons must not keep keyboard focus. `index.html`, `js/main.js`.
**E6 Attic window cannot be examined.** Script `attic_window` exists but no object uses it. Attach it to the attic window prop. `js/data/maps.js` (`MAPS.attic`).
**E7 Phone search breaks on a quote.** Phone -> Browser, type `say "hi`, press Go. The field shows `say `. Expected: text preserved. `js/core/menu.js` (`phoneHTML`, value attribute not escaped).
**E8 Dead code.** `n.follow && false` in `World.js` `findTarget`; `!(t.type === 'range' && false)` in `settings.js`. Remove safely.
**E9 Missing hat icons / polish.** Check every hat in Gear for icon and in-world overlay alignment; fix any that look off.
**E10 Credits typos and wording pass.** Read all dialogue and phone text; fix typos, consistency (names, tense).

## Medium
**M1 Chest opens without room.** Fill 7 of 8 backpack slots, open a chest holding two new item types (e.g. attic chest). Both are "allowed", but only one fits and the chest is marked opened. Expected: check total free slots before opening. `World.js` `openChest`.
**M2 Shop sells past the stack cap.** Hold 9 Honey Cookies, buy another: coins are spent, count stays 9. Expected: refuse the purchase. `menu.js` `case 'buy'`.
**M3 `Game.add` silently drops items.** `Game.add('honey_cookie', 2)` with 8 held returns true but stores 9. Return false or the number added; callers (shop, rewards) should handle it. `state.js`.
**M4 Battle item wasted at full HP.** In battle at full HP/MP, use a Honey Cookie: it is consumed with no effect. Expected: block use or keep the item. `Battle.js` (`heroAct`, `playerTurn`).
**M5 Old saves crash.** A save lacking `owned` or `kills` loads, then `Game.add` throws `reading 'hats'`. Add defaults and a `v` migration in `Game.load`. `state.js`.
**M6 Enemies re-engage instantly after fleeing.** Flee a fight in the taiga; the foe attacks again almost immediately (2.5 s grace). Give a longer, per-enemy grace. `World.js` (`grace`, `updateFoes`).
**M7 Elf Manager lantern duplicate.** The Elf Manager always drops a Brass Lantern even if you own one. Skip or swap for coins. `items.js` (drops), `Battle.js` `win`.
**M8 Playtime runs while paused.** Open the pause menu for 10 s; playtime increases (and keeps counting while busy/dialogue). Count only while exploring. `World.js` `update`.
**M9 Selling quest items.** Sugar Shards and Ginger Crumbs can be sold while a quest needs them. Warn or block while the quest is active. `menu.js`, `items.js` (`SIDE`).
**M10 Defeat penalty.** Losing a battle sends you to Grandma's house even from the lake or workshop, with no story context. Add a message and keep boss progress rules clear. `Battle.js` `lose`.
**M11 Phone message order.** Messages are not sorted by when they unlocked. Sort or timestamp them. `dialogue.js` (`PHONE.messages`), `menu.js`.
**M12 Settings screen on small phones.** Check Settings and Journal at 640x360; fix overflow. `css/style.css`.

## Hard
**H1 Quest markers on the map** for side-quest givers beyond the NPC "!" (e.g. a minimap or edge arrows). `World.js`.
**H2 Real NPC side and back walk art.** NPC left/right/up rows are derived from the front pose. Redraw and wire into `tools/gen_npc_dirs.py` or replace the PNGs.
**H3 Offline mode.** Add a service worker so the 26 MB game works offline after first load. Mind cache size and update flow.
**H4 Enemy AI and balance.** Fights were only simulated (`tools/balance_sim.py`). Hand-play, rebalance Flodur and the Elf Manager, document changes.
**H5 On-screen Mother/Stepfather scene** at the village gate after the ending (currently only phone texts).
**H6 Autosave / quicksave option** at safe rooms without breaking the manual-save design (make it a setting).
**H7 Unit tests** for `state.js` and battle damage math (Node, no framework required), wired into the `check` workflow.
**H8 New content:** a new side quest, enemy, area secret or Easter egg. Follow `js/data/` patterns; do not break existing flags.
**H9 Performance on old phones.** Cinematics (1920x1080) are all decoded at load. Lazy-load them and measure.
**H10 Accessibility:** colour-blind-safe HP bars, larger text option, reduced-motion coverage in all scenes.
