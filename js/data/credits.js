/* ===========================================================================================================
 * CREDITS + VERSION  -  the ONE place to edit what the in-game Credits screen says (title-screen "CREDITS" and the ending).
 *   - Put your name in `author` (and friends in `contributors`); empty fields are simply left out of the roll.
 *   - Keep docs/LICENSING.md and LICENSE in sync with anything you change here (who made the art, music, etc.).
 * =========================================================================================================== */
const GAME_VERSION = '0.3.0';
const CREDITS = {
  title: 'KRAMPUS: THE NAUGHTY LIST',
  version: 'Story build ' + GAME_VERSION,
  author: 'Ibraheem Mohammed Basheer · Creator & sole developer · Technical Team, FOSS Club TKMCE',
  contributors: [],                // community contributors are listed in their own section of the roll (see CONTRIBUTORS.md)
  art: 'Art direction, sprite editing, animation & integration: Ibraheem Mohammed Basheer · Some source sprites AI-assisted',
  audio: ['Original music and sound effects synthesised in code by Ibraheem Mohammed Basheer (tools/make_audio.py)'],
  engine: 'Phaser 3 (MIT) · JavaScript · HTML5 Canvas',
  license: 'Code: MIT · Art, story & audio: CC BY 4.0 · see LICENSE, LICENSE-ASSETS.md',
  openSource: ['Open-source organization: FOSSTKMCE', 'Technical Team, FOSS Club TKMCE TKMCE', 'Fork it. Draw a sprite. Fix a bug. Add a quest.', 'See CONTRIBUTING.md'],
  stillToCome: 'Community contributions and future improvements',
  thanks: [],                    // e.g. ['Everyone who tested it on their phone']
  closing: 'Thank you for playing.',
};
