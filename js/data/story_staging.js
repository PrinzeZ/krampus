/* Staged story beats: characters WALK, TURN and ACT while the camera follows. Loaded after dialogue.js.
 * Staging events: {ev:'walk',args:{who,path:[[tx,ty]...],speed,near?}} {ev:'walkTogether'} {ev:'face',args:{who,dir}} {ev:'place',args:{who,to,dir}}
 *                 {ev:'cam',args:{on:'player'|'sib'|actorId|anchorName,zoom,ms}} {ev:'prop',args:{id,show}} {ev:'caption',args:{text,ms}} */
const cap = (text, ms) => ({ ev: 'caption', args: { text, ms } });
const walk = (who, path, speed) => ({ ev: 'walk', args: { who, path, speed } });
const face = (who, dir) => ({ ev: 'face', args: { who, dir } });
const cam = (on, zoom = 2, ms = 700) => ({ ev: 'cam', args: { on, zoom, ms } });

Object.assign(SCRIPTS, {
  intro: [
    cam('player', 2, 1), cap('Wintervale\nChristmas Eve', 2600),
    N('The last bus left an hour ago. The snow hasn\'t stopped since.'),
    SB('Seriously? This is where Mom sent us? There is literally nothing here.'),
    { ev: 'walkTogether', args: { path: [[19, 33]], speed: 45, off: 1 } },
    HR('It\'s Grandma\'s. You used to love it here.'),
    SB('Yeah, well. I used to love a lot of things.'),
    { ev: 'walkTogether', args: { path: [[13, 33]], speed: 45, off: 1 } },
    N('Neither of you says Dad\'s name. It sits between you like a third suitcase.'),
    { ev: 'walkTogether', args: { path: [[9, 33], [9, 31]], speed: 45, off: 1 } },
    HR('Come on. Let\'s get inside before we freeze.'),
    { quest: 'arrive' }, { toast: 'Move: Arrows / WASD    Talk: E / Space    Menu: Esc    Phone: P' },
  ],
  sibling_village: [SB('Are we going in or what?')],
  sibling_house: [{ run: G => G.flag('letter_written') ? [SB('What? Stop staring at me.')] : [SB('Don\'t make this a thing. Just write your stupid letter.')] }],
  sign_bus: [N('The bus stop sign. The timetable has been scratched out and someone has scrawled: "NO MORE BUSES THIS SEASON."')],

  grandma_greet: [
    cam('door', 2, 1),
    { ev: 'place', args: { who: 'sib', to: [10, 13], dir: 'up' } }, walk('sib', [[10, 11], [8, 10]], 41),
    walk('grandma', [[9, 9]], 45), face('grandma', 'down'),
    GM('There they are! My snowflakes. Look how tall you\'ve grown, {hero}.'),
    face('grandma', 'right'), GM('And {sib}. Still scowling like your grandfather did. Come, come — the stove is warm.'),
    SB('...Hi, Grandma.'),
    walk('grandma', [[12, 7]], 33), face('grandma', 'down'),
    GM('Tonight is the last post before the passes close. If you want to write to Santa, now is your chance. The postman clears the box at dusk.'),
    SB('Santa? We\'re not five.'),
    cam('desk', 2, 900), face('grandma', 'left'),
    GM('Humor an old woman. The desk by the window — paper, ink, a good pen.'),
    cam('player', 2, 700), face('grandma', 'down'),
    GM('And mind the old things in the attic. Not everything in this house wants to be found.'),
    walk('grandma', [[15, 6]], 37), walk('sib', [[6, 9]], 37),
    { set: 'grandma_greet' }, { quest: 'letter' },
  ],

  /* The letter: you write it, Grandma calls you away, and we WATCH the sibling alter it. */
  desk_write: [
    { if: 'letter_written', then: [N('The desk is bare now. Your letter is folded in your pocket.')], else: [
      walk('player', [[4, 4]], 57), face('player', 'up'), cam('player', 3, 900),
      N('You sit. The pen is cold. You think hard about what to wish for.'),
      N('"Dear Santa, I don\'t need presents this year. I just want us to be okay."'),
      N('"Please keep Grandma healthy. Please help {sib} stop being so angry. And if you can... tell Dad we miss him."'),
      N('"Thank you. — {hero}"'),
      { ev: 'prop', args: { id: 'paper', show: true } }, { sfx: 'select' }, cam('player', 2, 600),
      GM('{hero}! Cocoa\'s ready — come before it goes cold!'),
      walk('player', [[4, 6], [10, 6], [13, 7]], 57), face('player', 'up'), walk('grandma', [[14, 6]], 41), face('grandma', 'left'),
      GM('There. Drink. You\'ve been scribbling for an hour.'), HR('Thanks, Grandma.'),
      // ---- meanwhile: watch the sibling
      cam('sib', 2, 900), N('Across the room, {sib} has stopped pretending to read.'),
      walk('sib', [[6, 7], [5, 4]], 41), face('sib', 'up'), cam('sib', 3, 800), { wait: 500 },
      N('{sib} picks up the letter. Reads it. {His} jaw tightens.'),
      { wait: 500 },
      N('A pen scratches. Once. Twice. Hard enough to tear the paper.'),
      { sfx: 'text' }, { wait: 220 }, { sfx: 'text' }, { wait: 220 }, { sfx: 'text' }, { wait: 500 },
      N('{sib} looks toward the kitchen — then slips the page back where it was.'),
      { ev: 'prop', args: { id: 'paper', show: true, tint: 0xff8f80 } }, { wait: 400 },
      walk('sib', [[6, 6], [6, 9]], 45), face('sib', 'down'), cam('player', 2, 800),
      GM('Finished your cocoa? Then go and fold your letter, dear. The postman will be here any minute.'),
      walk('player', [[10, 6], [4, 6], [4, 4]], 57), face('player', 'up'),
      N('The letter is where you left it. The ink on the last line looks darker than you remember...'),
      N('But Grandma is calling again. You fold it without reading it through.'),
      { ev: 'prop', args: { id: 'paper', show: false } }, { give: 'letter' }, { set: 'letter_written' }, { quest: 'envelope' },
      SB('What? Stop staring at me.'),
    ] },
  ],
});

/* ---- Grandma hands over the lantern (she walks to the shelf and fetches it) */
SCRIPTS.grandma_talk = [{ run: G => {
  const q = G.S.quest;
  if (q === 'wake') return [
    cam('grandma', 2, 500),
    GM('I felt the cold at the door. I\'m sorry, child. I should have burned that envelope years ago.'),
    HR('Grandma — what took {sib}?'),
    GM('Krampus. Your grandfather mailed him a letter once, by mistake. He spent his whole life making sure no child\'s anger ever reached that box again.'),
    GM('The hoofprints lead north, past the guard\'s gate and into the taiga. Wait. There is something you need.'),
    walk('grandma', [[8, 3]], 45), face('grandma', 'up'), { wait: 500 }, { sfx: 'creak' },
    N('She reaches behind the books and takes down a dented old lantern.'),
    { ev: 'walk', args: { who: 'grandma', near: 'player', speed: 45 } }, face('grandma', 'down'),
    GM('Your grandfather\'s. Take it. The dark out there has teeth.'),
    { give: 'old_lantern' }, { ev: 'equipLantern' }, { toast: 'Equipped Grandfather\'s Lantern' }, { coins: 30 }, { give: 'honey_cookie', n: 2 },
    GM('Ivo at the shop can sell you supplies. And child... {sib} is stubborn. That may keep {him} alive.'),
    { set: 'grandma_help' }, { quest: 'north' }, { note: 'rhyme' },
    GM('One more thing. Your grandfather used to hum an old rhyme in the woods. "Two to the north, one to the west, one to the east, two to the south." Perhaps it helps. Perhaps not.'),
    cam('player', 2, 600),
  ];
  const lines = {
    letter: [GM('The desk by the window, dear. Paper, ink, a good pen.')],
    envelope: [GM('An envelope? Try the attic — up the ladder. The old trunk. Mind the boxes.')],
    post: [GM('Hurry now. The postbox is by the square. The postman clears it at dusk.')],
    bed: [GM('Get some rest, love. The house sounds strange tonight. Old houses are like that.')],
    north: [GM('Go carefully. Don\'t answer if the trees call your name.')], forest: [GM('Go carefully. Don\'t answer if the trees call your name.')],
    bakery: [GM('Baker Marek hasn\'t been seen since the first snow... Be careful.')], done: [GM('Come home safe, {hero}.')],
  }[q] || [GM('Hello, dear.')];
  if (['north', 'forest', 'bakery', 'done'].includes(q)) return lines.concat([GM('Sit by the fire a moment?'), { choice: [{ t: 'Rest by the fire', do: [{ ev: 'restore' }, N('Warmth seeps into your bones. HP and MP restored.')] }, { t: 'Not now', do: [] }] }]);
  return lines;
} }];

/* ---- Cutscenes: the concept-sheet paintings, panned and zoomed */
const CUTSCENES = {
  prologue: {
    music: 'prologue', next: { scene: 'CharSelect' },
    panels: [
      { img: 'cine_envelope', focus: [0.72, 0.2], zoom: [1.6, 1.15], text: 'Long before you were born, on a night like this one, a storm swallowed Wintervale whole.', sfx: 'gust' },
      { img: 'cine_writing', focus: [0.45, 0.4], zoom: [1.0, 1.25], text: 'In a house at the edge of the village, a boy named Anton was writing his letter to Santa.' },
      { img: 'cine_writing', focus: [0.62, 0.8], zoom: [1.9, 1.6], text: 'He wrote carefully. He wanted everything to be perfect.' },
      { img: 'cine_envelope', focus: [0.6, 0.65], zoom: [1.8, 1.4], text: 'The candle began to gutter, though there was no draft.' },
      { img: 'cine_window', focus: [0.25, 0.45], zoom: [1.0, 1.25], text: 'Then the window rattled — and the bells began. Far off at first. Then closer. Chains, dragging through the snow.', sfx: 'bell', shake: 500, flash: true },
      { img: 'cine_window', focus: [0.62, 0.42], zoom: [1.15, 1.9], text: 'Something stood outside in the white dark. Something with horns. It was looking at the house. It was looking at him.', sfx: 'roar' },
      { img: 'cine_envelope', focus: [0.3, 0.75], zoom: [1.3, 1.9], text: 'He fled to the attic and found an old envelope, sealed in red, with a name on it he could not bring himself to say.' },
      { img: 'cine_writing', focus: [0.5, 0.5], zoom: [1.2, 1.0], text: 'In the end he used a new envelope. He posted his letter to Santa, and ran home without looking back.' },
      { img: 'cine_envelope', focus: [0.3, 0.72], zoom: [1.5, 1.9], text: 'But the old envelope stayed in the attic. Waiting. And envelopes, like grudges, remember who they are addressed to.' },
    ],
  },
  night: {
    music: 'night', next: { scene: 'World', data: { map: 'house_main', spawn: 'bed', night: true } },
    panels: [
      { img: 'cine_siblings', focus: [0.5, 0.45], zoom: [1.0, 1.2], text: 'Night. The house settles around you. {sib} is breathing too evenly to be asleep.' },
      { img: 'cine_window', focus: [0.25, 0.5], zoom: [1.0, 1.4], text: 'You hear the bells before you wake. The door opens by itself.', sfx: 'bell', shake: 300 },
      { img: 'cine_window', focus: [0.64, 0.42], zoom: [1.3, 2.1], text: 'Something enormous stoops over the room. Its gaze slides over you like cold water. "Not the pen," it breathes. "The ink."', sfx: 'roar', shake: 600 },
      { black: true, text: 'You cannot move. You cannot scream. And then it is over: the window open, the snow blowing in, and {sib}\'s bed empty.', sfx: 'gust' },
    ],
  },
  ending: {
    music: 'ending', next: { scene: 'Credits' },
    panels: [
      { img: 'cine_wintervale_dawn', focus: [0.5, 0.45], zoom: [1.0, 1.2], text: 'By morning the bells had stopped. For the first time since the first snow, Wintervale was quiet.', sfx: 'bell', dur: 11000 },
      { img: 'cine_reunion', focus: [0.5, 0.48], zoom: [1.0, 1.08], text: 'At the gate, Mom pulled you both into her arms. Dan stood close, still looking for the right words. For once, nobody asked you to be brave.', dur: 12000 },
      { img: 'cine_reunion', focus: [0.7, 0.42], zoom: [1.08, 1.28], text: '“You came back,” Mom whispered. Dan rested a hand on your shoulder. “We are going home. All of us.”', dur: 10000 },
      { img: 'cine_family', focus: [0.5, 0.5], zoom: [1.0, 1.15], text: 'You walked back through the snow together, not talking much. It turned out that was fine.', dur: 11000 },
      { img: 'cine_grandma_hug', focus: [0.5, 0.45], zoom: [1.0, 1.2], text: 'Grandma was waiting at the door with the stove lit, the kettle on, and a hug that lasted longer than anyone expected.', dur: 12000 },
      { img: 'cine_writing', focus: [0.5, 0.55], zoom: [1.1, 1.5], text: 'That night, {hero} wrote one more letter. Not to Santa. Just a single line, for someone who could not read it.\n“We are going to be okay.”', dur: 12000 },
      { img: 'cine_envelope', focus: [0.3, 0.72], zoom: [1.6, 1.15], text: 'In the attic, the old red envelope lay open and empty. Far to the north, something tired crossed two names off a very long list, and slept for the first time in a hundred winters.', dur: 13000 },
      { black: true, text: 'Merry Christmas, Wintervale.', sfx: 'bell' },
    ],
  },
};

/* ---- The night: the abduction, staged in the top-down world (with a painted insert at the moment he looks at you) */
SCRIPTS.night_abduction = [
  { ev: 'sleep' }, cam('bed_hero', 2, 1), { ev: 'dimRoom', args: { alpha: 0.62 } },
  cap('Christmas Eve\n3 a.m.', 2400),
  N('The house settles around you. {sib} is breathing too evenly to be asleep.'), { wait: 700 },
  { ev: 'windowBurst' },
  N('The window bursts open. Snow pours across the floorboards — and with it, the bells. Far off at first. Then close. Chains, dragging.'),
  { ev: 'eyelid', args: { open: 0.34, ms: 700 } },
  N('You cannot move. You cannot scream.'),
  { ev: 'doorBlast' }, { ev: 'spawnKrampus' }, cam('krampus', 2, 400),
  walk('krampus', [[10, 12], [8, 11], [7, 10]], 34), cam('bed_sib', 3, 800), { wait: 400 },
  KRAM('The page chose. The ink was so very angry.'),
  { ev: 'grab' }, SB('Mmph— !'), { wait: 300 },
  { illustration: { img: 'cine_window', focus: [0.64, 0.42], zoom: [1.3, 1.9], text: 'Its gaze slides over you like cold water. "Not the pen," it breathes. "The ink."', ms: 6500 } },
  cam('krampus', 3, 300), walk('krampus', [[5, 10]], 30), cam('bed_hero', 3, 700),
  KRAM('Not yet, little one.'),
  cam('krampus', 2, 500), walk('krampus', [[8, 11], [10, 12], [10, 14]], 40),
  { ev: 'krampusLeave' }, { wait: 500 },
  { ev: 'eyelid', args: { open: 0, ms: 1100 } }, cap('...', 1800),
  { ev: 'place', args: { who: 'player', to: [4, 10], dir: 'down' } }, cam('bed_hero', 2, 100),
  { ev: 'wakeUp' },
  { run: () => SCRIPTS.wake },
];

/* ---- Reunion at the village gate at dawn (after Krampus): Mom and Dan arrive, the letter is confessed, Grandma
 * walks up the road, Dad is remembered, then the illustrated ending cutscene. */
SCRIPTS.reunion = [
  cam('player', 2, 1), cap('Dawn\nWintervale', 2400),
  { ev: 'place', args: { who: 'sib', to: [26, 6], dir: 'right' } },
  { ev: 'place', args: { who: 'mother', to: [27, 16], dir: 'up' } }, { ev: 'place', args: { who: 'stepfather', to: [28, 17], dir: 'up' } },
  { ev: 'place', args: { who: 'grandma', to: [26, 20], dir: 'up' } },
  N('The snow has stopped. For the first time all week, nothing is ringing.'),
  cam('mother', 2, 900), walk('mother', [[27, 12], [27, 9]], 62), walk('stepfather', [[28, 13], [28, 9]], 56),
  cam('player', 2, 700),
  MOM('{hero}— {sib}— oh, thank God.'),
  { ev: 'walk', args: { who: 'mother', path: [[27, 7]], speed: 60 } }, { wait: 300 },
  MOM('Are you hurt? Is anything broken? Your grandmother called me at four in the morning, babbling about bells.'),
  SB('Mom. Mom, you\'re crushing me.'), MOM('I am going to crush you for a week.'),
  DAN('We took the first bus we could find. The driver wouldn\'t come past the ridge, so we walked the last stretch.'),
  DAN('I was wrong about the letter. About a lot of things. Whatever you two wrote to whomever... I am glad you are here to be angry at me about it.'),
  HR('...Thanks, Dan.'),
  // ---- the confession
  face('sib', 'down'), { wait: 400 },
  SB('Wait. Before we go in. I have to say something, and if I wait I won\'t.'),
  cam('sib', 3, 700),
  SB('The letter. {hero} wrote that we were okay. That Grandma should stay healthy. That... we miss Dad.'),
  SB('I crossed the last line out and wrote something awful over it. I was so angry. At Dad for leaving, at everyone for carrying on. That is the ink it came for. Not yours. Mine.'),
  cam('player', 3, 700),
  HR('I know. I saw the page.'), HR('{sib}. It took you because you were hurting and nobody noticed. We are noticing now.'),
  { wait: 500 },
  cam('mother', 3, 700),
  MOM('What did it say? Before.'), HR('That we miss him.'),
  MOM('...I miss him too. Every day. I thought if I stopped saying it, it would stop hurting you.'),
  cam('stepfather', 3, 700),
  DAN('I am not trying to replace him. I couldn\'t. I just want to be someone you can be angry at and still come home to.'),
  cam('sib', 3, 600), { wait: 500 },
  SB('...You can make the pancakes. The terrible ones.'), DAN('The terrible ones are my specialty.'),
  { ev: 'walk', args: { who: 'sib', path: [[27, 7]], speed: 40 } },
  N('For a moment nobody says anything. It is the good kind of nothing.'),
  // ---- Grandma comes up the road
  cam('grandma', 2, 900), walk('grandma', [[26, 14], [26, 9]], 48),
  GM('Well. There they are, all of them, standing in the road like a nativity scene.'),
  cam('player', 2, 700),
  GM('The envelope is ash, child. I burned it at dawn. Your grandfather would have wanted that — and so, I think, did Krampus.'),
  GM('Some grudges get lighter when somebody finally says them out loud. I should have said mine to him years ago.'),
  MOM('Mother. You could have called sooner.'), GM('I did. At four in the morning. You answered.'),
  HR('Dad would have liked the cookies. The ones Marek makes.'),
  MOM('He would have eaten all of them and blamed Dan.'), DAN('I would have deserved it.'),
  MOM('In spring we\'ll go and see him. All of us. If you want to.'),
  SB('...Yeah. I want to.'), HR('Me too.'),
  { wait: 400 }, N('Behind you, up the road, the old gate stands open. Tomorrow it will only be a gate.'),
  { set: 'ending_done' }, { ev: 'ending' },
];
