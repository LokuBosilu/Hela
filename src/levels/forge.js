// Battle 2: The Siege of the Forge. A side-view road with people who help, ending at Viraja.
// The helpers (bellows girl, charcoal burner, deserter) are new, not from the story.
import { box } from './tank.js';

const floor = (id, x0, x1) => box(id, x0, x1, -3, 0, -5, 1, 'floor');
// Smoke hanging between the road and a standard: you walk under it, arrows do not pass.
const smoke = (id, x0, x1) => ({ ...box(id, x0, x1, 1.6, 3, -0.6, 0.6, 'screen'), thin: true });
const line = (id, x, needs) => ({ id, x0: x, x1: x + 0.6, height: 3, z0: -5, z1: 1, kind: 'line', needs, sets: id });

export const FORGE = {
  id: 'forge',
  length: 92,
  start: { x: 4 },

  static: [
    floor('yardWest', 0, 21),
    floor('yardEast', 29, 92),
    box('endWest', -1, 0, -3, 4),
    box('endEast', 92, 93, -3, 4),
    box('ledge', 40, 44, 0, 2.4, -2, 1, 'ledge'),
    smoke('smokeOne', 51, 52.4),
    smoke('smokeTwo', 66, 67.4),
  ],
  bridges: [box('bridge', 21, 29, -0.3, 0, -0.8, 0.8, 'bridge')],
  doors: [],
  levers: [],
  blocks: [{ id: 'anvilStone', width: 1.4, height: 1.2, size: 1.4, start: 35, end: 38.6 }],
  // Solid until Kambili charges them. `needs` must be true first.
  walls: [
    { id: 'barricade', x0: 13, x1: 13.8, height: 2.4, z0: -5, z1: 1, kind: 'barricade', sets: 'barricade' },
    line('line1', 55, 'broken1'),
    line('line2', 70, 'broken2'),
  ],
  targets: [
    { sets: 'bridge', x: 26.8, y: 2.8, range: 8, tie: [29, 4.4, 0] },
    { sets: 'broken1', needs: 'burner', x: 54.6, y: 2.4, range: 5, tie: [55.3, 3.4, 0] },
    { sets: 'broken2', needs: 'deserter', x: 69.6, y: 2.4, range: 5, tie: [70.3, 3.4, 0] },
  ],
  // People on the road. `stand` is where they wait; their scene starts when the leader reaches `x`.
  meetings: [
    { id: 'joined', x: 8, stand: 10, who: 'kambili', joins: 'kambili' },
    { id: 'girl', x: 17, stand: 18.6, who: 'girl', clue: 'fire' },
    { id: 'burner', x: 46.5, stand: 48.8, who: 'burner', clue: 'girth' },
    { id: 'deserter', x: 60, stand: 61.6, who: 'deserter', clue: 'sabre' },
  ],
  boss: { x: 78, at: 83 },

  objectives: [
    ['joined', 'The forge is burning. Someone is shouting. Go and see.'],
    ['barricade', 'Burning carts block the road. Put Kambili in front and charge.'],
    ['girl', 'Someone is hiding past the carts.'],
    ['bridge', 'The trench is too wide. Darani can shoot the rope that holds the bridge up.'],
    ['burner', 'The ledge is too high. Makara can slide the anvil stone under it.'],
    ['broken1', 'A line of riders. Darani: shoot their standard from past the smoke.'],
    ['line1', 'The line is loose. Kambili, charge it!'],
    ['deserter', 'Someone in Deva colours is waving at you.'],
    ['broken2', 'The last line. Shoot the standard.'],
    ['line2', 'Charge!'],
    [null, 'Viraja is at the gate.'],
  ],

  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'The iron hills. The three friends arrive after the attack has begun, and the forge is already burning.'],
    ] },
    { id: 'joined', when: (s) => s.on.joined, lines: [
      ['story', 'Out of the fire bursts a rider on a black horse, a hammer in his hand, laughing.'],
      ['kambili', 'Are you here to rob me too?'],
      ['ravana', 'To ask you!'],
      ['kambili', 'That’s new! Ask later. Fall in, and I will get us through.'],
    ] },
    { id: 'barricade', when: (s) => s.on.barricade, lines: [
      ['makara', 'General Viraja. A thousand horsemen. We cannot beat them in the open.'],
      ['makara', 'So we do not fight a thousand. We go to the one.'],
    ] },
    { id: 'girl', when: (s) => s.on.girl, lines: [
      ['girl', 'I work the bellows. I saw him ride in. When a spark flew, his horse nearly threw him.'],
      ['girl', 'That horse fears fire.'],
      ['darani', 'Then I will bring it some.'],
    ] },
    { id: 'bridge', when: (s) => s.on.bridge, lines: [['kambili', 'My own bridge, and you shoot it down. Good shot.']] },
    { id: 'burner', when: (s) => s.on.burner, lines: [
      ['burner', 'Through my kilns is the short way. And hear this: he made our saddler mend his girth at spear point.'],
      ['burner', 'The man mended it badly.'],
      ['kambili', 'One good blow, then. I have the hammer for it.'],
    ] },
    { id: 'deserter', when: (s) => s.on.deserter, lines: [
      ['deserter', 'I will not burn another forge for him. Listen.'],
      ['deserter', 'He lifts his sabre high before he rides men down. Get behind a shield when you see it.'],
      ['makara', 'Mine will do.'],
    ] },
    { id: 'boss', when: (s) => s.phase === 'boss', lines: [
      ['viraja', 'A thousand horse, and I am troubled by four children?'],
      ['kambili', 'Three children. And me.'],
      ['viraja', 'Come, then.'],
      ['ravana', 'Around him. All sides.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'At dawn Ravana pulled the general from his saddle and sent him home on foot.'],
      ['story', 'Kambili looked at his ruined forge.'],
      ['kambili', 'I do not make weapons for kings. I make them for causes. Which are you?'],
      ['ravana', 'Ask me when it is over.'],
      ['story', 'Kambili liked that answer. In the last heat of his forge, he gave Sumali’s worn sword a new edge.'],
      ['kambili', 'It will carry you to Lankapura. It will not carry you further.'],
    ] },
  ],
};
