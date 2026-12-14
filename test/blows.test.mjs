// The fight's timing: everything meets at the moment a blow lands.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HIT, LOOSE, lunge, swing, draw, flight, knock, reach } from '../src/blows.js';

test('whoever strikes by hand is in reach, with the blade down, when the blow lands', () => {
  assert.equal(lunge(HIT), 1);
  assert.ok(swing(HIT) <= 0.6 + 1e-9 && swing(0.4) === 1);
  assert.ok(lunge(0) === 0 && lunge(1) === 0 && swing(1) === 0);
});

test('an arrow leaves a drawn bow and arrives when the blow lands', () => {
  assert.equal(flight(LOOSE - 0.01), null);
  assert.equal(flight(HIT), 1);
  assert.ok(draw(LOOSE - 0.02) > 0.95 && draw(LOOSE) < 0.1);
});

test('nobody staggers before they are struck, and all are home by the end', () => {
  assert.equal(knock(HIT - 0.01), 0);
  assert.ok(knock(HIT + 0.12) > 0.99);
  assert.equal(knock(1), 0);
});

test('reaching stops short by the gap, and never backs away', () => {
  const near = reach({ x: 0, z: 0 }, { x: 3, z: 4 }, 1, 1);
  assert.ok(Math.abs(Math.hypot(near.x - 3, near.z - 4) - 1) < 1e-9);
  assert.deepEqual(reach({ x: 0, z: 0 }, { x: 0.5, z: 0 }, 1, 1), { x: 0, z: 0 });
});
