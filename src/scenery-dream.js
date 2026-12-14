// Inside the shared dream: rock over an endless drop, stones that are there in one view and not in
// another, and at the far end several men who look alike. What is true casts a shadow; a lie does not.
import * as THREE from 'three';
import { rand, softDot } from './scenery.js';
import { halo } from './effects.js';
import { part, block, egg, ball, ring, stroke, turned } from './toon.js';
import { earth, ground, sky, made, mood, settle } from './world3d.js';
import { createFigure } from './figures3d.js';

// One look for each view: the sky, the haze, the light and the stone.
const LOOK = [
  { stops: [[0, '#2a1028'], [0.55, '#8a3440'], [1, '#e88a4a']], fog: 0x8a3c48, fill: 0xf0c8c0, sun: 0xffc090, rim: 0xff6a50, body: 0x74424c, cap: 0xb4685a },
  { stops: [[0, '#08201e'], [0.55, '#1f5a50'], [1, '#9ac890']], fog: 0x2c6456, fill: 0xc0e8d8, sun: 0xd8ffd0, rim: 0x50ffc0, body: 0x3c5c54, cap: 0x74a878 },
  { stops: [[0, '#05061a'], [0.55, '#1c2458'], [1, '#6a70b8']], fog: 0x28306a, fill: 0xc0c8f8, sun: 0xd0d8ff, rim: 0x7090ff, body: 0x3c4070, cap: 0x7880b8 },
];

export function createDreamScenery(scene, level) {
  const skies = LOOK.map((look) => sky({ stops: look.stops, stars: 140 }));
  const waking = sky({ stops: [[0, '#3a5a8c'], [0.55, '#c88a78'], [1, '#ffd28a']], stars: 0 }); // morning, on the high rock
  const dreamt = new THREE.Group(); // what goes when the dream does
  scene.add(dreamt);
  scene.background = skies[0];
  scene.fog = new THREE.Fog(LOOK[0].fog, 100, 200);
  const placed = []; // what never moves, to be merged
  const add = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); placed.push(object); return object; };
  const live = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); return object; };
  const plain = (colour, extra = {}) => new THREE.MeshBasicMaterial({ color: colour, fog: false, ...extra });
  const dot = softDot();
  const at = (object, x, y, z) => { object.position.set(x, y, z); return object; };
  const { spots, marks } = level.dream;

  // A shadow hangs in the air behind whatever is really there.
  const shade = plain(0x0a0412, { transparent: true, opacity: 0.6, depthWrite: false });
  const shadowOf = (b, group) => {
    const wide = b.x1 - b.x0, tall = b.y1 - b.y0;
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(wide, tall), shade);
    dark.position.set((b.x0 + b.x1) / 2 + 0.5, (b.y0 + b.y1) / 2 - 0.75, -1.3);
    group.add(dark);
  };

  // ---- the ground, true in every view ------------------------------------------------------
  const grounds = new THREE.Group();
  const road = new THREE.Group(); // put away once awake, or its edge would cross the open rock
  scene.add(road);
  for (const b of level.static) {
    if (b.kind !== 'floor') continue;
    const wide = b.x1 - b.x0, mid = (b.x0 + b.x1) / 2;
    road.add(at(earth(wide, 3, 6, { body: 0x4a3458, stones: [0x5a4068, 0x3a2848, 0x6a4a74], cap: 0x8a6c98 }), mid, -1.5, -2));
    shadowOf({ x0: b.x0, x1: b.x1, y0: -3, y1: 0 }, grounds);
  }
  road.add(grounds);

  // ---- the stretches: three tellings of each ----------------------------------------------------
  const slab = (b, look) => made((g) => {
    const wide = b.x1 - b.x0, tall = b.y1 - b.y0;
    part(g, block(wide, tall, 1.4, 0.07), look.body, 0, 0, 0, 0.022);
    part(g, block(wide + 0.04, 0.1, 1.44, 0.04), look.cap, 0, tall / 2 - 0.04, 0, 0.012);
    // Rubble hanging beneath, so that it floats.
    if (b.y0 < 0) for (let i = 0; i < wide; i++) part(g, egg(0.2 + rand() * 0.14, 0.18 + rand() * 0.2, 0.3), look.body, -wide / 2 + 0.4 + i, -tall / 2 - 0.08, 0, 0.014);
  });
  const tellings = LOOK.map((look, view) => {
    const group = new THREE.Group();
    for (const spot of spots) {
      const real = spot.truth === view;
      for (const b of real ? spot.real : spot.lies[view]) {
        const piece = slab(b, look);
        piece.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 0);
        group.add(piece);
        if (real) shadowOf(b, group);
      }
    }
    return live(group);
  });

  // ---- things adrift in the dream --------------------------------------------------------------
  const drifting = [];
  for (let i = 0; i < 26; i++) {
    const rock = made((g) => {
      part(g, egg(0.5 + rand(), 0.3 + rand() * 0.4, 0.6), 0x3a2a52, 0, 0, 0, 0.03);
      part(g, egg(0.3, 0.6, 0.3), 0x2c1e42, 0, -0.5, 0, 0.022);
    });
    const home = -2.5 + (i % 2) * 5.5 + rand() * 2;
    drifting.push({ mesh: live(rock, i * 3.6 - 6 + rand() * 2, home, -10 - rand() * 9), home, phase: rand() * 7 });
    dreamt.add(rock);
  }
  // Doorways that lead nowhere.
  for (const x of [5, 21, 35, 51, 66, 79]) {
    dreamt.add(at(made((g) => {
      for (const side of [-0.8, 0.8]) part(g, block(0.22, 2.8, 0.22, 0.05), 0x6a5488, side, 1.4, 0, 0.02);
      part(g, block(2.1, 0.26, 0.3, 0.07), 0x8a6ca8, 0, 2.9, 0, 0.02);
    }), x, 0, -4.2));
  }
  // The rock where the seer waited, and his wheel of light over the heart.
  const wheel = live(made((g) => {
    part(g, ring(1.3, 0.06), 0xeab445, 0, 0, 0, 0.016);
    part(g, ring(0.8, 0.04), 0xeab445, 0, 0, 0, 0.012);
    for (let i = 0; i < 8; i++) part(g, block(0.05, 2.9, 0.05, 0.02), 0xeab445, 0, 0, 0, 0.01).rotation.z = (i / 8) * Math.PI;
    part(g, ball(0.22), 0x9fe0ff, 0, 0, 0.1, 0.014);
  }), 72, 3.6, -5.5);
  dreamt.add(wheel);
  wheel.add(halo(dot, 0x8ad0ff, 5, 0.4));
  for (const x of [63.2, 77]) {
    add(made((g) => {
      part(g, turned([[0.001, 0], [0.22, 0.02], [0.1, 0.12], [0.08, 0.9], [0.26, 1.02], [0.001, 1.02]], 0), 0xb08a4a, 0, 0, 0, 0.018);
      part(g, stroke([[0, 1.04, 0], [0.02, 1.2, 0], [0, 1.38, 0]], [0.07, 0.09, 0.004]), 0xffb040, 0, 0, 0, 0);
    }), x, 0, -1.6);
  }

  // ---- the high rock, seen only awake -----------------------------------------------------------
  const woken = new THREE.Group();
  scene.add(woken);
  // Open rock all round, for the cameras behind each hero.
  woken.add(at(ground(60, 46, 0x9a7080, [0x8a6270, 0xaa8090, 0x7c5868, 0x9c7a78], 500), level.boss.at, -0.01, -1.6));
  // The crags ring it beyond where any of those cameras stand, open on the side the wide one looks
  // from. In degrees round the boss, with 0 toward the wide camera.
  for (const [degrees, radius, tall] of [[78, 17, 2.2], [102, 15, 3.4], [128, 16.5, 2.4], [154, 14, 1.8], [180, 18, 5], [207, 14.5, 2.6], [232, 16, 4], [258, 15, 3], [282, 17.5, 2.2]]) {
    const a = (degrees * Math.PI) / 180;
    woken.add(at(made((g) => {
      part(g, egg(1.2, tall, 1), 0x7a5a68, 0, tall * 0.5, 0, 0.035);
      part(g, egg(0.8, tall * 0.55, 0.8), 0x8c6a76, 0.9, tall * 0.25, 0.3, 0.028);
      for (const side of [-0.9, 1.6]) part(g, egg(0.4, 0.28, 0.4), 0x6a4c5c, side, 0.1, 0.7, 0.02);
    }), level.boss.at + Math.sin(a) * radius, 0, -1.6 + Math.cos(a) * radius));
  }
  // Far peaks under the morning.
  for (let i = 0; i < 12; i++) woken.add(at(made((g) => part(g, turned([[0.001, 0], [4 + rand() * 2, 0.2], [0.001, 4 + rand() * 5]], 0), 0x6a5a80, 0, 0, 0, 0.05)), 34 + i * 7, -5, -32 - rand() * 8));

  // ---- the four who look alike ---------------------------------------------------------------------
  const same = marks.map((x, i) => {
    const figure = createFigure('makara');
    figure.root.position.set(x, 0, -0.1 - (i % 2) * 0.25);
    scene.add(figure.root);
    return { figure, x };
  });
  const pointer = live(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 4).rotateX(Math.PI), plain(0xffd060)));
  const spotLight = live(halo(dot, 0xffd060, 2.2, 0.5));

  function update(s, time, dt, speaker = null, seat = 1) {
    const view = s.dream.view, look = LOOK[view];
    const awake = Boolean(s.on.lieShot);
    scene.background = awake ? waking : skies[view];
    scene.fog.color.set(awake ? 0xc89880 : look.fog);
    mood(scene, awake ? { fill: [0xfff0e0, 1.0], sun: [0xffe0b0, 1.15], rim: [0xffa060, 1.1] } : { fill: [look.fill, 1.0], sun: [look.sun, 1.0], rim: [look.rim, 1.3] });
    tellings.forEach((group, i) => { group.visible = !awake && i === view; });
    dreamt.visible = road.visible = !awake;
    woken.visible = awake;

    for (const d of drifting) {
      d.mesh.position.y = d.home + Math.sin(time * 0.4 + d.phase) * 0.35;
      d.mesh.rotation.z = Math.sin(time * 0.23 + d.phase) * 0.18;
    }
    wheel.rotation.z = time * 0.12;

    const choosing = s.phase === 'choose';
    const shown = !s.on.lieShot && s.body.x > 56;
    // Which of the four to mark: the one speaking, else the one she is looking along the arrow at.
    const marked = speaker === 'makara' ? seat : !speaker && choosing && s.dream.choice.asked !== null ? s.dream.choice.at : null;
    same.forEach(({ figure }, i) => {
      figure.root.visible = shown;
      if (!shown) return;
      figure.update(dt, time + i * 0.02, { heading: Math.PI + 0.45, brace: false, speaking: marked === i });
    });
    pointer.visible = spotLight.visible = shown && marked !== null && !s.won;
    if (pointer.visible) {
      const x = marks[marked];
      pointer.position.set(x, 1.85 + Math.sin(time * 4) * 0.06, 0);
      spotLight.position.set(x, 0.7, -0.7);
    }
  }

  const settled = Promise.resolve().then(() => settle(scene, placed));
  return { update, ready: settled };
}
