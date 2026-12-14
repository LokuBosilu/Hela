import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step, leader } from '../src/sim.js';
import { PASS } from '../src/levels/pass.js';
import { nextScene } from '../src/levels/tank.js';
import { DT, run, lead, act, charge, go, followersRest, fuzz } from './play.mjs';

const EVERYONE = ['ravana', 'makara', 'darani', 'kambili'];

test('the road up to Giriba can be walked, meeting everyone on the way', () => {
  const s = createState(PASS);
  const seen = new Set();
  const played = () => { for (let sc = nextScene(PASS, s, seen); sc; sc = nextScene(PASS, s, seen)) seen.add(sc.id); };
  played();

  lead(s, 'kambili'); go(s, 11); charge(s);
  assert.ok(s.on.slideOne, 'charge did not clear the rock');
  played();
  go(s, 18);
  assert.deepEqual(s.clues, ['axe']);
  played();

  lead(s, 'darani'); go(s, 21.5); act(s);
  assert.ok(s.on.ropeBridge, 'the bridge rope was not cut');
  played();
  go(s, 32);
  followersRest(s);
  lead(s, 'makara'); run(s, { right: true }, 1.8);
  assert.equal(s.blockX.fallenStone, 37.6);
  go(s, 50);
  followersRest(s);
  played();

  lead(s, 'ravana'); go(s, 53.5); act(s); run(s, {}, 2);
  assert.ok(s.drop.clanGate >= 1, 'the gate did not open');
  played();
  go(s, 64);
  played();
  lead(s, 'kambili'); go(s, 66); charge(s);
  assert.ok(s.on.slideTwo);
  go(s, 76);
  played();
  assert.equal(s.phase, 'journey');
  go(s, 81);
  assert.equal(s.phase, 'boss');
  assert.deepEqual(s.clues, ['axe', 'oath', 'drum', 'flame']);
  played();
  s.on.duelDone = true;
  played();
  s.won = true;
  played();
  assert.deepEqual([...seen], PASS.scenes.map((sc) => sc.id));
});

test('nothing gets past the rock, the gorge, the crag or the gate', () => {
  for (const [flags, x, limit] of [[[], 8, 12], [['slideOne'], 18, 23], [['slideOne', 'ropeBridge'], 32, 39], [['ropeBridge'], 50, 57], [['clanGate'], 63, 67]]) {
    for (const who of EVERYONE) {
      if (who === 'makara' && x === 32) continue; // he is the one who can
      if (who === 'kambili' && (x === 8 || x === 63)) continue; // and these rocks are his
      const s = createState(PASS);
      for (const f of flags) s.on[f] = true;
      if (flags.includes('clanGate')) s.drop.clanGate = 1;
      s.order = [who, ...EVERYONE.filter((n) => n !== who)];
      s.slots = [0, 1, 2].map(() => ({ d: 4, x, y: 0, grounded: true, facing: 1 }));
      Object.assign(s.body, { x, safe: x, half: who === 'kambili' ? 0.5 : 0.3, tall: who === 'kambili' ? 1.7 : 1.2 });
      assert.equal(leader(s), who);
      // Ravana would open the gate by pressing, so he only walks and jumps.
      for (let i = 0; i < 600; i++) step(s, { right: true, jump: i % 37 === 0, action: who === 'kambili' && i % 29 === 0 }, DT);
      assert.ok(s.body.x < limit, `${who} got from ${x} to ${s.body.x.toFixed(1)}`);
    }
  }
});

test('random play never traps or loses anyone in the pass', () => {
  fuzz(PASS, createState, [
    { x: 4, flags: [] },
    { x: 18, flags: ['slideOne', 'goatherd'] },
    { x: 32, flags: ['slideOne', 'ropeBridge'] },
    { x: 50, flags: ['ropeBridge', 'widow'] },
    { x: 64, flags: ['clanGate', 'slideTwo'] },
  ], 11);
});
