// Prologue: The Old Tank. A side-view walk with no boss, teaching the line and three skills.
// x runs left to right, y is up. z only matters to the drawing.
export const box = (id, x0, x1, y0, y1, z0 = -5, z1 = 1, kind = 'stone') => ({ id, x0, x1, y0, y1, z0, z1, kind });

const floor = (id, x0, x1) => box(id, x0, x1, -3, 0, -5, 1, 'floor');

export const TANK = {
  id: 'tank',
  length: 52,
  start: { x: 5 },
  exit: { x0: 42, x1: 47 },

  static: [
    floor('bankWest', 0, 10),
    floor('causewayEast', 15, 52),
    box('endWest', -1, 0, -3, 4),
    box('endEast', 52, 53, -3, 4),
    // Too high to jump without a stone to step from.
    box('terrace', 24, 28, 0, 2.4, -2, 1, 'ledge'),
    // Hanging creepers: you walk under them, arrows do not pass.
    { ...box('screen', 33, 35.5, 2, 2.6, -0.4, 0.4, 'screen'), thin: true },
  ],
  // Solids that appear once their flag is set.
  bridges: [box('causeway', 10, 15, -0.3, 0, -0.8, 0.8, 'bridge')],
  // Walls that sink into the ground once their flag is set.
  doors: [{ id: 'gate', x0: 38, x1: 38.6, height: 4, z0: -2, z1: 1, kind: 'gate' }],
  levers: [{ sets: 'causeway', x: 8, reach: 1 }],
  // Stones Makara slides along the path. x is the left face.
  blocks: [{ id: 'stepStone', width: 1.4, height: 1.2, size: 1.4, start: 19, end: 22.6 }],
  // Rope knots Darani can shoot. `tie` is where the rope runs to.
  targets: [{ sets: 'gate', x: 37.2, y: 3.2, range: 6, tie: [38.3, 4.2, 0] }],
  meetings: [{ id: 'up', x: 28.4 }],

  objectives: [
    ['causeway', 'The causeway is down. Ravana can pull the lever.'],
    ['up', 'A wall too high to jump. Makara can slide the stone under it.'],
    ['gate', 'A rope holds the gate. Darani can shoot the knot, if nothing is in the way.'],
    [null, 'Walk to the oath stone.'],
  ],

  // Each scene plays once, the first time its condition is true. 'story' lines have no speaker.
  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'Lanka, many years ago. Three children at the great tank, an hour before dark.'],
      ['makara', 'That stone on the far bank is a Deva fort. We take it before the sun goes down.'],
      ['darani', 'It is a rock.'],
      ['makara', 'It is a fort. Ravana goes first. He climbs like a monkey.'],
      ['ravana', 'Stay close behind me. The causeway is down, but that old lever should lift it.'],
    ] },
    { id: 'causeway', when: (s) => s.on.causeway && s.body.grounded, lines: [
      ['ravana', 'The planks are up. Follow me!'],
      ['makara', 'That wall is too high. Let me go in front, and watch how a commander does this.'],
      ['darani', 'You mean how a commander pushes a stone.'],
    ] },
    { id: 'up', when: (s) => s.on.up, lines: [
      ['darani', 'The gate is tied off up there. I cannot see the knot through leaves. Let me lead and find my angle.'],
    ] },
    { id: 'gate', when: (s) => s.drop.gate >= 1, lines: [
      ['ravana', 'Through a gap that small?'],
      ['darani', 'I can shoot a falling leaf. You may remember. I have mentioned it.'],
      ['makara', 'A fort is not taken until everyone is inside it. Walk.'],
    ] },
    { id: 'oath', when: (s) => s.won, lines: [
      ['story', 'The sun went down into the tank. None of them wanted to go home.'],
      ['makara', 'We took it. So now we swear something.'],
      ['darani', 'Swear what? It is still a rock.'],
      ['ravana', 'The water. All of it, and everything it grows. The ships carry it away and nothing comes back.'],
      ['ravana', 'One day, the water and everything it grows will be ours again.'],
      ['makara', 'Ours again.'],
      ['darani', 'Ours again.'],
      ['story', 'They would grow up, and they would disagree about how.'],
    ] },
  ],
};

export const nextScene = (level, state, seen) => level.scenes.find((sc) => !seen.has(sc.id) && sc.when(state));
export const objective = (level, state) => level.objectives.find(([flag]) => !flag || !state.on[flag])[1];
