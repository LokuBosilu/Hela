// Battle 3: The Duel and the Dead of the Pass. A mountain road, then Giriba, then Kadira's dead.
// The helpers (goatherd, widow, drum boy, lamp keeper) are new, not from the story.
import { box } from './tank.js';

const floor = (id, x0, x1) => box(id, x0, x1, -3, 0, -5, 1, 'floor');

export const PASS = {
  id: 'pass',
  length: 96,
  start: { x: 4 },
  cast: ['ravana', 'makara', 'darani', 'kambili'],

  static: [
    floor('footOfPass', 0, 22),
    floor('highRoad', 30, 96),
    box('endWest', -1, 0, -3, 4),
    box('endEast', 96, 97, -3, 4),
    box('crag', 39, 43, 0, 2.4, -2, 1, 'ledge'),
  ],
  bridges: [box('ropeBridge', 22, 30, -0.3, 0, -0.8, 0.8, 'bridge')],
  doors: [{ id: 'clanGate', x0: 57, x1: 57.6, height: 4, z0: -2, z1: 1, kind: 'gate' }],
  levers: [{ sets: 'clanGate', x: 53.5, reach: 1 }],
  blocks: [{ id: 'fallenStone', width: 1.4, height: 1.2, size: 1.4, start: 34, end: 37.6 }],
  walls: [
    { id: 'slideOne', x0: 12, x1: 12.8, height: 2.4, z0: -5, z1: 1, kind: 'barricade', sets: 'slideOne' },
    { id: 'slideTwo', x0: 67, x1: 67.8, height: 2.4, z0: -5, z1: 1, kind: 'barricade', sets: 'slideTwo' },
  ],
  targets: [{ sets: 'ropeBridge', x: 27.8, y: 2.8, range: 8, tie: [30, 4.4, 0] }],
  meetings: [
    { id: 'goatherd', x: 16, stand: 17.6, who: 'goatherd', clue: 'axe' },
    { id: 'widow', x: 47, stand: 49, who: 'widow', clue: 'oath' },
    { id: 'drumboy', x: 61, stand: 62.8, who: 'drumboy', clue: 'drum' },
    { id: 'keeper', x: 72, stand: 73.8, who: 'keeper', clue: 'flame' },
  ],
  boss: { x: 80, at: 85 },
  // Fought in this order, on the same ground.
  fights: ['duel', 'dead'],

  objectives: [
    ['slideOne', 'Fallen rock blocks the road. Put Kambili in front and charge.'],
    ['goatherd', 'Someone is watching from among the goats.'],
    ['ropeBridge', 'The gorge is too wide. Darani can cut the rope that holds the bridge up.'],
    ['widow', 'The crag is too high. Makara can slide the fallen stone under it.'],
    ['clanGate', 'The clan’s gate is shut. Ravana can work the lever.'],
    ['drumboy', 'A boy is hiding past the gate.'],
    ['slideTwo', 'More fallen rock. Kambili!'],
    ['keeper', 'A lamp burns beside the road.'],
    ['duelDone', 'Giriba holds the pass.'],
    [null, 'Kadira has raised the dead.'],
  ],

  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'The mountain road was held by one man. Four walked up it.'],
    ] },
    { id: 'slideOne', when: (s) => s.on.slideOne, lines: [
      ['kambili', 'Somebody does not want visitors.'],
      ['ravana', 'Then he has not met the right ones.'],
    ] },
    { id: 'goatherd', when: (s) => s.on.goatherd, lines: [
      ['goatherd', 'You are going up to Giriba? I have watched him fight from these rocks.'],
      ['goatherd', 'When he heaves the axe over his head, do not run. Step in close, under it.'],
      ['ravana', 'Under it. I will remember.'],
    ] },
    { id: 'ropeBridge', when: (s) => s.on.ropeBridge, lines: [['darani', 'One rope. He should have used two.']] },
    { id: 'widow', when: (s) => s.on.widow, lines: [
      ['widow', 'My husband was of Giriba’s clan. They are all under this mountain now.'],
      ['widow', 'Every one of his brothers swore to die before he served the Deva. Giriba swore it beside them.'],
      ['makara', 'A hard oath to keep alone.'],
    ] },
    { id: 'clanGate', when: (s) => s.drop.clanGate >= 1, lines: [['ravana', 'Their gate still opens for someone.']] },
    { id: 'drumboy', when: (s) => s.on.drumboy, lines: [
      ['drumboy', 'I carried Kadira’s drum until last night. He follows you. Do not ask what he calls up with it.'],
      ['drumboy', 'They move only while it sounds. Stop the arm that beats it.'],
      ['darani', 'An arm is a small thing. Good.'],
    ] },
    { id: 'keeper', when: (s) => s.on.keeper, lines: [
      ['keeper', 'I keep this lamp so that nothing walks here at night.'],
      ['keeper', 'What has been raised cannot bear a flame.'],
      ['kambili', 'Fire I know.'],
    ] },
    { id: 'giriba', when: (s) => s.phase === 'boss', lines: [
      ['giriba', 'No army passes.'],
      ['ravana', 'We are four.'],
      ['giriba', 'You have the eyes of an army.'],
      ['ravana', 'Then try me alone. The others will stand back.'],
    ] },
    { id: 'kadira', when: (s) => s.on.duelDone, lines: [
      ['story', 'They had fought from noon until sunset, and neither could lift his arms. Then the mountain began to moan.'],
      ['story', 'Kadira, a shaman who had sold himself to the priests, was beating his drum. The dead of the pass rose.'],
      ['giriba', 'My brothers. Those are my brothers’ faces.'],
      ['story', 'The giant who feared nothing dropped his axe.'],
      ['ravana', 'Stand around him. All sides.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'The dead lay down again. Kadira’s power was broken, and he was not seen on the mountain after.'],
      ['giriba', 'I have guarded this road for my clan. Now I will walk it for them.'],
    ] },
  ],
};
