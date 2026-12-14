// The Burning Granary: every family can be got out, being seen sends them home, fire bars the road
// until it is doused, and if the roof falls the night begins again with the saved still safe.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step } from '../src/sim.js';
import { deed, burning, SIGHT } from '../src/granary.js';
import { GRANARY } from '../src/levels/granary.js';
import { nextScene } from '../src/levels/tank.js';
import { DT, run } from './play.mjs';

const until = (s, what, ready, input = {}, seconds = 30) => {
  for (let t = 0; t < seconds; t += DT) {
    if (ready()) return;
    step(s, input, DT);
  }
  assert.fail(`never ${what}, at x=${s.body.x.toFixed(1)} t=${s.granary.t.toFixed(0)}`);
};
const press = (s) => step(s, { action: true }, DT);
const walk = (s, x) => until(s, `reached ${x}`, () => Math.abs(s.body.x - x) < 0.1, x > s.body.x ? { right: true } : { left: true }, 14);
const soldier = (s, id) => s.granary.soldiers.find((g) => g.id === id);

// Walk up to a soldier and send him to the front.
function sendAway(s, id) {
  if (soldier(s, id).mode !== 'walk') return;
  until(s, 'had an order to give', () => !s.granary.order);
  for (let t = 0; t < 20 && soldier(s, id).mode === 'walk'; t += DT) {
    const g = soldier(s, id);
    const what = deed(s);
    if (what?.kind === 'order' && what.soldier.id === id) press(s);
    else step(s, { right: g.x > s.body.x + 0.3, left: g.x < s.body.x - 0.3 }, DT);
  }
  assert.equal(soldier(s, id).mode, 'away', `${id} did not go`);
}

test('all three families can be got out before the roof falls', () => {
  const s = createState(GRANARY);
  const seen = new Set();
  const scenes = () => { for (let sc = nextScene(GRANARY, s, seen); sc; sc = nextScene(GRANARY, s, seen)) seen.add(sc.id); };
  scenes();
  walk(s, 3.5);
  press(s);
  assert.ok(s.granary.gate, 'the gate did not open');
  scenes();

  const lead = (home, guards) => {
    for (const id of guards) sendAway(s, id);
    walk(s, home);
    press(s);
    assert.ok(s.granary.followers.length, `no one came out at ${home}`);
    walk(s, 2);
    run(s, {}, 1);
    scenes();
  };
  lead(13, ['gateGuard', 'wellGuard']);
  assert.equal(s.granary.saved.length, 1, `caught ${s.granary.caught}`);
  until(s, 'had the gate clear', () => soldier(s, 'gateGuard').mode === 'walk');
  lead(24, ['storeGuard', 'wellGuard', 'gateGuard']);
  assert.equal(s.granary.saved.length, 2, `caught ${s.granary.caught} at t=${s.granary.t.toFixed(0)}`);
  // The far home is beyond the burning thatch: take water with you.
  walk(s, 19);
  if (!s.granary.bucket) press(s);
  for (const id of ['gateGuard', 'wellGuard', 'storeGuard']) sendAway(s, id);
  until(s, 'got near the thatch', () => deed(s)?.kind === 'douse' || s.body.x >= 33.4, { right: true });
  if (deed(s)?.kind === 'douse') press(s);
  walk(s, 33.5);
  press(s);
  assert.ok(s.granary.followers.length);
  // Home again, dousing whatever has caught on the way, and drawing more when empty.
  for (let t = 0; t < 40 && s.granary.saved.length < 3; t += DT) {
    const what = deed(s);
    if (what && ['draw', 'douse', 'order'].includes(what.kind)) press(s);
    else step(s, { left: true }, DT);
  }
  scenes();
  assert.equal(s.granary.saved.length, 3, `only ${s.granary.saved.length} got out, caught ${s.granary.caught}`);
  assert.equal(s.granary.lost, 0);
  walk(s, 3.5);
  press(s);
  scenes();
  assert.ok(s.won);
  assert.deepEqual([...seen].sort(), ['allOut', 'end', 'first', 'gate', 'intro', 'second']);
});

test('a soldier who sees villagers sends them home and takes no orders for a while', () => {
  const s = createState(GRANARY);
  s.granary.gate = true;
  walk(s, 13);
  press(s);
  const g = soldier(s, 'wellGuard');
  Object.assign(g, { x: 13 + SIGHT - 1, dir: -1, wait: 30 });
  run(s, {}, 1);
  assert.equal(s.granary.caught, 1);
  assert.equal(s.granary.followers.length, 0);
  assert.ok(g.sulk > 0);
});

test('fire bars the way until a bucket puts it out', () => {
  const s = createState(GRANARY);
  s.granary.t = 40;
  s.granary.soldiers = [];
  Object.assign(s.body, { x: 36 });
  press(s);
  assert.ok(s.granary.bucket);
  run(s, { left: true }, 3);
  assert.ok(s.body.x > 29.5, 'walked through fire');
  assert.equal(deed(s).kind, 'douse');
  press(s);
  assert.ok(!burning(s.granary.fires[0], s.granary.t));
  run(s, { left: true }, 1);
  assert.ok(s.body.x < 28);
});

test('when the roof falls the night starts again and the saved stay saved', () => {
  const s = createState(GRANARY);
  s.granary.gate = true;
  s.granary.saved = ['near'];
  s.granary.t = GRANARY.granary.clock - 0.05;
  run(s, { left: true }, 0.2);
  assert.equal(s.granary.lost, 1);
  assert.deepEqual(s.granary.saved, ['near']);
  assert.ok(s.granary.t < 1 && s.granary.gate);
});
