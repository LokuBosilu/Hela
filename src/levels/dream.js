// Battle 6: The War of Dreams. Vishwajith takes the company into one dream. Darani walks it, finds
// the false Makara, and Kalanath is left standing in flesh.
import { box } from './tank.js';

const floor = (id, x0, x1) => box(id, x0, x1, -3, 0, -5, 1, 'floor');
const stone = (id, x0, x1, top = 0) => box(id, x0, x1, top - 0.45, top, -0.7, 0.7, 'ledge');
const wall = (id, x0, x1, height) => box(id, x0, x1, 0, height, -0.7, 0.7, 'ledge');

// Each stretch is true in one of the three views. The others show stones that are not there.
const spots = [
  { id: 'first', truth: 1,
    real: [stone('a1', 12, 13.2), stone('a2', 15, 16.4)],
    lies: [
      [stone('a3', 11, 12.2), stone('a4', 13.8, 15), stone('a5', 16.4, 17.2)],
      [],
      [stone('a6', 12.6, 14.2), stone('a7', 16, 17)],
    ] },
  { id: 'stair', truth: 2,
    real: [stone('b1', 25.4, 26.6), stone('b2', 28.2, 29.6, 1)],
    lies: [
      [stone('b3', 26, 27.4, 1), stone('b4', 29.6, 30.8)],
      [stone('b5', 25, 26), stone('b6', 27.4, 28.4), stone('b7', 30.2, 31.2, 1)],
      [],
    ] },
  // Two truths, one after the other: turn while standing on the second stone.
  { id: 'near', truth: 0,
    real: [stone('c1', 39.6, 40.8), stone('c2', 42.2, 43.4)],
    lies: [
      [],
      [stone('c3', 39, 40), stone('c4', 41, 42)],
      [stone('c5', 40.4, 41.8), stone('c6', 43, 44)],
    ] },
  { id: 'far', truth: 1,
    real: [stone('c7', 45.2, 46.4, 0.6)],
    lies: [
      [stone('c8', 44.4, 45.4), stone('c9', 46.6, 47.4)],
      [],
      [stone('c10', 44.2, 45.6, 1)],
    ] },
  // The easy-looking bridge is the lie.
  { id: 'wall', truth: 2,
    real: [stone('d1', 54, 58), wall('d2', 57, 57.6, 1.1), stone('d3', 59.8, 61)],
    lies: [
      [stone('d4', 54, 62)],
      [stone('d5', 55.2, 56.4), stone('d6', 58.6, 60)],
      [],
    ] },
];

// What Darani can ask at the heart. All four answer; one of them is lying. `quarrel` is what they
// say afterwards, as [who, words, which of the four], and it must give nothing away.
const QUESTIONS = [
  {
    ask: 'What did we swear at the tank?',
    answers: [
      { says: 'That the water, and everything it grows, will be ours again.' },
      { says: 'Ravana said it. Then I said it, and last of all you.' },
      { says: 'That the three of us would rule Lanka when it was free.', lie: true },
      { says: 'Swearing was my idea. You said it was still a rock.' },
    ],
    quarrel: [['makara', 'He is guessing. I was there.', 2], ['darani', 'One of you was not.']],
  },
  {
    ask: 'What did you do at the village?',
    answers: [
      { says: 'I had a sealed order to burn it. The hand was a priest’s.' },
      { says: 'I drove my Deva sword into the ground.' },
      { says: 'I opened the back gate and took them into the trees.' },
      { says: 'I kept my Deva sword, in case they should want me back.', lie: true },
    ],
    quarrel: [['makara', 'Do not look at me like that. Look at him.', 0], ['makara', 'No. Look at him.', 2]],
  },
  {
    ask: 'When you came back to us, what did I do?',
    answers: [
      { says: 'You broke your arrow, so it could never be used.', lie: true },
      { says: 'Your arrow was drawn before you saw my face.' },
      { says: 'You said I wore their armour. I said I knew where it was weak.' },
      { says: 'You put the arrow away. You did not throw it away.' },
    ],
    quarrel: [['makara', 'You know me, Darani.', 0], ['makara', 'She knows me. Not you.', 3]],
  },
];

// Each answer in turn, then the quarrel.
const answered = QUESTIONS.map((q, n) => ({
  id: `answers${n}`,
  when: (s) => s.dream?.choice?.asked === n,
  lines: [['darani', q.ask], ...q.answers.map((a, seat) => ['makara', a.says, seat]), ...q.quarrel],
}));

export const DREAM = {
  id: 'dream',
  length: 90,
  start: { x: 3 },
  cast: ['darani'],
  fighters: ['makara', 'darani', 'ravana'], // who stands against Kalanath once the dream breaks

  static: [
    floor('rock', -1, 10), floor('second', 18, 24), floor('third', 32, 38), floor('fourth', 48, 54), floor('heart', 62, 90),
    box('endWest', -2, -1, -3, 4),
    ...spots.flatMap((spot) => spot.real),
  ],
  bridges: [], doors: [], levers: [], blocks: [], targets: [],
  meetings: [
    { id: 'seer', x: 6, stand: 7.6, who: 'vishwajith', clue: 'shadow' },
    { id: 'doubtMakara', x: 19.5, stand: 21.5, who: 'makara' },
    { id: 'doubtGiriba', x: 33.5, stand: 35.5, who: 'giriba' },
    { id: 'doubtRavana', x: 49.5, stand: 51.5, who: 'ravana' },
  ],
  // Nobody walks into this one: the lie breaking is what starts it.
  boss: { x: 999, at: 72.5, fight: 'kalanath' },

  dream: {
    spots,
    checks: [3, 19, 33, 49, 63],
    heart: 66,
    marks: [69.6, 71.2, 72.8, 74.4],
    questions: QUESTIONS,
  },

  objectives: [
    ['seer', 'Vishwajith waits ahead.'],
    ['doubtMakara', 'Turn the dream (E or Q). Only what casts a shadow will hold you.'],
    ['doubtGiriba', 'Higher stones can be true too. Turn and look before you jump.'],
    ['doubtRavana', 'The truth changes on the way across. Turn while you stand.'],
    ['heart', 'Trust the shadow, not the shape.'],
    [null, 'One arrow. Find the lie.'],
  ],

  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'Kalanath did not attack. He sent dreams. Within a week the company was breaking.'],
      ['vishwajith', 'You are being dreamed. Come. Let us wake up.'],
      ['story', 'The seer struck his staff on the stone, and all of them fell into one dream together. Darani walked ahead.'],
    ] },
    { id: 'seer', when: (s) => s.on.seer, lines: [
      ['vishwajith', 'In here one road shows itself three ways. Turn it, and look.'],
      ['vishwajith', 'A lie casts no shadow. Step only on what does.'],
    ] },
    { id: 'doubtMakara', when: (s) => s.on.doubtMakara, lines: [
      ['makara', 'I had a dream too. None of you ever forgave me.'],
      ['darani', 'That was not us.'],
    ] },
    { id: 'doubtGiriba', when: (s) => s.on.doubtGiriba, lines: [
      ['giriba', 'Kambili said my brothers died for nothing. So I struck him.'],
      ['darani', 'He never said it. You were dreamed.'],
    ] },
    { id: 'doubtRavana', when: (s) => s.on.doubtRavana, lines: [
      ['ravana', 'I saw Makara open the gates to the enemy, Darani. Did you see it too?'],
      ['darani', 'I saw it. That does not make it so.'],
    ] },
    { id: 'heart', when: (s) => s.on.heart, lines: [
      ['makara', 'Darani. It was me who opened the gates.'],
      ['darani', 'Four of you. One is a lie.'],
      ['vishwajith', 'Shadows will not help you now: he has learned that much. Listen to what they remember.'],
      ['vishwajith', 'Ask them what only he would know.'],
      ['story', 'She still had the arrow she had kept since the old tank.'],
    ] },
    ...answered,
    { id: 'missed', when: (s) => s.on.missed, lines: [['vishwajith', 'That memory was true. The dream mends, and the arrow returns. Ask them something else.']] },
    { id: 'broken', when: (s) => s.on.lieShot, lines: [
      ['story', 'The arrow went through the heart of the lie. The dream shattered, and Kalanath stood before them in flesh.'],
      ['kalanath', 'You should have stayed asleep.'],
      ['ravana', 'We are awake now.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'Ravana struck him down, but the shaman’s dagger had opened his arm. Ravana stared at the blood.'],
      ['vishwajith', 'He was no Deva. Only a man.'],
      ['ravana', 'What do the stars say of the war?'],
      ['vishwajith', 'You will win it.'],
      ['story', 'He did not say anything more, and Ravana noticed.'],
    ] },
  ],
};
