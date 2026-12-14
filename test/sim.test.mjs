import { reword, wanted } from '../src/touch.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step, leader, placeOf, aim } from '../src/sim.js';
import { TANK, nextScene } from '../src/levels/tank.js';
import { DT, run, lead, act, go, followersRest, fuzz } from './play.mjs';

const fresh = () => createState(TANK);

test('the old tank can be walked from the first step to the oath', () => {
  const s = fresh();
  const seen = new Set();
  const played = () => { for (let sc = nextScene(TANK, s, seen); sc; sc = nextScene(TANK, s, seen)) seen.add(sc.id); };
  played();

  go(s, 8); act(s);
  assert.ok(s.on.causeway, 'lever did not lift the causeway');
  played();
  go(s, 18);
  followersRest(s);

  lead(s, 'makara');
  run(s, { right: true }, 1.6);
  assert.equal(s.blockX.stepStone, 22.6, 'the stone should reach the wall');
  go(s, 26);
  followersRest(s);
  const spots = [s.body, placeOf(s, s.order[1]), placeOf(s, s.order[2])].map((p) => p.x);
  assert.ok(spots[0] - spots[1] > 0.3 && spots[1] - spots[2] > 0.3, `two are standing on one spot: ${spots}`);
  go(s, 30);
  played();

  lead(s, 'darani'); go(s, 32); act(s);
  assert.ok(!s.on.gate, 'the leaves should block this shot');
  go(s, 35.5); act(s);
  assert.ok(s.on.gate);
  run(s, {}, 2);
  played();
  go(s, 42.3);
  assert.equal(s.won, true);
  played();
  assert.deepEqual([...seen], TANK.scenes.map((sc) => sc.id));
});

test('the others walk behind the leader, and swapping changes who is in front', () => {
  const s = fresh();
  go(s, 8);
  assert.ok(placeOf(s, 'makara').x < s.body.x && placeOf(s, 'darani').x < placeOf(s, 'makara').x);
  step(s, { switchTo: 'darani' }, DT);
  assert.equal(leader(s), 'darani');
  assert.deepEqual(s.order, ['darani', 'makara', 'ravana']);
  run(s, { left: true }, 1.5);
  run(s, {}, 2);
  assert.ok(placeOf(s, 'makara').x > s.body.x, 'followers come round to the other side');
});

test('a jump on the spot does not move the others', () => {
  const s = fresh();
  go(s, 8);
  const before = [placeOf(s, 'makara').y, placeOf(s, 'darani').y];
  step(s, { jump: true }, DT);
  for (let i = 0; i < 60; i++) {
    step(s, {}, DT);
    assert.deepEqual([placeOf(s, 'makara').y, placeOf(s, 'darani').y], before);
  }
});

test('a follower finishes a jump even when the leader stops', () => {
  const s = fresh();
  step(s, { jump: true, right: true }, DT);
  run(s, { right: true }, 0.9);
  followersRest(s);
});

test('only Makara moves the stone, and only Darani shoots', () => {
  const s = fresh();
  s.on.causeway = true;
  go(s, 18);
  run(s, { right: true }, 1);
  assert.equal(s.blockX.stepStone, 19);
  s.body.x = 35.5;
  act(s);
  assert.ok(!s.on.gate && !s.shot);
  assert.ok(aim(s).clear);
});

test('the gap cannot be jumped', () => {
  const s = fresh();
  go(s, 9);
  for (let i = 0; i < 600; i++) {
    step(s, { right: true, jump: i % 20 === 0 }, DT);
    assert.ok(!(s.body.grounded && s.body.x > 12), `stood at ${s.body.x}`);
  }
});

test('random play never traps or loses anyone by the tank', () => {
  fuzz(TANK, createState, [
    { x: 5, flags: [] },
    { x: 17, flags: ['causeway'] },
    { x: 30, flags: ['causeway', 'up'] },
  ]);
});

test('a touch screen is told its buttons, not the keys', () => {
  assert.equal(reword('Arrows walk. Hold E (or down) to wind. Space leaps the sweeping fire.'), 'Arrows walk. Hold B to wind. A leaps the sweeping fire.');
  assert.equal(reword('Arrows or mouse aim. Space, E or a click looses.'), 'Arrows or a tap aim. B or a tap looses.');
});

test('a touch screen shows only the buttons the moment uses', () => {
  const road = { level: {}, s: { phase: 'journey', won: false } };
  assert.deepEqual(wanted(road), ['left', 'right', 'a', 'b']);
  assert.deepEqual(wanted({ ...road, level: { ladders: [] } }), ['left', 'right', 'up', 'down', 'a', 'b']);
  assert.deepEqual(wanted({ ...road, talking: true }), ['skip']);
  assert.deepEqual(wanted({ ...road, fighting: true }), []);
  assert.deepEqual(wanted({ level: {}, s: { phase: 'city', city: { kind: 'square' }, won: false } }), []);
});
