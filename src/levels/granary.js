// Battle 1: The Burning Granary. Makara is ordered to burn a starving village; instead he takes its
// families out through the back gate.
import { box } from './tank.js';

export const GRANARY = {
  id: 'granary',
  length: 44,
  start: { x: 40 },
  cast: ['makara'],
  names: { burner: 'Old farmer' },

  static: [box('ground', -1, 45, -3, 0, -5, 1, 'floor')],
  bridges: [], doors: [], levers: [], blocks: [], targets: [], meetings: [],

  granary: {
    gate: { x: 3.5 },
    front: 46,
    clock: 180,
    wells: [{ x: 19 }, { x: 36 }],
    families: [
      { id: 'near', x: 13, who: ['widow', 'girl'] },
      { id: 'store', x: 24, who: ['burner', 'goatherd', 'drumboy'] },
      { id: 'far', x: 33.5, who: ['keeper', 'girl'] },
    ],
    soldiers: [
      { id: 'gateGuard', from: 6.5, to: 10.5 },
      { id: 'wellGuard', from: 15.5, to: 21.5 },
      { id: 'storeGuard', from: 26.5, to: 31 },
    ],
    fires: [
      { id: 'thatch', x: 29, at: 30 },
      { id: 'cart', x: 16.5, at: 60 },
      { id: 'byre', x: 22, at: 90 },
      { id: 'fence', x: 9, at: 120 },
    ],
  },

  objectives: [
    ['gate', 'Open the back gate, at the far left of the village.'],
    ['saved1', 'Call a family (E at their door) and walk them to the gate, unseen.'],
    ['saved2', 'Two more homes. Order soldiers to the front to clear the way.'],
    ['allOut', 'One family left. Water from a well puts out the fire.'],
    [null, 'They are all out. Go to the gate, and drive your sword into the ground.'],
  ],

  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'The rains failed, but the tribute was not lowered. Makara was sent to a starving village that had barred its granary, with a sealed order: burn it, and everyone inside the walls.'],
      ['makara', 'The king’s seal. But that is a priest’s hand. Kubera rules nothing.'],
      ['soldier', 'Commander? We wait on your word to light it.'],
      ['makara', 'Then wait. I will see to the back myself.'],
    ] },
    { id: 'gate', when: (s) => s.on.gate, lines: [
      ['makara', 'The gate is open. My own men must not see them leave. They still take my orders, for tonight.'],
    ] },
    { id: 'first', when: (s) => s.on.saved1, lines: [
      ['widow', 'You wear their armour.'],
      ['makara', 'Not for much longer. Keep to the trees.'],
    ] },
    { id: 'second', when: (s) => s.on.saved2, lines: [
      ['burner', 'The grain was our lives. Now you give us our lives instead.'],
    ] },
    { id: 'allOut', when: (s) => s.on.allOut, lines: [
      ['makara', 'That is all of them.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'Makara opened the back gate, led the villagers into the forest, and drove his Deva sword into the ground.'],
      ['makara', 'I cannot go back. Good.'],
      ['story', 'He found Ravana and Darani at the old tank. Darani’s arrow was already drawn.'],
    ] },
  ],
};
