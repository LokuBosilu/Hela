// The War of Dreams: the true stones carry her across and the lies do not, a fall puts her back,
// only the lie ends the choosing, and Kalanath can be beaten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step } from '../src/sim.js';
import { statements } from '../src/dream.js';
import { createBattle, act, moves, actor, intent } from '../src/battle.js';
import { DREAM } from '../src/levels/dream.js';
import { nextScene } from '../src/levels/tank.js';
import { DT, run } from './play.mjs';

const walk = (s, x) => {
  for (let i = 0; i < 900 && Math.abs(s.body.x - x) > 0.08 && s.phase === 'journey'; i++) step(s, { right: x > s.body.x, left: x < s.body.x }, DT);
  run(s, {}, 0.2);
};
// Jump from where she stands and steer for x.
const hop = (s, x, y = 0) => {
  step(s, { jump: true, right: true }, DT);
  for (let i = 0; i < 200 && !s.body.grounded; i++) step(s, { right: s.body.x < x }, DT);
  assert.ok(s.body.grounded && Math.abs(s.body.y - y) < 0.01 && Math.abs(s.body.x - x) < 0.5, `missed ${x},${y}: at ${s.body.x.toFixed(2)},${s.body.y.toFixed(2)}`);
};

function cross(s, scenes) {
  walk(s, 9.9); scenes();
  hop(s, 12.6); hop(s, 15.6); walk(s, 16.3); hop(s, 18.8);
  walk(s, 23.9); scenes();
  hop(s, 26); walk(s, 26.5); hop(s, 28.9, 1); walk(s, 29.5); hop(s, 32.6);
  walk(s, 37.9); scenes();
  hop(s, 40.2); walk(s, 40.7); hop(s, 42.8); walk(s, 43.3); hop(s, 45.8, 0.6); walk(s, 46.3); hop(s, 48.6);
  walk(s, 53.9); scenes();
  walk(s, 56.6); hop(s, 57.3, 1.1); walk(s, 57.8); hop(s, 60.4); walk(s, 60.9); hop(s, 62.8);
  walk(s, 67);
}

test('the true stones carry her to the heart, where only the lie ends the dream', () => {
  const s = createState(DREAM);
  const seen = new Set();
  const scenes = () => { for (let sc = nextScene(DREAM, s, seen); sc; sc = nextScene(DREAM, s, seen)) seen.add(sc.id); };
  scenes();
  cross(s, scenes);
  assert.equal(s.dream.falls, 0);
  assert.equal(s.phase, 'choose');
  assert.deepEqual(s.clues, ['shadow']);
  scenes();
  // No arrow until she has asked something.
  step(s, { action: true }, DT);
  assert.equal(s.phase, 'choose');
  assert.equal(s.dream.choice.misses, 0);
  const shoot = (seat) => {
    step(s, { pickAt: DREAM.dream.marks[seat] }, DT);
    step(s, { action: true }, DT);
  };
  step(s, { ask: 1 }, DT);
  scenes();
  shoot(statements(s).findIndex((line) => !line.lie));
  assert.equal(s.dream.choice.misses, 1);
  assert.equal(s.phase, 'choose');
  assert.equal(s.dream.choice.asked, null);
  scenes();
  // That question is spent; the other two are still hers to ask.
  step(s, { ask: 1 }, DT);
  assert.equal(s.dream.choice.asked, null);
  step(s, { ask: 2 }, DT);
  scenes();
  const lie = statements(s).findIndex((line) => line.lie);
  for (let i = 0; i < lie; i++) step(s, { pick: 1 }, DT);
  step(s, { action: true }, DT);
  assert.equal(s.phase, 'boss');
  scenes();
  assert.deepEqual([...seen].sort(), ['answers1', 'answers2', 'broken', 'doubtGiriba', 'doubtMakara', 'doubtRavana', 'heart', 'intro', 'missed', 'seer']);
});

test('after all three are spent the questions come back', () => {
  const s = createState(DREAM);
  cross(s, () => {});
  for (const n of [0, 1, 2]) {
    step(s, { ask: n }, DT);
    step(s, { pickAt: DREAM.dream.marks[statements(s).findIndex((line) => !line.lie)] }, DT);
    step(s, { action: true }, DT);
  }
  assert.equal(s.dream.choice.misses, 3);
  assert.deepEqual(s.dream.choice.used, []);
});

test('every question has exactly one lie among as many answers as there are places, not always the same one', () => {
  const seats = DREAM.dream.questions.map((question) => {
    assert.equal(question.answers.length, DREAM.dream.marks.length);
    assert.equal(question.answers.filter((line) => line.lie).length, 1);
    return question.answers.findIndex((line) => line.lie);
  });
  assert.equal(new Set(seats).size, seats.length);
});

test('turning changes the view and not the ground; a lie lets her fall back to safety', () => {
  const s = createState(DREAM);
  walk(s, 9.9);
  step(s, { turn: -1 }, DT);
  assert.equal(s.dream.view, 2);
  step(s, { turn: 1 }, DT);
  step(s, { turn: 1 }, DT);
  assert.equal(s.dream.view, 1);
  assert.equal(s.dream.turns, 3);
  // Where the red view shows a stone and there is none.
  step(s, { jump: true, right: true }, DT);
  for (let i = 0; i < 200 && s.dream.falls === 0; i++) step(s, { right: s.body.x < 14.4 }, DT);
  assert.equal(s.dream.falls, 1);
  assert.equal(s.body.x, 3);
});

test('Kalanath can be beaten', () => {
  const b = createBattle(['shadow'], 'kalanath');
  for (let i = 0; i < 60 && !b.won; i++) {
    const open = moves(b).filter((m) => m.open).map((m) => m.id);
    const want = { makara: intent(b) === 'nightmare' ? 'shield' : 'strike', darani: 'shadowshot', ravana: 'fell' }[actor(b)];
    act(b, open.includes(want) ? want : open[0]);
  }
  assert.ok(b.won);
  assert.equal(b.restarts, 0);
});
