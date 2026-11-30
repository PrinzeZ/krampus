# Hand-test checklist
Automated headless checks are listed in docs/STATUS.md (Session 7). The boxes below still need a human on REAL hardware.

## Phone (landscape; open the served URL on the phone, same Wi-Fi)
- [ ] Portrait shows "Turn your phone sideways"; landscape hides it.
- [ ] Virtual stick walks in 4 directions, RUN/A/MENU/phone buttons work; pad sits clear of the notch/home bar.
- [ ] Battle: pad is hidden; tap Attack/Skill/Item/Guard/Run; ◀ Back appears in Skill/Item/target lists; tap anywhere advances text.
- [ ] Cutscenes: tap advances, "Skip ▶▶" top-right skips. Title and character select are tappable.
- [ ] No page scroll / pinch-zoom / long-press menu. Sound starts after the first tap. Vibration on a heavy hit.
- [ ] iPhone: no fullscreen button (use Share > Add to Home Screen); audio uses the .m4a files.

## Gamepad (Chrome / Edge / Firefox, any XInput/standard pad)
- [ ] "Controller connected" toast on first button press. Stick/D-pad move, A interacts / confirms, B back, Start/Select menu, Y phone, X/triggers run.
- [ ] DOM menus (inventory, settings) navigate with the D-pad. Battle: D-pad + A / B. Rumble on heavy hits.

## Resolution / fullscreen
- [ ] `python3 tools/resolution_check.py` (needs Playwright + Chromium), then look at shots/. 1080p and 4K should look crisp, not smeared.
- [ ] F toggles fullscreen; resizing the window / moving it to another monitor re-fits without blur.

## Gameplay
- [ ] Heavy attacks show a yellow "!" and "[CHARGING!]", deal no damage that turn, then hit hard next turn; Guard halves it.
- [ ] Stunning a charging foe cancels the charge. Bosses "brace" (half damage) when hurt, at most twice.
- [ ] Ending: Krampus -> reunion at the gate (letter confession, Dan, Grandma, Dad) -> 8-panel ending -> credits.
- [ ] Hear every track once: title, village, house, forest, prologue, battle, boss, night, ending, lake, workshop, crypt.
