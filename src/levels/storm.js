// Battle 7: The Battle of the Storm. Mega takes them into the storm; Ravana hauls ropes through the
// night, Giriba cuts the anchor lines at dawn, and Darani sets the fleet alight.

export const STORM = {
  id: 'storm',
  length: 26,
  start: { x: 12 },
  cast: ['ravana'],

  static: [], bridges: [], doors: [], levers: [], blocks: [], targets: [], meetings: [],

  storm: {
    deck: {
      x0: 3, x1: 21,
      stations: [{ x: 5, name: 'Stern line' }, { x: 9.7, name: 'Main sheet' }, { x: 14.3, name: 'Fore sail' }, { x: 19, name: 'Bow line' }],
      calls: [2, 0, 3, 1, 3, 0, 2, 1], // eight ropes until dawn
      barrels: [7.5, 17],
    },
    fleet: { x: [6, 10.5, 15, 19.5], range: [3, 22.5] },
    archer: {
      from: { x: 3.4, y: 1.1 }, start: { x: 9, y: 2.6 }, bounds: { x0: 5, x1: 23, y0: 0.8, y1: 4.6 },
      sails: [{ y: 2.5 }, { y: 3 }, { y: 2.4 }, { y: 2.9 }],
    },
  },

  objectives: [
    ['dawn', 'Haul the rope the crew calls. Grip one when the big wave comes.'],
    ['tangled', 'Cut the anchor lines. Let the wind carry each ship into her neighbour.'],
    [null, 'Two sails alight together, and they cannot put it out.'],
  ],

  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'They reached the coast with General Durjaya’s army behind them and his fleet in front. Mega, commander of the free Naga, watched from his ship.'],
      ['mega', 'Kings come to us when they need boats. Then they forget us.'],
      ['ravana', 'Then do not give me boats. Let me sail with you, and judge me.'],
      ['story', 'A storm was coming in. Mega sailed straight into it.'],
      ['sailor', 'You. King. When I call a rope, haul it. When the big one comes, hold on to something.'],
    ] },
    { id: 'half', when: (s) => s.storm.part === 'night' && s.storm.hauled >= 4, lines: [
      ['sailor', 'Half the night gone, and you are still aboard.'],
      ['mega', 'Hm. He takes orders from fishermen.'],
    ] },
    { id: 'dawn', when: (s) => s.on.dawn, lines: [
      ['story', 'By dawn Mega had made up his mind. They came out of the storm behind Durjaya’s fleet.'],
      ['mega', 'There. At anchor, every one of them looking the other way.'],
      ['giriba', 'I will take the skiff and the axe.'],
      ['mega', 'Watch the pennants, big man. Cut a ship loose in the wrong wind and she is gone. And mind their lanterns.'],
    ] },
    { id: 'strayed', when: (s) => s.on.strayed, lines: [
      ['mega', 'She has drifted clear, and they are awake. Pull back, and we come at them again.'],
    ] },
    { id: 'tangled', when: (s) => s.on.tangled, lines: [
      ['giriba', 'They are all in one heap.'],
      ['mega', 'Archer. Their sails are wet, and they have buckets. One fire they will beat out.'],
      ['darani', 'Then I will not give them one.'],
    ] },
    { id: 'doused', when: (s) => s.on.doused, lines: [
      ['mega', 'Out. Light the one beside it before they reach it.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['story', 'Giriba cut the anchor lines, Darani’s fire arrows lit the sails, and the tribute ships went down with their holds empty.'],
      ['mega', 'The sea is closed. Let them come and ask me to open it.'],
      ['ravana', 'And the boats?'],
      ['mega', 'Ships. And you may borrow one. I am coming with it.'],
    ] },
  ],
};
