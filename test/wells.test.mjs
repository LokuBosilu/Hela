// The Black Wells: the falls can be climbed and the sick kept alive, broken holds and visions punish
// carelessness, and leaving the sick too long sends Ravana back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step, canSwitch } from '../src/sim.js';
import { isLoose } from '../src/wells.js';
import { WELLS } from '../src/levels/wells.js';
import { nextScene } from '../src/levels/tank.js';
import { DT, run } from './play.mjs';

const climber = (s) => (s.order[0] === 'ravana' ? s.body : s.slots[0]);

// Plays `input` until `done`, or until a fall. Returns false if it came to either harm or a dead end.
function go(s, input, done, seconds = 14) {
  const { fallen } = s.wells;
  for (let t = 0; t < seconds; t += DT) {
    if (done(s.body)) return true;
    step(s, input, DT);
    if (s.wells.fallen > fallen) return false;
  }
  return done(s.body);
}
// Holds on (or stands) for `seconds`, shifting side to side so as not to slide.
function wait(s, seconds) {
  const { fallen } = s.wells;
  for (let i = 0; i < seconds / DT; i++) step(s, s.body.grounded ? {} : { [i % 2 ? 'left' : 'right']: true }, DT);
  return s.wells.fallen === fallen;
}
// Waits for a gap in the stones and water, then makes the move.
function leg(s, input, done) {
  for (let hold = 0; hold < 6; hold += 0.1) {
    const trial = { ...structuredClone({ ...s, level: null }), level: s.level };
    if (wait(trial, hold) && go(trial, input, done)) {
      wait(s, hold);
      go(s, input, done);
      return;
    }
  }
  assert.fail(`no safe way on from x=${s.body.x.toFixed(1)} y=${s.body.y.toFixed(1)}`);
}
const up = (s, y) => leg(s, { up: true }, (c) => c.y >= y - 0.001);
const across = (s, x) => {
  const right = x > s.body.x;
  leg(s, { right, left: !right }, (c) => (right ? c.x >= x : c.x <= x));
};

// Down to Peshali: brew and give until the weakest are safe, then back to the rock.
function tendAll(s) {
  step(s, { switchTo: 'peshali' }, DT);
  assert.equal(s.order[0], 'peshali');
  const walk = (x) => go(s, { right: x > s.body.x, left: x < s.body.x }, (c) => Math.abs(c.x - x) < 0.1);
  for (let round = 0; round < 3; round++) {
    walk(WELLS.wells.pot.x);
    step(s, { action: true }, DT);
    run(s, {}, 0.7);
    step(s, { action: true }, DT);
    const weakest = [...WELLS.wells.sick].sort((a, b) => s.wells.sick[a.id] - s.wells.sick[b.id]);
    for (const p of weakest.slice(0, 2)) {
      walk(p.x);
      step(s, { action: true }, DT);
    }
  }
  step(s, { switchTo: 'ravana' }, DT);
}

test('the falls can be climbed and everyone kept alive', () => {
  const s = createState(WELLS);
  const seen = new Set();
  const scenes = () => { for (let sc = nextScene(WELLS, s, seen); sc; sc = nextScene(WELLS, s, seen)) seen.add(sc.id); };
  scenes();
  // Stones only.
  across(s, 19.8);
  up(s, 7);
  scenes();
  tendAll(s);
  // The first vision, broken rock and a gush.
  across(s, 24.5);
  up(s, 9.5);
  across(s, 18.5);
  up(s, 14);
  scenes();
  tendAll(s);
  across(s, 26.5);
  up(s, 16.6);
  across(s, 17);
  up(s, 21);
  scenes();
  tendAll(s);
  across(s, 24.3);
  up(s, 23.4);
  across(s, 21.7);
  up(s, 27);
  scenes();
  assert.ok(s.won, 'did not reach the flower');
  assert.equal(s.wells.lost, 0, 'someone was left too long');
  assert.deepEqual([...seen].sort(), ['end', 'intro', 'ledge1', 'ledge2', 'ledge3']);
});

test('a broken hold in a vision drops him to the last ledge, and it is safe to try again', () => {
  const s = createState(WELLS);
  Object.assign(s.body, { x: 18.5, y: 7 });
  s.wells.rest = 7;
  assert.ok(isLoose(WELLS, 18.5, 8.4));
  go(s, { up: true }, () => s.wells.fallen > 0, 5);
  assert.equal(s.wells.fallen, 1);
  run(s, {}, 1);
  assert.equal(s.body.y, 7);
  assert.ok(s.body.grounded && !s.wells.falling);
});

test('in a vision, letting go means sliding, and there is no going to Peshali from the bare rock', () => {
  const s = createState(WELLS);
  Object.assign(s.body, { x: 27, y: 10, grounded: false });
  s.wells.rest = 7;
  step(s, {}, DT);
  assert.equal(s.wells.vision, 'darani');
  const from = s.body.y;
  run(s, {}, 0.5);
  assert.ok(s.body.y < from - 0.2);
  assert.ok(!canSwitch(s));
  step(s, { switchTo: 'peshali' }, DT);
  assert.equal(s.order[0], 'ravana');
});

test('the sick do not weaken until he climbs, and left too long they call him back', () => {
  const s = createState(WELLS);
  run(s, {}, 10);
  assert.equal(s.wells.sick.makara, 0.85);
  s.wells.begun = true;
  step(s, { switchTo: 'peshali' }, DT);
  run(s, {}, 45);
  assert.equal(s.wells.lost, 1);
  assert.ok(s.wells.sick.makara > 0.5);
  assert.equal(climber(s).y, 0);
});
