> Historical planning document (original brief). The game as built is described in DESIGN.md.

# KRAMPUS: THE NAUGHTY LIST
## Game Design & Production Bible — Prototype 0.1

### 1. High concept
A Christmas horror adventure about two siblings visiting their grandmother in an isolated snowy taiga village. A letter intended for Santa is placed in an old envelope addressed to Krampus. That night, Krampus takes the other sibling. The player explores the village, forest and underground, uncovers a family secret, fights corrupted Christmas creatures and attempts to rescue their sibling.

**Tagline:** He knows what you've done.

### 2. Genre and presentation
- Top-down / three-quarter pixel-art exploration RPG.
- Pokémon-style exploration and turn-based battles.
- Illustrated comic-panel cutscenes, not animated 2D character acting.
- Atmospheric sound: wind, creaking wood, bells, distant carols and footsteps.
- Single-player PC/browser prototype.

### 3. Technical stack — locked
- JavaScript
- Phaser 3
- HTML5 Canvas
- HTML/CSS menus and UI
- JSON for dialogue, items, enemies, quests and encounter data
- Git/GitHub; GitHub Pages for browser deployment

**Why not Pygame?** Pygame is valid for a Python desktop game, but browser deployment requires extra packaging/compatibility work. Phaser is better for a browser-playable competition entry and easy participant access. Do not change engines during this sprint.

### 4. Story

#### Prologue: The grandfather's letter
Decades earlier, the protagonists' grandfather is a curious child writing a letter to Santa late at night. A snowstorm grows. The candle flickers, the window slams, bells and chains are heard outside, and a horned silhouette appears beyond the glass. In the attic he finds an old envelope addressed to Krampus. In the confusion he nearly uses it, then puts his Santa letter in a new envelope and mails it. The prologue ends on the posted letter and an unresolved image of the old Krampus envelope.

Deliver this as 6–10 illustrated panels with restrained pans/zooms, fades, sound cues and text. Avoid over-explaining the mystery.

#### Present day: Wintervale
Two siblings whose father has died travel to visit their grandmother. Their mother has remarried and their stepfather treats them poorly. The siblings are emotionally hurt but retain a loving bond. Player chooses one:
- Older sister: caring, protective, loves her brother and Grandma.
- Younger brother: empathetic, protective of his sister and loves Grandma.

The unchosen sibling is more rebellious due to their circumstances, but should remain redeemable and emotionally complex. The sister may be confrontational/bullying; the brother may be reckless/delinquent.

The protagonist writes a sincere letter to Santa. The other sibling alters it into an angry letter. The protagonist finds an old envelope upstairs without checking its addressee, puts the letter inside, stamps it and posts it. The envelope is addressed to Krampus.

That night Krampus arrives and takes the other sibling. In the first encounter, Krampus passes the player because the player was not the one named/marked, then takes the sibling. The player's objective becomes discovering the village's history and rescuing them.

### 5. World map
Build a large-feeling world as connected scenes/chunks, not one giant image. Use 32x32 world tiles and a camera smaller than the world. Areas:
1. Wintervale village hub: Grandma's house, square, postbox, shop, merchant, post office.
2. Northern taiga: dense pines, abandoned cabins, hidden paths, Flodur territory.
3. Frozen lake: fishing hut, ice puzzles, frozen cave.
4. Old cemetery and church: graves, crypt, family records.
5. Gingerbread bakery: corrupted bakery and Gingerbread King arena.
6. Toy workshop: elf workers, machinery, Elf Manager arena.
7. Underground: mines, tunnels, monster nests, ancient chambers.
8. Mountain passage: late-game route to Krampus's domain.

Target overworld scale: approximately 160x120 tiles at 32px per tile (5120x3840 world pixels), split into manageable scenes/chunks. This is aspirational; the vertical slice should use one compact village section and one adjacent forest section.

### 6. Core gameplay

#### Exploration
- Real-time 8-direction movement (4-direction if art is limited).
- Tile collision, interactable objects, doors and scene transitions.
- Inspect signs, letters, furniture, chests and suspicious scenery.
- Lantern visibility/light radius for dark areas.
- Phone is permanent and does not use backpack capacity.

#### Turn-based combat
Use a classic menu-driven battle screen inspired by monster-catching RPGs, without copying Pokémon assets or branding.
- Initial party: protagonist only; sibling may join later.
- Commands: Attack, Skill, Item, Run.
- Enemies have HP, attack, defence, speed and simple status effects.
- Turn order determined by speed.
- Basic enemy: Gingerbread Man.
- First mini-boss: Gingerbread King.
- Later bosses: Elf Manager, Flodur, Krampus.
- Battles transition from overworld into a dedicated battle scene with cinematic intro art.

#### Inventory and economy
- Backpack capacity: 12 slots in full design; prototype may use 8.
- Phone, journal and cosmetics do not consume slots.
- Loot: coins, keys, notes, lamp oil, healing items, weapons and enemy drops.
- Spend coins at the merchant on better lamps, weapons and supplies.
- No crafting in the three-day build.

#### Manual saving
- Manual save only; no autosave.
- Save points: Grandma's house and designated safe rooms.
- Include Save / Load / New Game in menus.
- Store scene, player position, chosen character, inventory, coins, quest flags and discovered secrets.
- Warn before overwriting an existing save.

#### Easter eggs
Build a reusable condition/reward system. Examples:
- Follow an exact sequence of directions in the woods to find a hat.
- Shine a lamp at a particular tree to reveal a secret.
- Jump around a defeated gingerbread creature and interact with it.
- Search “FOSS” on the phone to reveal a hidden result and unlock the Glop cosmetic.
- Repeatedly inspect an object or ring a bell a set number of times.
Rewards may be hats, cosmetics, jokes, lore or secret rooms.

### 7. Enemies and bosses
- Gingerbread Man: basic enemy; melee attack; drops crumbs/coins.
- Corrupted Elf: basic enemy; tool-based attack; can support other enemies.
- Nutcracker: guard enemy; higher defence.
- Hollow Snowman: ambush enemy.
- Gingerbread King: first mini-boss; icing traps, minion summon, scepter slam.
- Elf Manager: workshop boss; machinery and summoned elf helpers.
- Flodur: corrupted reindeer; charge attacks and arena obstacles.
- Krampus: final antagonist; multi-phase encounter, environmental mechanics and story resolution.

### 8. Art production standards
Gameplay:
- Tiles: 32x32 px.
- Player frame: target 48x64 px, transparent PNG.
- Small enemies: 32x32 or 48x48 px per frame.
- Bosses: 96x96 to 128x128 px per frame.
- Item icons: 32x32 px.
- Sprite sheets require uniform frames, transparent background and documented row/column order.
- Use nearest-neighbour scaling; never blur pixel sprites.

Cinematics:
- 16:9 landscape, ideally 1920x1080.
- One image per shot, not a collage if used as a cutscene frame.
- Keep character appearance consistent using reference sheets.
- Prologue shots: stormy house exterior; grandfather writing; letter close-up; flickering candle; slammed window; silhouette outside; attic envelope addressed to Krampus; posting the Santa letter.

Palette:
- Snow: blue-white and cool blue shadows.
- Night: deep navy and desaturated blue.
- Windows/lamps: warm amber.
- Forest: dark blue-green pines.
- Horror accents: restrained dark red.

### 9. Three-day solo sprint
**Day 1 — playable foundation**
- Phaser project, menu and scene manager.
- Player movement, collisions, village tilemap and camera.
- Interactions and dialogue.
- Character selection.
- Manual save/load structure.
- Opening prologue panels.

**Day 2 — core RPG loop**
- Letter sequence and Krampus abduction.
- One forest sub-area.
- Turn-based battle scene.
- Gingerbread Man enemy.
- Gingerbread King prototype.
- Backpack, coins, loot and merchant.
- Phone UI and FOSS Easter egg.

**Day 3 — story and release polish**
- Cinematic Krampus encounter.
- One quest and one rescue lead.
- One hat secret.
- Sound and lighting.
- Test manual save/load and battle flow.
- README, contribution guide, issue labels and GitHub Pages build.

### 10. Definition of done
A participant can open the game, start a new game, watch the prologue, choose a sibling, explore a snowy village, speak to Grandma, trigger the letter/abduction story beat, enter one turn-based battle, collect loot/coins, save manually and reload. The demo has credits and documented contribution instructions.

### 11. Open-source contribution rules
- Keep `main` playable.
- Use feature branches and pull requests.
- Labels: `good first issue`, `bug`, `feature`, `art`, `audio`, `documentation`.
- Require screenshots/video for visual changes.
- Require reproduction steps for bug reports.
- Do not accept unlicensed third-party assets.
- Use an open-source license (MIT is a simple permissive default) and ensure submitted assets are original or properly licensed.
