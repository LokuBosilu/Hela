import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createFigure, NAMES } from '../src/figures3d.js';
import { createRider } from '../src/riders3d.js';
import { createBoss3D, createGiriba3D, createKadira3D } from '../src/boss3d.js';

const POSES = [{}, { moved: 0.05 }, { airborne: true }, { pushing: true }, { action: 1 }, { charging: true, moved: 0.1 }, { reeling: true }, { heading: 2, facing: -1 }];

function run(figure, pose) {
  for (let i = 0; i < 40; i++) figure.update(1 / 60, i / 60, pose);
  figure.root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(figure.root);
}
const draws = (root) => {
  let n = 0;
  root.traverse((o) => { if (o.isMesh) n++; });
  return n;
};

test('every person can be built and posed, stands on the ground and stays cheap to draw', () => {
  for (const name of NAMES) {
    const figure = createFigure(name);
    const box = run(figure, {});
    assert.ok(box.min.y > -0.12 && box.min.y < 0.1, `${name} stands at ${box.min.y}`);
    assert.ok(box.max.y > 1.1 && box.max.y < 2.3, `${name} is ${box.max.y} high`);
    assert.ok(draws(figure.root) <= 50, `${name} takes ${draws(figure.root)} draws`);
    for (const pose of POSES) assert.ok(Number.isFinite(run(figure, pose).max.y), `${name} breaks in ${JSON.stringify(pose)}`);
  }
});

test('the riders keep to the height the road allows for them', () => {
  for (const name of ['kambili', 'trooper']) {
    const rider = createRider(name);
    const box = run(rider, {});
    assert.ok(box.max.y > 1.5 && box.max.y < 2.4, `${name} is ${box.max.y} high`);
    assert.ok(draws(rider.root) <= 45, `${name} takes ${draws(rider.root)} draws`);
    for (const pose of POSES) assert.ok(Number.isFinite(run(rider, pose).max.y), `${name} breaks in ${JSON.stringify(pose)}`);
  }
});

test('the bosses are merged into a few draws', () => {
  for (const make of [createBoss3D, createGiriba3D, createKadira3D]) {
    const boss = make();
    assert.ok(draws(boss.root) <= 70, `${make.name} takes ${draws(boss.root)} draws`);
  }
});
