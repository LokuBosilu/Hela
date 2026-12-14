// The boss fights, in turns. Pure rules. Each round the enemy shows what it means to do, every hero
// takes one move, then it acts. The clues met on the road unlock the moves that can beat it.

export const HEARTS = 5, GUARD = 8;

export const INTENT = {
  sabre: { text: 'Viraja raises his sabre to strike.', harm: 1, hurt: 'The sabre finds its mark. One heart.' },
  trample: { text: 'Viraja lifts his sabre high. He is going to ride you all down.', harm: 2, hurt: 'The horse rides over you. Two hearts.' },
  rally: { text: 'Viraja is calling his men to close his guard.', harm: 0, guard: 3, does: 'His men close ranks. His guard is stronger.' },

  sweep: { text: 'Giriba draws the axe back for a wide sweep.', harm: 1, hurt: 'The flat of the axe sweeps you off your feet. One heart.' },
  overhead: { text: 'Giriba heaves the axe high over his head.', harm: 2, hurt: 'The blow shakes the mountain, and you with it. Two hearts.' },
  lean: { text: 'Giriba leans on his axe to catch his breath.', harm: 0, does: 'Giriba wipes the sweat from his eyes and lifts the axe again.' },

  claw: { text: 'The dead reach out, wearing faces he knows.', harm: 1, hurt: 'Cold hands tear at you. One heart.' },
  surge: { text: 'Kadira beats faster. The dead are about to rush you all.', harm: 2, hurt: 'The dead pour over you. Two hearts.' },
  drumroll: { text: 'Kadira rolls the drum to call more of them up.', harm: 0, guard: 3, does: 'The mountain gives up more of its dead.' },

  spear: { text: 'Durjaya levels his spear and picks his man.', harm: 1, hurt: 'The spear goes through your guard. One heart.' },
  volley: { text: 'Durjaya raises his hand. His marines are about to loose from above.', harm: 2, hurt: 'The volley comes down on all of you. Two hearts.' },
  order: { text: 'Durjaya is closing the men around him.', harm: 0, guard: 3, does: 'Shields close round the admiral.' },
  lunge: { text: 'Viraja draws back to lunge.', harm: 1, hurt: 'The sabre finds you. One heart.' },
  cleave: { text: 'Viraja swings the sabre wide over his head. He means to clear the steps.', harm: 2, hurt: 'The blade sweeps the steps. Two hearts.' },
  horn: { text: 'Viraja lifts his horn to call the palace guard.', harm: 0, guard: 3, does: 'The guard crowd in front of him.' },

  whisper: { text: 'Kalanath whispers. He means to set one of you against another.', harm: 1, hurt: 'The doubt bites deep. One heart.' },
  nightmare: { text: 'Kalanath raises both hands. A nightmare is coming for all of you.', harm: 2, hurt: 'The nightmare takes you. Two hearts.' },
  smoke: { text: 'Kalanath throws herbs on his fire to hide himself.', harm: 0, guard: 3, does: 'The smoke thickens round him.' },
};

export const CLUES = {
  fire: 'His horse fears fire.',
  girth: 'His saddle girth was badly mended.',
  sabre: 'He lifts his sabre high before he tramples. Get behind a shield.',
  axe: 'When Giriba lifts the axe overhead, step in close, under it.',
  oath: 'Giriba’s brothers swore to die before they served the Deva.',
  drum: 'The dead move only while the drum sounds. Stop the arm that beats it.',
  flame: 'The risen dead cannot bear a flame.',
  shadow: 'A lie casts no shadow. Only a real man does.',
};

// A move may wear down the guard (`hit`), turn a blow aside (`counters`), rob the enemy of a turn
// (`stuns`), leave an opening (`opens`) or end the fight (`wins`).
const attack = (name) => ({ name, about: 'Wears down his guard.', hit: 1 });
const thin = (name) => ({ name, about: 'Puts one of the dead back to rest.', hit: 1 });

export const FIGHTS = {
  viraja: {
    foe: 'viraja',
    turns: ['makara', 'darani', 'kambili', 'ravana'], // Ravana goes last, to use what the others make
    cycle: ['sabre', 'trample', 'rally'],
    guard: GUARD,
    guardName: 'Guard',
    guardUp: 'His guard is still up.',
    hint: 'Choose a move for each of the company. He acts after all four.',
    worn: 'His guard weakens.',
    broken: 'His guard is broken!',
    bare: 'but that alone will not unhorse him.',
    blocked: 'The blow breaks on Makara’s shield.',
    stunned: { move: 'reared', text: 'Viraja is fighting his own horse.' },
    opened: { move: 'reared', text: 'Viraja clings on and finds his seat again.' },
    moves: {
      ravana: {
        sword: attack('Sword'),
        pull: { name: 'Pull him down', about: 'Ends the fight, if he is shaken in the saddle.', needs: 'open', shut: 'He sits too firmly.', wins: true, text: 'Ravana drags the general out of his saddle!' },
      },
      makara: {
        strike: attack('Strike'),
        shield: { name: 'Shield wall', about: 'Blocks his next blow. Needs a round to set again.', clue: 'sabre', wait: 1, counters: 'any', text: 'Makara plants his shield in front of you all.' },
      },
      darani: {
        arrow: attack('Arrow'),
        fire: { name: 'Fire arrow', about: 'The horse rears and he loses his turn. Then it needs two rounds.', clue: 'fire', wait: 2, stuns: true, text: 'The fire arrow sings past. The horse rears!' },
      },
      kambili: {
        hammer: attack('Hammer'),
        girth: { name: 'Break the girth', about: 'Shakes him in the saddle, once his guard is down.', clue: 'girth', needs: 'bare', opens: true, text: 'The girth snaps. Viraja is shaken in the saddle!' },
      },
    },
  },

  // Ravana alone against Giriba until the sun goes down. Nobody wins: lasting is enough.
  duel: {
    foe: 'giriba',
    turns: ['ravana'],
    cycle: ['sweep', 'overhead', 'lean'],
    rounds: 6,
    guard: 0,
    guardName: 'Until sunset',
    hint: 'Watch how he holds the axe, and answer it. Last until the sun is down.',
    moves: {
      ravana: {
        strike: { name: 'Strike', about: 'For when he rests. Wins back a heart.', counters: 'lean', heals: 1, text: 'You press him while he rests, and find your own wind.', early: 'You strike, but the axe is already moving.' },
        parry: { name: 'Parry', about: 'Turns a sweep aside.', counters: 'sweep', text: 'You set your blade and wait for it.' },
        duck: { name: 'Step inside', about: 'Gets under a blow from above.', clue: 'axe', counters: 'overhead', text: 'You step in close, under his arms.' },
      },
    },
    blocked: 'You meet it exactly. The blow slides past.',
    over: { who: 'story', move: 'sunset', text: 'The sun touches the ridge. Neither of you can lift your arms.' },
  },

  // The shaman in the flesh, once the dream is broken.
  kalanath: {
    foe: 'kalanath',
    turns: ['makara', 'darani', 'ravana'],
    cycle: ['whisper', 'nightmare', 'smoke'],
    guard: GUARD,
    guardName: 'Smoke',
    guardUp: 'The smoke still hides him.',
    hint: 'Clear the smoke, then let Ravana finish it.',
    worn: 'The smoke thins.',
    broken: 'The smoke is gone. He is only a man.',
    bare: 'and he flinches.',
    blocked: 'The nightmare breaks on Makara’s shield.',
    stunned: { move: 'stunned', text: 'Kalanath claws at the arrow that holds his shadow.' },
    moves: {
      makara: {
        strike: attack('Strike'),
        shield: { name: 'Stand together', about: 'Blocks what comes next. Needs a round to set again.', wait: 1, counters: 'any', text: 'Makara plants his shield before you all. Nobody doubts him now.' },
      },
      darani: {
        arrow: attack('Arrow'),
        shadowshot: { name: 'Pin his shadow', about: 'He loses his turn. Then it needs two rounds.', clue: 'shadow', wait: 2, stuns: true, text: 'The arrow pins his shadow to the rock!' },
      },
      ravana: {
        sword: attack('Sword'),
        fell: { name: 'Strike him down', about: 'Ends it, once the smoke is gone.', needs: 'bare', wins: true, text: 'Ravana strikes Kalanath down. The shaman’s dagger opens his arm as he falls.' },
      },
    },
  },

  // The dead of the pass. Giriba cannot strike his family until Ravana makes him see the lie.
  dead: {
    foe: 'kadira',
    turns: ['makara', 'darani', 'kambili', 'ravana'],
    finisher: 'giriba',
    cycle: ['claw', 'surge', 'drumroll'],
    guard: GUARD,
    guardName: 'The dead',
    guardUp: 'The dead still crowd him.',
    hint: 'Clear the dead from around Giriba. Kadira answers after your turns.',
    worn: 'One of them lies down.',
    broken: 'The last of them falls back. Giriba stands alone.',
    bare: 'and the dust stirs.',
    blocked: 'The dead break on Makara’s shield.',
    stunned: { move: 'stunned', text: 'Kadira nurses his arm. The drum is silent, and the dead stand still.' },
    moves: {
      makara: {
        strike: thin('Strike'),
        shield: { name: 'Shield wall', about: 'Blocks the next rush. Needs a round to set again.', wait: 1, counters: 'any', text: 'Makara plants his shield in front of you all.' },
      },
      darani: {
        arrow: thin('Arrow'),
        drumshot: { name: 'Shoot the drum arm', about: 'The drum stops and the dead lose their turn. Then it needs two rounds.', clue: 'drum', wait: 2, stuns: true, text: 'The arrow takes Kadira in the arm!' },
      },
      kambili: {
        hammer: thin('Hammer'),
        brand: { name: 'Forge brand', about: 'Fire puts three of them to rest. Then it needs two rounds.', clue: 'flame', wait: 2, hit: 3, text: 'Kambili swings a burning brand through them.' },
      },
      ravana: {
        sword: thin('Sword'),
        show: { name: 'Stand before him', about: 'Makes Giriba see the lie, once the dead are cleared.', clue: 'oath', needs: 'bare', opens: true, text: '“Your brothers would never serve the Deva.” Giriba looks up.' },
      },
      giriba: {
        split: { name: 'Split the drum', about: 'One blow of the axe.', needs: 'open', shut: 'He sees only their faces.', wins: true, text: 'Giriba weeps, lifts his axe, and splits the drum in two!' },
      },
    },
  },
};

// The palace steps: the admiral first, then the general. Peshali keeps them standing.
const salve = { name: 'Salve', about: 'Gives back two hearts. Then it needs two rounds.', wait: 2, heals: 2, text: 'Peshali’s hands are quick. You breathe again.' };
const shieldWall = { name: 'Shield wall', about: 'Blocks what comes next. Needs a round to set again.', wait: 1, counters: 'any', text: 'Makara plants his shield in front of you all.' };
FIGHTS.steps1 = {
  foe: 'durjaya',
  turns: ['makara', 'darani', 'ravana', 'peshali'],
  cycle: ['spear', 'order', 'volley'],
  guard: 6,
  guardName: 'Marines',
  guardUp: 'His marines still cover him.',
  hint: 'Break his marines, then let Ravana finish it.',
  worn: 'A marine goes down.',
  broken: 'The last of his marines breaks and runs.',
  bare: 'and the admiral gives a step.',
  blocked: 'The blow breaks on Makara’s shield.',
  stunned: { move: 'stunned', text: 'Durjaya tears at the arrow that pins his cloak.' },
  moves: {
    makara: { strike: attack('Strike'), shield: shieldWall },
    darani: { arrow: attack('Arrow'), shadowshot: { name: 'Pin his cloak', about: 'He loses his turn. Then it needs two rounds.', wait: 2, stuns: true, text: 'The arrow pins his cloak to the step!' } },
    ravana: { sword: attack('Sword'), fell: { name: 'Finish him', about: 'Ends it, once his marines are gone.', needs: 'bare', wins: true, text: 'Ravana beats the spear aside, and Durjaya falls.' } },
    peshali: { staff: attack('Lotus staff'), salve },
  },
};
FIGHTS.steps2 = {
  foe: 'viraja',
  turns: ['makara', 'darani', 'kambili', 'ravana', 'peshali'],
  cycle: ['lunge', 'horn', 'cleave'],
  guard: GUARD,
  guardName: 'Guard',
  guardUp: 'The palace guard still cover him.',
  hint: 'Kambili’s fire clears them fastest. Keep an eye on your hearts.',
  worn: 'His guard thins.',
  broken: 'His guard is gone. He stands alone.',
  bare: 'and he reels.',
  blocked: 'The blow breaks on Makara’s shield.',
  stunned: { move: 'stunned', text: 'Viraja beats at the fire in his cloak.' },
  moves: {
    makara: { strike: attack('Strike'), shield: shieldWall },
    darani: { arrow: attack('Arrow'), fire: { name: 'Fire arrow', about: 'He loses his turn. Then it needs two rounds.', wait: 2, stuns: true, text: 'The fire arrow catches his cloak!' } },
    kambili: { hammer: attack('Hammer'), brand: { name: 'Forge brand', about: 'Breaks three of his guard. Then it needs two rounds.', wait: 2, hit: 3, text: 'Kambili swings a burning brand through them.' } },
    ravana: { sword: attack('Sword'), fell: { name: 'Finish him', about: 'Ends it, once his guard is gone.', needs: 'bare', wins: true, text: 'Viraja raises the sabre once more, and Ravana is faster.' } },
    peshali: { staff: attack('Lotus staff'), salve },
  },
};

export const TURNS = FIGHTS.viraja.turns;

const fresh = (f) => ({ hearts: HEARTS, guard: f.guard, round: 0, turn: 0, shaken: false, shield: null, reared: false, ready: {} });
export const createBattle = (clues, id = 'viraja') => ({ id, clues: [...clues], won: false, restarts: 0, ...fresh(FIGHTS[id]) });

const rules = (b) => FIGHTS[b.id];
// The finisher only gets a turn once someone has made the opening.
const turnsOf = (b) => (rules(b).finisher && b.shaken ? [...rules(b).turns, rules(b).finisher] : rules(b).turns);
export const actor = (b) => turnsOf(b)[b.turn];
export const intent = (b) => rules(b).cycle[b.round % rules(b).cycle.length];

// Whose eyes the camera takes: the hero making `event`, or with none, whoever is choosing.
// null means the wide view, for the enemy's blows, a restart and the end.
export function viewOf(b, event) {
  if (event) return rules(b).moves[event.who] ? event.who : null;
  return b.won ? null : actor(b);
}

// The moves open to whoever's turn it is, with the reason any are shut.
export function moves(b, hero = actor(b)) {
  return Object.entries(rules(b).moves[hero]).map(([id, move]) => {
    let why = '';
    if (move.clue && !b.clues.includes(move.clue)) why = 'You have not learned this.';
    else if ((b.ready[id] ?? 0) > b.round) why = 'Not ready yet.';
    else if (move.needs === 'open' && !b.shaken) why = move.shut;
    else if (move.needs === 'bare' && b.guard > 0) why = rules(b).guardUp;
    return { id, name: move.name, about: move.about, why, open: !why };
  });
}

function foeTurn(b) {
  const f = rules(b), what = intent(b), blow = INTENT[what], who = f.foe;
  let event;
  if (b.reared) event = { who, ...f.stunned };
  else if (b.shaken && f.opened) event = { who, ...f.opened };
  else if (!blow.harm) {
    b.guard = Math.min(f.guard, b.guard + (blow.guard ?? 0));
    event = { who, move: what, text: blow.does };
  } else if (b.shield === 'any' || b.shield === what) event = { who, move: what, blocked: true, text: f.blocked };
  else {
    b.hearts = Math.max(0, b.hearts - blow.harm);
    event = { who, move: what, text: blow.hurt };
  }
  Object.assign(b, { round: b.round + 1, turn: 0, shaken: false, shield: null, reared: false });
  return event;
}

// Plays one move for the hero whose turn it is. Returns what happened, in order, or [] if not allowed.
export function act(b, id) {
  if (b.won) return [];
  const f = rules(b), hero = actor(b);
  if (!moves(b, hero).find((m) => m.id === id)?.open) return [];
  const move = f.moves[hero][id];
  if (move.wait) b.ready[id] = b.round + move.wait + 1;
  let text = move.text;
  if (move.wins) {
    b.won = true;
    return [{ who: hero, move: id, text }];
  }
  if (move.counters) b.shield = move.counters;
  if (move.stuns) b.reared = true;
  if (move.opens) b.shaken = true;
  if (move.heals) {
    if (!move.counters || intent(b) === move.counters) b.hearts = Math.min(HEARTS, b.hearts + move.heals);
    else text = move.early;
  }
  if (move.hit) {
    const before = b.guard;
    b.guard = Math.max(0, b.guard - move.hit);
    const lead = text ?? `${move.name} lands`;
    if (!before) text = `${move.name} lands, ${f.bare}`;
    else text = `${lead}${text ? '' : '.'} ${b.guard ? f.worn : f.broken}`;
  }
  const events = [{ who: hero, move: id, text }];
  b.turn += 1;
  if (b.turn === turnsOf(b).length) {
    events.push(foeTurn(b));
    if (b.hearts === 0) {
      Object.assign(b, fresh(f), { restarts: b.restarts + 1 });
      events.push({ who: 'story', move: 'restart', text: 'You are all down. Get up, and go at it again.' });
    } else if (f.rounds && b.round === f.rounds) {
      b.won = true;
      events.push({ ...f.over });
    }
  }
  return events;
}
