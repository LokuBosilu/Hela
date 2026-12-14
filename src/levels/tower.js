// Battle 4: The Tower of Crows. Chara climbs the priests' watchtower unseen, then Darani takes the
// great black bird at the top.
import { box } from './tank.js';

const FLOORS = [0, 3.2, 6.4, 9.6, 12.8];
const storey = (i) => box(`floor${i}`, 6, 22, FLOORS[i] - 0.3, FLOORS[i], -2.2, 0.9, 'ledge');

export const TOWER = {
  id: 'tower',
  length: 26,
  start: { x: 5.6 },
  cast: ['chara'],
  // Those who wait at the foot.
  company: [{ who: 'kambili', x: 0.9 }, { who: 'giriba', x: 2.1 }, { who: 'makara', x: 3 }, { who: 'ravana', x: 3.7 }, { who: 'darani', x: 4.5 }],

  static: [
    box('ground', 0, 26, -3, 0, -5, 1, 'floor'),
    box('endWest', -1, 0, -3, 18),
    box('westWall', 5, 6, FLOORS[1] - 0.3, 18, -2.2, 0.9),
    box('eastWall', 22, 23, -3, 18),
    storey(1), storey(2), storey(3), storey(4),
  ],
  bridges: [], doors: [], levers: [], blocks: [], targets: [], meetings: [],
  ladders: [
    { x: 20.6, y0: FLOORS[0], y1: FLOORS[1] },
    { x: 7.4, y0: FLOORS[1], y1: FLOORS[2] },
    { x: 20.6, y0: FLOORS[2], y1: FLOORS[3] },
    { x: 7.4, y0: FLOORS[3], y1: FLOORS[4] },
  ],

  watch: {
    floors: FLOORS,
    hides: [
      { x: 10.5, floor: 0 }, { x: 16.8, floor: 0 },
      { x: 17, floor: 1 },
      { x: 12.3, floor: 2 }, { x: 16.2, floor: 2 },
      { x: 18, floor: 3 }, { x: 12.5, floor: 3 },
    ],
    guards: [
      { id: 'gateman', floor: 0, from: 13, to: 18.5, face: 1, range: 3.8 },
      { id: 'sentry', floor: 1, from: 9.4, to: 9.4, face: 1, range: 5.5, bell: 'lower' },
      { id: 'walker', floor: 3, from: 10, to: 15.5, face: 1, range: 3.4, bell: 'upper' },
    ],
    crows: [
      { id: 'crowOne', floor: 2, x0: 9, x1: 11.4, period: 3.4, on: 1.7, phase: 0 },
      { id: 'crowTwo', floor: 2, x0: 13.2, x1: 15.4, period: 3.4, on: 1.7, phase: 1.1 },
      { id: 'crowThree', floor: 2, x0: 17, x1: 19.2, period: 3.4, on: 1.7, phase: 2.2 },
      { id: 'crowFour', floor: 3, x0: 8.4, x1: 9.8, period: 4, on: 2, phase: 0 },
    ],
    bells: [{ id: 'lower', x: 21.3, floor: 1, range: 6 }, { id: 'upper', x: 21.3, floor: 3, range: 6 }],
  },

  shot: {
    floor: FLOORS[4], x0: 10, at: 10.6, from: { x: 11.2, y: 13.9 }, start: { x: 13, y: 15 },
    bounds: { x0: 12, x1: 19.5, y0: 13.6, y1: 17 },
    perches: [[14.2, 15.3], [17.8, 14.7], [16, 16.4], [13.2, 16]],
    // Lesser crows that rise and fall between the archer and the perches, once he is wary.
    crows: [{ x: 12.3, y: 14.9, reach: 1.1, period: 2.2, phase: 0 }, { x: 12.9, y: 15.2, reach: 1.2, period: 1.7, phase: 1.2 }],
  },

  objectives: [
    ['floor1', 'A guard walks the yard. Go from shadow to shadow, then climb.'],
    ['floor2', 'He will not leave the ladder. Hide, and ring the bell behind you.'],
    ['floor3', 'Crows. Move only while their eyes are dark.'],
    ['floor4', 'Nearly there, past guard and crow together.'],
    [null, 'The top. The black bird is waiting.'],
  ],

  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'Wherever they went, the Deva were waiting. Darani looked at Makara and said nothing, which was worse than if she had spoken.'],
      ['chara', 'He isn’t your traitor. You’re followed by crows. The priests see through their eyes.'],
      ['chara', 'I have watched you for nine days, and you are very loud. Wait here. I will climb.'],
    ] },
    { id: 'floor1', when: (s) => s.on.floor1, lines: [
      ['chara', 'That one never leaves the ladder. I will slip into the dark, then ring the bell behind me.'],
    ] },
    { id: 'floor2', when: (s) => s.on.floor2, lines: [
      ['chara', 'Crows. When their eyes light, the priests are looking.'],
    ] },
    { id: 'floor3', when: (s) => s.on.floor3, lines: [
      ['chara', 'Nearly. Mind them both.'],
    ] },
    { id: 'top', when: (s) => s.phase === 'shot', lines: [
      ['chara', 'There. Every crow on the island sees through him. Come up, Darani.'],
      ['darani', 'It is dark.'],
      ['chara', 'He has eyes. Aim at those.'],
      ['darani', 'Then let him sit.'],
      ['chara', 'He is old and stubborn. It will take three.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'Darani’s arrow took the great black bird, and across the island the priests’ sight went dark.'],
      ['story', 'On the way back, Darani walked beside Makara for the first time in years. She did not apologise. She handed him her water.'],
    ] },
  ],
};
