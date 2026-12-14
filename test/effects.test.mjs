import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createEffects, KINDS } from '../src/effects.js';

const make = (cap) => createEffects(new THREE.Scene(), new THREE.Texture(), cap);

test('a burst appears and then burns out', () => {
  const fx = make(100);
  fx.burst('hit', 0, 1, 0);
  assert.equal(fx.live(), KINDS.hit.count);
  for (let i = 0; i < 90; i++) fx.update(1 / 60);
  assert.equal(fx.live(), 0);
});

test('the pool never grows past its size', () => {
  const fx = make(20);
  for (let i = 0; i < 10; i++) fx.burst('dust', 0, 0, 0);
  assert.equal(fx.live(), 20);
});

test('clearing puts every dot out', () => {
  const fx = make(50);
  fx.burst('block', 0, 0, 0);
  fx.clear();
  assert.equal(fx.live(), 0);
});
