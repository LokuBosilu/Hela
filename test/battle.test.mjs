import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattle, act, actor, moves, intent, viewOf, HEARTS, TURNS } from '../src/battle.js';

const CLUES = ['fire', 'girth', 'sabre'];
const open = (b, id) => moves(b).find((m) => m.id === id)?.open;
// A sensible player: shield the blows, frighten the horse, and take the opening when it comes.
function smart(b) {
  const who = actor(b);
  if (who === 'makara') return intent(b) !== 'rally' && open(b, 'shield') ? 'shield' : 'strike';
  if (who === 'darani') return intent(b) === 'trample' && !b.shield && open(b, 'fire') ? 'fire' : 'arrow';
  if (who === 'kambili') return open(b, 'girth') ? 'girth' : 'hammer';
  return open(b, 'pull') ? 'pull' : 'sword';
}
const plain = (b) => ({ makara: 'strike', darani: 'arrow', kambili: 'hammer', ravana: 'sword' })[actor(b)];

test('with all three clues Viraja can be pulled down', () => {
  const b = createBattle(CLUES);
  for (let i = 0; i < 60 && !b.won; i++) assert.ok(act(b, smart(b)).length);
  assert.equal(b.won, true);
  assert.equal(b.restarts, 0);
  assert.deepEqual(act(b, 'sword'), []);
});

test('hitting him is not enough, and a beaten party starts again knowing the same things', () => {
  const b = createBattle(CLUES);
  for (let i = 0; i < 200; i++) act(b, plain(b));
  assert.equal(b.won, false);
  assert.ok(b.restarts >= 1);
  assert.deepEqual(b.clues, CLUES);
});

test('each clue opens its own move', () => {
  const b = createBattle([]);
  for (const hero of TURNS) for (const move of moves(b, hero)) assert.equal(move.open, ['sword', 'strike', 'arrow', 'hammer'].includes(move.id), move.id);
  assert.deepEqual(act(b, 'shield'), []);
  assert.equal(actor(b), 'makara', 'a shut move must not use up the turn');
});

test('the shield blocks, the fire arrow costs him his turn, and both need time', () => {
  const b = createBattle(CLUES);
  act(b, 'shield'); act(b, 'arrow'); act(b, 'hammer');
  const events = act(b, 'sword');
  assert.equal(events.at(-1).blocked, true);
  assert.equal(b.hearts, HEARTS);
  assert.ok(!open(b, 'shield'));
  act(b, 'strike'); act(b, 'fire'); act(b, 'hammer'); act(b, 'sword');
  assert.equal(b.hearts, HEARTS, 'a rearing horse cannot trample');
  act(b, 'strike');
  assert.ok(!open(b, 'fire'));
});

test('no sequence of moves leaves the fight stuck', () => {
  let seed = 5;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let game = 0; game < 500; game++) {
    const b = createBattle(CLUES);
    for (let i = 0, n = Math.floor(rand() * 40); i < n && !b.won; i++) {
      const choices = moves(b).filter((m) => m.open);
      act(b, choices[Math.floor(rand() * choices.length)].id);
    }
    for (let i = 0; i < 120 && !b.won; i++) assert.ok(act(b, smart(b)).length);
    assert.equal(b.won, true, `game ${game} could not be finished`);
  }
});


test('the camera takes each hero in turn, and stands back for Viraja and the win', () => {
  const b = createBattle(CLUES);
  const seen = [];
  for (let i = 0; i < TURNS.length; i++) {
    seen.push(viewOf(b));
    const [mine, his] = act(b, plain(b));
    assert.equal(viewOf(b, mine), seen.at(-1), 'the move is seen by whoever makes it');
    if (his) assert.equal(viewOf(b, his), null);
  }
  assert.deepEqual(seen, TURNS);
  assert.equal(viewOf(b, { who: 'story', move: 'restart' }), null);
  b.won = true;
  assert.equal(viewOf(b), null);
});
