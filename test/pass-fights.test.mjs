import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattle, act, actor, moves, intent, viewOf, CLUES, FIGHTS, HEARTS } from '../src/battle.js';

const KNOWN = ['axe', 'oath', 'drum', 'flame'];
const open = (b, id) => moves(b).find((m) => m.id === id)?.open;
const answer = { sweep: 'parry', overhead: 'duck', lean: 'strike' };
function smart(b) {
  const who = actor(b);
  if (who === 'makara') return intent(b) !== 'drumroll' && open(b, 'shield') ? 'shield' : 'strike';
  if (who === 'darani') return intent(b) === 'surge' && !b.shield && open(b, 'drumshot') ? 'drumshot' : 'arrow';
  if (who === 'kambili') return open(b, 'brand') ? 'brand' : 'hammer';
  if (who === 'giriba') return 'split';
  return open(b, 'show') ? 'show' : 'sword';
}

test('every clue has words', () => {
  for (const f of Object.values(FIGHTS)) for (const set of Object.values(f.moves)) for (const m of Object.values(set)) assert.ok(!m.clue || CLUES[m.clue]);
});

test('the duel ends at sunset if each blow is answered', () => {
  const b = createBattle(KNOWN, 'duel');
  while (!b.won) assert.ok(act(b, answer[intent(b)]).length);
  assert.equal(b.round, FIGHTS.duel.rounds);
  assert.equal(b.hearts, HEARTS);
  assert.equal(b.restarts, 0);
});

test('swinging wildly in the duel loses it', () => {
  const b = createBattle(KNOWN, 'duel');
  for (let i = 0; i < 12 && !b.restarts; i++) act(b, 'strike');
  assert.equal(b.restarts, 1);
  assert.equal(b.won, false);
});

test('Giriba breaks the drum once the dead are cleared and he sees the lie', () => {
  const b = createBattle(KNOWN, 'dead');
  const who = new Set();
  for (let i = 0; i < 80 && !b.won; i++) { who.add(actor(b)); assert.ok(act(b, smart(b)).length); }
  assert.equal(b.won, true);
  assert.equal(b.restarts, 0);
  assert.ok(who.has('giriba'));
});

test('without the oath the dead cannot be ended', () => {
  const b = createBattle(['drum', 'flame'], 'dead');
  for (let i = 0; i < 200; i++) act(b, smart(b));
  assert.equal(b.won, false);
  assert.ok(!moves(b, 'ravana').find((m) => m.id === 'show').open);
});

test('the camera follows the duel and the finisher', () => {
  const duel = createBattle(KNOWN, 'duel');
  assert.equal(viewOf(duel), 'ravana');
  assert.equal(viewOf(duel, { who: 'giriba', move: 'sweep' }), null, 'his blows are seen from the wide view');
  const dead = createBattle(KNOWN, 'dead');
  assert.equal(viewOf(dead, { who: 'giriba', move: 'split' }), 'giriba');
  assert.equal(viewOf(dead, { who: 'kadira', move: 'claw' }), null);
});
