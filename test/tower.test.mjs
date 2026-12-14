// The Tower of Crows: the climb can be done unseen, being seen sends Chara back, and the arrow can
// both miss and find the bird.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step } from '../src/sim.js';
import { gaze, hidden } from '../src/stealth.js';
import { birdAt, crowsAt, sighted, shoot, createShot, FLIGHT, HIT, BLOCK, DRIFT, STAGES } from '../src/shot.js';
import { TOWER } from '../src/levels/tower.js';
import { nextScene } from '../src/levels/tank.js';
import { DT, run } from './play.mjs';

const tick = (s, input = {}) => step(s, input, DT);
const until = (s, what, ready, input = {}, seconds = 40) => {
  for (let t = 0; t < seconds; t += DT) {
    if (ready()) return;
    tick(s, input);
  }
  assert.fail(`never ${what}, at x=${s.body.x.toFixed(2)} y=${s.body.y.toFixed(2)}`);
};
const walk = (s, x) => {
  const dir = Math.sign(x - s.body.x);
  until(s, `reached ${x}`, () => (x - s.body.x) * dir <= 0.05, { right: dir > 0, left: dir < 0 }, 8);
};
const climb = (s, y) => until(s, `climbed to ${y}`, () => s.body.y === y && !s.body.climbing, { up: true }, 4);
const guard = (s, id) => s.stealth.guards.find((g) => g.id === id);
const crow = (id) => TOWER.watch.crows.find((c) => c.id === id);
const darkFor = (s, id, seconds) => [0, seconds / 2, seconds].every((ahead) => gaze(crow(id), s.stealth.t + ahead) !== 1);

// From the foot to the top without being seen.
function climbTower(s) {
  walk(s, 10.5);
  until(s, 'saw the gateman walk away', () => guard(s, 'gateman').dir > 0 && guard(s, 'gateman').x > 17.6);
  walk(s, 16.8);
  until(s, 'saw him go by', () => guard(s, 'gateman').dir < 0 && guard(s, 'gateman').x < 15.5);
  walk(s, 20.6);
  climb(s, 3.2);

  walk(s, 17);
  assert.ok(hidden(TOWER, s.body));
  tick(s, { action: true });
  assert.equal(s.stealth.rang, 1, 'the bell did not ring');
  until(s, 'saw the sentry go by', () => guard(s, 'sentry').x > 18.5);
  walk(s, 7.4);
  climb(s, 6.4);

  until(s, 'got a gap', () => darkFor(s, 'crowOne', 1));
  walk(s, 12.3);
  until(s, 'got a gap', () => darkFor(s, 'crowTwo', 1));
  walk(s, 16.2);
  until(s, 'got a gap', () => darkFor(s, 'crowThree', 1));
  walk(s, 20.6);
  climb(s, 9.6);

  until(s, 'saw the walker turn away', () => guard(s, 'walker').dir < 0 && guard(s, 'walker').x < 14);
  walk(s, 18);
  tick(s, { action: true });
  until(s, 'saw the walker go by', () => guard(s, 'walker').x > 19.5);
  walk(s, 12.5);
  until(s, 'got a gap', () => darkFor(s, 'crowFour', 1.2));
  walk(s, 7.4);
  climb(s, 12.8);
  until(s, 'reached the top', () => s.phase === 'shot', { right: true }, 3);
  run(s, {}, 0.1);
}

test('the tower can be climbed without once being seen', () => {
  const s = createState(TOWER);
  const seen = new Set();
  climbTower(s);
  assert.equal(s.stealth.caught, 0, 'Chara was seen on the way');
  assert.equal(s.phase, 'shot');
  for (let sc = nextScene(TOWER, s, seen); sc; sc = nextScene(TOWER, s, seen)) seen.add(sc.id);
  assert.ok(seen.has('top'));
});

test('walking straight at a guard sends Chara back to the last shadow', () => {
  const s = createState(TOWER);
  walk(s, 10.5);
  run(s, {}, 0.2);
  const from = s.stealth.safe.x;
  until(s, 'saw him face this way', () => guard(s, 'gateman').dir < 0);
  until(s, 'was caught', () => s.stealth.caught === 1, { right: true }, 3);
  assert.ok(Math.abs(s.body.x - from) < 0.2, `came back to ${s.body.x}`);
  assert.equal(s.stealth.alert, 0);
});

test('a ladder carries Chara up and back down through the floor', () => {
  const s = createState(TOWER);
  Object.assign(s.body, { x: 20.6 });
  s.stealth.guards = [];
  climb(s, 3.2);
  run(s, {}, 0.5);
  assert.ok(s.body.grounded && Math.abs(s.body.y - 3.2) < 0.01);
  until(s, 'climbed down', () => s.body.y === 0 && !s.body.climbing, { down: true }, 4);
});

// Stands the bird at a given stage, as though struck a moment ago.
const stage = (hits) => Object.assign(createShot(TOWER), { hits });

// Would an arrow loosed now, with the sight already laid on `to`, find him?
function wouldHit(shot, to) {
  const trial = structuredClone(shot);
  Object.assign(trial, { aim: { ...to }, goal: null, rest: 0, arrow: null });
  const { hits } = trial;
  shoot(TOWER, trial, { action: true }, DT);
  for (let t = 0; t < FLIGHT + 0.1 && trial.arrow; t += DT) shoot(TOWER, trial, {}, DT);
  return trial.hits > hits;
}

// Where he will be when an arrow loosed now arrives, allowing for the sway.
function lead(shot) {
  const bird = birdAt(TOWER, shot, shot.t + FLIGHT + DT);
  const now = sighted({ ...shot, t: shot.t + DT, aim: { x: 0, y: 0 } });
  return { x: bird.x - now.x, y: bird.y - now.y };
}

test('the sight drifts to where it is pointed instead of jumping there', () => {
  const shot = createShot(TOWER);
  const to = { x: 18, y: 14 };
  const far = () => Math.hypot(to.x - shot.aim.x, to.y - shot.aim.y);
  const start = far();
  shoot(TOWER, shot, { aimAt: to }, DT);
  assert.ok(far() > start - DRIFT * DT - 1e-9);
  for (let t = 0; t < start / DRIFT + 0.1; t += DT) shoot(TOWER, shot, {}, DT);
  assert.ok(far() < 0.01);
});

test('it takes three arrows, and a wild one only costs time', () => {
  const s = createState(TOWER);
  s.phase = 'shot';
  const shot = s.arrowShot;
  tick(s, { action: true, aimAt: { x: 19.5, y: 13.6 } });
  run(s, {}, FLIGHT + 2);
  assert.equal(shot.misses + shot.blocked, 1);
  for (let hits = 0; hits < 3; hits++) {
    assert.equal(shot.hits, hits);
    assert.ok(!s.won, `won after ${hits}`);
    until(s, `had a clear shot at stage ${hits}`, () => !shot.rest && !shot.arrow && wouldHit(shot, lead(shot)));
    Object.assign(shot.aim, lead(shot));
    shot.goal = null;
    tick(s, { action: true });
    until(s, 'saw the arrow land', () => !shot.arrow);
  }
  assert.ok(shot.hit && s.won, 'three true arrows did not take him');
});

test('a crow on the path stops the arrow', () => {
  const shot = stage(2);
  const { from } = TOWER.shot;
  // Aim through where a crow will be a third of the way through the flight.
  const [crow] = crowsAt(TOWER, shot, shot.t + FLIGHT / 3);
  const now = sighted({ ...shot, t: shot.t + DT, aim: { x: 0, y: 0 } });
  Object.assign(shot.aim, { x: from.x + (crow.x - from.x) * 3 - now.x, y: from.y + (crow.y - from.y) * 3 - now.y });
  shoot(TOWER, shot, { action: true }, DT);
  for (let t = 0; t < FLIGHT && shot.arrow; t += DT) shoot(TOWER, shot, {}, DT);
  assert.equal(shot.blocked, 1);
  assert.equal(shot.last, 'crow');
});

test('every stage can be hit, often enough to be fair, and each is harder than the last', () => {
  const share = STAGES.map((_, hits) => {
    const shot = stage(hits);
    let good = 0, all = 0;
    for (let t = 0; t < 30; t += 0.05) {
      shot.t = t;
      all += 1;
      if (wouldHit(shot, lead(shot))) good += 1;
    }
    return +(good / all).toFixed(2);
  });
  console.log('openings', share.join(' '));
  assert.ok(share.every((v) => v > 0.25), `too few openings: ${share}`);
  assert.ok(share[2] < share[1] && share[1] < share[0], `not harder: ${share}`);
  assert.ok(HIT < 0.45 && BLOCK > 0);
});
