// Battle 8: The Taking of Lankapura. Seven short stages, each won with the skill that companion was
// chosen for. Each stage is a level of its own, so a mistake never sends anyone further back.
import { TANK, box } from './tank.js';

const bare = { static: [], bridges: [], doors: [], levers: [], blocks: [], targets: [], meetings: [] };

// ---- 1. the water tunnels: Chara -----------------------------------------------------------------
export const TUNNELS = {
  ...bare,
  id: 'tunnels',
  length: 38,
  start: { x: 2 },
  cast: ['chara'],
  hint: 'Arrows walk. E throws a pebble at the bell, or turns the sluice wheel.',
  exit: { x0: 33, x1: 37 },
  static: [box('ground', -1, 38, -3, 0, -5, 1, 'floor'), box('endWest', -1, 0, -3, 6), box('endEast', 37.5, 38.5, -3, 6)],
  doors: [{ id: 'sluice', x0: 31.5, x1: 32.1, height: 3.2, z0: -2, z1: 1, kind: 'gate' }],
  levers: [{ sets: 'sluice', x: 29.5, reach: 1, any: true }],
  watch: {
    floors: [0],
    hides: [{ x: 5, floor: 0 }, { x: 11, floor: 0 }, { x: 16, floor: 0 }, { x: 27, floor: 0 }],
    guards: [
      { id: 'walker', floor: 0, from: 7.5, to: 13.5, face: 1, range: 3.4 },
      { id: 'sentry', floor: 0, from: 23, to: 23, face: -1, range: 5, bell: 'drip' },
    ],
    crows: [],
    bells: [{ id: 'drip', x: 13.8, floor: 0, range: 4 }],
  },
  objectives: [
    ['sluice', 'Past the guards to the sluice wheel. Stay in the shadows.'],
    [null, 'The water way is open. Go through.'],
  ],
  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'They came at night. Somewhere under the walls of Lankapura, the old water tunnels still ran to the river.'],
      ['chara', 'Messengers know every drain in this city. There are two men down here. Neither is very clever.'],
      ['chara', 'One walks. One will not move unless something rings behind me.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'Chara opened the way through the old water tunnels.'],
      ['chara', 'I used to leave by this door. First time I have held it open.'],
    ] },
  ],
};

// ---- 2. the harbour: Mega ------------------------------------------------------------------------
export const HARBOUR = {
  ...bare,
  id: 'harbour',
  length: 26,
  start: { x: 2.5 },
  cast: ['mega'],
  city: {
    kind: 'harbour',
    quay: { x0: 2, x1: 22 },
    winches: [{ x: 6 }, { x: 12.5 }, { x: 19 }],
    lamps: [{ from: 3, to: 13, period: 7, phase: 0 }, { from: 12, to: 22, period: 8, phase: 3 }],
  },
  objectives: [[null, 'Raise the sea chain. Wind all three winches.']],
  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['mega', 'The great chain lies on the harbour bed. Raise it, and nothing with a keel gets in to help them.'],
      ['mega', 'Three winches. Their watchmen have lanterns. I have patience, apparently. It is new.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'The chain rose dripping across the harbour mouth. Mega sealed the harbour.'],
      ['mega', 'No help is coming for them. Do the loud part.'],
    ] },
  ],
};

// ---- 3. the walls: Darani ------------------------------------------------------------------------
export const WALLS = {
  ...bare,
  id: 'walls',
  length: 24,
  start: { x: 4 },
  cast: ['darani'],
  city: {
    kind: 'walls',
    from: { x: 4, y: 1.1 },
    start: { x: 12, y: 3 },
    bounds: { x0: 7, x1: 20, y0: 1.2, y1: 5.6 },
    crenels: [{ x: 10, y: 3.6 }, { x: 12.8, y: 4.3 }, { x: 15.4, y: 3.6 }, { x: 18, y: 4.3 }, { x: 14, y: 2.1 }],
    waves: [[1], [2], [0], [3, 1], [4, 2], [0, 3], [1, 2, 4]],
  },
  objectives: [[null, 'Clear the wall. Shoot each guard before he looses on those below.']],
  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'Below the wall, the farmers waited in the dark with Kambili’s weapons in their hands.'],
      ['darani', 'Every man on that wall can see them. So none of those men may loose.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'Darani cleared the walls.'],
      ['darani', 'Giriba. It is quiet now. Your turn to make it loud.'],
    ] },
  ],
};

// ---- 4. the gate: Giriba -------------------------------------------------------------------------
export const GATE = {
  ...bare,
  id: 'gate',
  length: 20,
  start: { x: 9 },
  cast: ['giriba'],
  city: { kind: 'gate', x0: 3, x1: 13.2, reach: 11.8, clear: 10.4 },
  objectives: [[null, 'Break the gate. Swing as the mark crosses the middle.']],
  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'The palace gate was as thick as a man is tall. Behind Giriba, ten thousand farmers held their breath.'],
      ['giriba', 'My brothers held a gate like this. From the other side.'],
      ['farmer', 'They have stones up there, big man. When you hear them shout, step back.'],
    ] },
    { id: 'half', when: (s) => s.city?.blows >= 4, lines: [['farmer', 'It is splitting! Again!']] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'Giriba broke the gate, and the farmers poured through it with Kambili’s weapons.'],
      ['giriba', 'Go. I will hold it open.'],
    ] },
  ],
};

// ---- 5. the square: Makara -----------------------------------------------------------------------
// What his old soldiers ask him. One answer to each is honest and not proud.
const DOUBTS = [
  { says: 'You deserted us. Why should we listen to a man who ran?', answers: [
    { says: 'Because I am still your commander.', reply: ['soldier', 'You gave that up with your sword.'] },
    { says: 'I did not run from you. I ran from the order. I am standing here now.', true: true, reply: ['story', 'One sword fell to the stones.'] },
    { says: 'You would have run too, if you had been brave enough.', reply: ['soldier', 'Brave, is it? Come and see.'] },
  ] },
  { says: 'If we drop our swords, the priests will take our families.', answers: [
    { says: 'Let them try. I will have every priest’s head.', reply: ['soldier', 'And how many of ours first?'] },
    { says: 'No harm will come to them. I swear it on the king’s seal.', reply: ['soldier', 'We have seen who holds that seal.'] },
    { says: 'The priests are behind a broken gate. Your families are outside it, with us.', true: true, reply: ['story', 'Then ten swords.'] },
  ] },
  { says: 'They will call us traitors. What are we, if not the king’s men?', answers: [
    { says: 'The king never ruled. Stop being a priest’s men, and go home your mother’s sons.', true: true, reply: ['story', 'Then a hundred.'] },
    { says: 'Win with us, and nobody will dare call you anything but heroes.', reply: ['soldier', 'They said that to us in the temple, too.'] },
    { says: 'Then be my men. I will look after you.', reply: ['soldier', 'You looked after us by leaving.'] },
  ] },
  { says: 'And the village, commander? Did you burn it?', answers: [
    { says: 'That is between me and the people in it.', reply: ['soldier', 'Then it is burned, and you will not say it.'] },
    { says: 'What matters is what we do tonight.', reply: ['soldier', 'It matters to us.'] },
    { says: 'No. I opened the back gate, and drove my Deva sword into the ground.', true: true, reply: ['story', 'Then the rest.'] },
  ] },
];

export const SQUARE = {
  ...bare,
  id: 'square',
  length: 22,
  start: { x: 8 },
  cast: ['makara'],
  city: { kind: 'square', doubts: DOUBTS },
  objectives: [[null, 'Answer them.']],
  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'In the square, Makara faced the soldiers he had once commanded.'],
      ['makara', 'You know me. I was given an order to burn our own people. How many of you were given the same?'],
    ] },
    ...DOUBTS.flatMap((d, q) => d.answers.map((a, n) => ({
      id: `said${q}-${n}`,
      when: (s) => s.city?.said === `${q}-${n}`,
      lines: [['makara', a.says], a.reply],
    }))),
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'Outside the palace not one of them lifted a blade against him again.'],
      ['makara', 'Stand up. Stay with the wounded. There will be wounded.'],
    ] },
  ],
};

// ---- 6. the palace steps: the two generals -------------------------------------------------------
const floor = box('ground', -4, 30, -3, 0, -8, 3, 'floor');
export const STEPS = {
  ...bare,
  id: 'steps',
  length: 30,
  start: { x: 10 },
  cast: ['ravana', 'makara', 'darani', 'kambili', 'peshali'],
  static: [floor],
  boss: { x: 10, at: 14, fight: 'steps1' },
  fights: ['steps1', 'steps2'],
  objectives: [[null, 'Viraja and Durjaya stand on the palace steps.']],
  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'Viraja and Durjaya made their last stand on the palace steps.'],
      ['viraja', 'The deserter, the blacksmith and the king of mud. Is this all?'],
      ['durjaya', 'You sank my fleet. I have counted what it cost. I will have it back from you.'],
      ['peshali', 'Fight them. I will keep you standing. All of you, and anyone else still breathing.'],
    ] },
    { id: 'first', when: (s) => s.on.steps1Done, lines: [
      ['story', 'Durjaya went down on the third step and did not rise.'],
      ['viraja', 'He was a clerk with a sword. I am not.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'There Viraja fell, beside Durjaya. Peshali moved through the smoke, healing anyone who was still breathing.'],
      ['ravana', 'Stay with them. The last door is mine.'],
    ] },
  ],
};

// ---- the first morning, beside the old tank -----------------------------------------------------
export const CROWNING = {
  ...TANK,
  id: 'crowning',
  start: { x: 30 },
  on: { causeway: true },
  doors: [], levers: [], blocks: [], targets: [], meetings: [],
  extras: [{ name: 'kaikasi', x: 45.6, z: -0.5 }],
  hint: 'Arrows walk. Go down to the water.',
  objectives: [[null, 'Walk to the old tank.']],
  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'At sunrise the granaries were opened. For the first time in two generations, the grain stayed on the island.'],
      ['makara', 'They wanted to crown you in the palace. Darani told them where you would rather be.'],
      ['darani', 'I said it is still a rock. He said it is a fort.'],
    ] },
    { id: 'peacock', when: (s) => s.body.x >= 37, lines: [
      ['story', 'Under the palace, Kambili had found a locked hall. Inside stood a vast wooden peacock, unfinished, its wings folded.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'Ravana was crowned not in the palace but beside the old tank, where three children had once sworn an oath.'],
      ['kaikasi', 'Your grandfather’s line comes home. Kneel, my son.'],
      ['ravana', 'The water, and everything it grows.'],
      ['makara', 'Ours again.'],
      ['darani', 'Ours again.'],
      ['story', 'On his high rock, Vishwajith watched the northern horizon and said nothing.'],
      ['story', 'Across the sea, a great king read a short message twice. Then he sent for his shipbuilders.'],
    ] },
  ],
};

// ---- 7. the throne hall --------------------------------------------------------------------------
export const THRONE = {
  ...bare,
  id: 'throne',
  length: 22,
  start: { x: 8 },
  cast: ['ravana'],
  city: {
    kind: 'throne', x0: 2.5, x1: 15, strikeAt: 13.6, stone: 8.5,
    friends: [{ name: 'makara', x: 4 }, { name: 'darani', x: 7 }, { name: 'kambili', x: 10.5 }, { name: 'peshali', x: 13 }],
    order: [0, 2, 1, 3, 0],
  },
  objectives: [[null, 'Somadatta waits beside the black stone.']],
  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['somadatta', 'Nine kings have pulled at this sword. It does not move. Lanka has no true king. That is why it needs us.'],
      ['story', 'He spoke his final curse, and it rose as a serpent of black fire, made from every oath the island had been forced to swear.'],
    ] },
    { id: 'shatter', when: (s) => s.city?.stage === 'guard', lines: [
      ['story', 'The old blade held for one blow, then shattered.'],
      ['story', 'The fire could not kill Ravana, so it turned on the others.'],
    ] },
    { id: 'stone', when: (s) => s.city?.stage === 'draw', lines: [
      ['story', 'He threw himself between them, and was driven back against the stone. His hand closed on the hilt.'],
      ['story', 'He did not think of the throne. He thought of the starving village, the black wells, and eight people who had followed him here.'],
    ] },
    { id: 'moon', when: (s) => s.city?.stage === 'stroke', lines: [
      ['story', 'The stone let go. The Chandrahasa came free without a sound, and moonlight filled a hall that had no windows.'],
      ['story', 'Outside, the fighting stopped. Soldiers on both sides saw the light and knelt.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'With one stroke, Ravana cut the serpent in two. The curse turned back on its maker, and Somadatta was gone.'],
      ['ravana', 'You carried me far enough, Grandfather.'],
      ['story', 'Behind the throne, King Kubera sat on the floor with his crown in his lap.'],
      ['kubera', 'I never ruled. I only signed.'],
      ['ravana', 'I know, brother. There is a ship for you, and a message for the king of Dambadiva.'],
      ['ravana', 'Lanka is not yours. It never was.'],
    ] },
  ],
};
