/* ===========================================================================================================
 * CREDITS + VERSION  -  the ONE place to edit what the in-game Credits screen says (title-screen "CREDITS" and the ending).
 *   - Put your name in `author` (and friends in `contributors`); empty fields are simply left out of the roll.
 *   - Keep docs/LICENSING.md and LICENSE in sync with anything you change here (who made the art, music, etc.).
 * =========================================================================================================== */
const GAME_VERSION = '0.3.0';
const CREDITS = {
  title: 'KRAMPUS: THE NAUGHTY LIST',
  version: 'Story build ' + GAME_VERSION,
  author: '',                    // <-- YOUR NAME / STUDIO (shown under "Design & direction"); leave '' to hide the line
  contributors: [],              // e.g. ['Mira K. - NPC side sprites', 'Joe - playtesting']
  art: 'Pixel art & painted cinematics: project assets',        // <-- say who drew them (and "AI-assisted" if that is true; see docs/LICENSING.md)
  audio: ['Original compositions rendered by code', '(tools/make_audio.py) - replace them with real recordings!'],
  engine: 'Phaser 3 (MIT) · JavaScript · HTML5 Canvas',
  license: 'Code: MIT License · see LICENSE and docs/LICENSING.md',
  openSource: ['Fork it. Draw a sprite. Fix a bug. Add a quest.', 'See CONTRIBUTING.md'],
  stillToCome: 'Hand-drawn walk cycles · real voice and music · more side quests',
  thanks: [],                    // e.g. ['Everyone who tested it on their phone']
  closing: 'Thank you for playing.',
};
