import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step, leader, aim } from '../src/sim.js';
import { FORGE } from '../src/levels/forge.js';
import { nextScene } from '../src/levels/tank.js';
import { DT, run, lead, act, charge, go, followersRest, fuzz } from './play.mjs';

const fresh = () => createState(FORGE);
const sweep = (s, from, to) => {
  const clear = [];
  for (let x = from; x <= to + 1e-9; x += 0.1) { s.body.x = x; if (aim(s).clear) clear.push(Number(x.toFixed(1))); }
  return clear;
};

test('the road to Viraja can be walked, meeting everyone on the way', () => {
  const s = fresh();
  const seen = new Set();
  const played = () => { for (let sc = nextScene(FORGE, s, seen); sc; sc = nextScene(FORGE, s, seen)) seen.add(sc.id); };
  played();

  go(s, 11);
  assert.deepEqual(s.order, ['ravana', 'makara', 'darani', 'kambili']);
  played();
  lead(s, 'kambili'); charge(s);
  assert.ok(s.on.barricade, 'charge did not break the carts');
  played();
  go(s, 18);
  assert.deepEqual(s.clues, ['fire']);
  played();

  lead(s, 'darani'); go(s, 20.5); act(s);
  assert.ok(s.on.bridge, 'the bridge rope was not cut');
  played();
  go(s, 33);
  followersRest(s);
  lead(s, 'makara'); run(s, { right: true }, 1.8);
  assert.equal(s.blockX.anvilStone, 38.6);
  go(s, 47);
  followersRest(s);
  played();

  lead(s, 'darani'); go(s, 50); act(s);
  assert.ok(!s.on.broken1, 'the smoke should block this shot');
  go(s, 52.5); act(s);
  assert.ok(s.on.broken1);
  lead(s, 'kambili'); go(s, 53); charge(s);
  assert.ok(s.on.line1);
  go(s, 61);
  played();
  lead(s, 'darani'); go(s, 68); act(s);
  assert.ok(s.on.broken2);
  lead(s, 'kambili'); charge(s);
  assert.ok(s.on.line2);
  assert.equal(s.phase, 'journey');
  go(s, 80);
  assert.equal(s.phase, 'boss');
  assert.deepEqual(s.clues, ['fire', 'girth', 'sabre']);
  played();
  s.won = true;
  played();
  assert.deepEqual([...seen], FORGE.scenes.map((sc) => sc.id));
});

test('nothing gets past the carts, the trench, the ledge or a standing line', () => {
  for (const [flags, x, limit] of [[[], 9, 13], [['barricade'], 18, 22], [['barricade', 'bridge'], 33, 40], [['barricade', 'bridge', 'burner'], 50, 55]]) {
    for (const who of ['ravana', 'makara', 'darani', 'kambili']) {
      if (who === 'makara' && x === 33) continue; // he is the one who can
      if (who === 'kambili' && x === 9) continue; // and these carts are his
      const s = fresh();
      for (const f of ['joined', ...flags]) s.on[f] = true;
      s.order = [who, ...['ravana', 'makara', 'darani', 'kambili'].filter((n) => n !== who)];
      s.slots = [0, 1, 2].map(() => ({ d: 4, x, y: 0, grounded: true, facing: 1 }));
      Object.assign(s.body, { x, safe: x, half: who === 'kambili' ? 0.5 : 0.3, tall: who === 'kambili' ? 1.7 : 1.2 });
      assert.equal(leader(s), who);
      for (let i = 0; i < 600; i++) step(s, { right: true, jump: i % 37 === 0, action: who === 'kambili' && i % 29 === 0 }, DT);
      assert.ok(s.body.x < limit, `${who} got from ${x} to ${s.body.x.toFixed(1)}`);
    }
  }
});

test('each standard can be shot, but not from just anywhere', () => {
  const s = fresh();
  s.order = ['darani'];
  Object.assign(s.on, { barricade: true, bridge: true, burner: true });
  assert.deepEqual(sweep(s, 49.6, 50.3), [], 'smoke should hide the first standard');
  assert.ok(sweep(s, 51.2, 54.4).length > 20);
});

test('random play never traps or loses anyone at the forge', () => {
  fuzz(FORGE, createState, [
    { x: 4, flags: [] },
    { x: 18, flags: ['joined', 'barricade'] },
    { x: 33, flags: ['barricade', 'bridge'] },
    { x: 50, flags: ['bridge', 'burner', 'broken1'] },
    { x: 66, flags: ['line1', 'deserter'] },
  ], 7);
});
