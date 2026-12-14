// Battle 5: The Curse of the Black Wells. Ravana climbs the falls for the only flower that cures the
// curse, while Peshali keeps Makara and the valley alive.
import { box } from './tank.js';

export const WELLS = {
  id: 'wells',
  length: 30,
  start: { x: 21.5 }, // under falling stones, so he has to move
  cast: ['ravana', 'peshali'],

  static: [box('ground', -1, 30, -3, 0, -5, 1, 'floor')],
  bridges: [], doors: [], levers: [], blocks: [], targets: [], meetings: [],

  wells: {
    start: 4.5,
    valley: { x0: 1, x1: 13.5 },
    face: { x0: 16, x1: 28, ledges: [0, 7, 14, 21, 27] },
    pot: { x: 2.6 },
    sick: [
      { id: 'makara', who: 'makara', x: 5.6, health: 0.85, lasts: 48 },
      { id: 'widow', who: 'widow', x: 7.8, health: 0.95, lasts: 75 },
      { id: 'rebel', who: 'goatherd', x: 10, health: 0.8, lasts: 70 },
      { id: 'deva', who: 'soldier', x: 12.2, health: 0.9, lasts: 80 },
    ],
    stones: [
      { x: 18.2, y0: 1.5, y1: 9, period: 3, phase: 0 },
      { x: 21.5, y0: 1.5, y1: 9, period: 2.6, phase: 1.1 },
      { x: 24.8, y0: 1.5, y1: 9, period: 3.4, phase: 2 },
      { x: 17.6, y0: 16.8, y1: 23, period: 3.2, phase: 0.6 },
      { x: 22.5, y0: 16.8, y1: 23, period: 2.8, phase: 1.7 },
    ],
    water: [
      { y0: 12.8, y1: 13.4, period: 3.4, on: 1.3, phase: 0 },
      { y0: 26, y1: 26.5, period: 3.2, on: 1.2, phase: 1.5 },
    ],
    loose: [
      { x0: 16, x1: 22, y0: 8.4, y1: 9.6 },
      { x0: 20.5, x1: 28, y0: 11, y1: 12.2 },
      { x0: 16, x1: 25, y0: 15.4, y1: 16.6 },
      { x0: 19, x1: 28, y0: 18, y1: 19.2 },
      { x0: 16, x1: 19, y0: 22.3, y1: 23.5 },
      { x0: 20.6, x1: 23.4, y0: 22.3, y1: 23.5 },
      { x0: 25.2, x1: 28, y0: 22.3, y1: 23.5 },
      { x0: 16, x1: 20.8, y0: 24.5, y1: 25.6 },
      { x0: 22.6, x1: 28, y0: 24.5, y1: 25.6 },
    ],
    visions: [
      { id: 'darani', who: 'darani', y0: 7.6, y1: 14, words: 'Darani lies where you told her to stand. She waited for you.' },
      { id: 'giriba', who: 'giriba', y0: 14.6, y1: 21, words: 'Giriba does not rise. He broke his oath to follow you.' },
      { id: 'makara', who: 'makara', y0: 21.6, y1: 27, words: 'Makara stops breathing. You brought him to this water.' },
    ],
  },

  objectives: [
    ['ledge1', 'Climb the falls. Dodge the falling stones; Tab goes back to Peshali from a ledge.'],
    ['ledge2', 'Mark the cracked rock before the curse hides it. Keep hold, or you slide.'],
    ['ledge3', 'It is not true. Climb.'],
    ['ledge4', 'The last of it. The flower is above you.'],
    [null, 'The flower.'],
  ],

  scenes: [
    { id: 'intro', when: () => true, lines: [
      ['story', 'The priests could no longer see them, so they cursed the land instead. In the valley ahead, every well turned black.'],
      ['story', 'Ravana drank and suffered, but the boon held. Makara drank, and began to die.'],
      ['peshali', 'The cure is a flower that grows at the top of the falls. The curse guards it. I cannot leave my patients.'],
      ['ravana', 'Then keep them breathing. I will climb.'],
      ['peshali', 'Climb. When you can stand, look in on us: brew at the pot, and give the cup to whoever is weakest.'],
    ] },
    { id: 'ledge1', when: (s) => s.on.ledge1, lines: [
      ['ravana', 'The rock above is cracked. I had better remember where. Something is coming for my eyes.'],
    ] },
    { id: 'ledge2', when: (s) => s.on.ledge2, lines: [
      ['ravana', 'That was not Darani. Darani is alive.'],
    ] },
    { id: 'ledge3', when: (s) => s.on.ledge3, lines: [
      ['ravana', 'Every one of them followed me. I cannot be killed. They can.'],
    ] },
    { id: 'end', when: (s) => s.won, lines: [
      ['ravana', 'Yes, they can die. That is why I do not stop.'],
      ['story', 'He climbed through it, and came back with bleeding hands and the flower. Makara lived. The wells ran clear.'],
      ['peshali', 'I will come, on one condition. You never spend a life because it is easy.'],
      ['ravana', 'And if I do?'],
      ['peshali', 'Then I will be the one who stops you.'],
    ] },
  ],
};
