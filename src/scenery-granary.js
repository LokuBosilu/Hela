// A starving village at night: huts and the barred granary, the wells, the back gate and the forest
// past it, the commander's own soldiers, the fire, and the families who file out behind him.
import * as THREE from 'three';
import { loadKit, rand, pick, softDot } from './scenery.js';
import { halo } from './effects.js';
import { part, egg, ball, block, limb, stroke, turned } from './toon.js';
import { bricks, hills, ground, earth, sky, made, mood, settle } from './world3d.js';
import { createFigure } from './figures3d.js';
import { burning, SIGHT } from './granary.js';

const WOOD = 0x6a472c, THATCH = 0xb8944a, MUD = 0x9a7452;

export function createGranaryScenery(scene, level) {
  scene.background = sky({ stops: [[0, '#141830'], [0.6, '#4a3350'], [1, '#c0653c']], stars: 120 });
  scene.fog = new THREE.Fog(0x5a3f4a, 100, 200);
  const placed = []; // what never moves, to be merged
  const add = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); placed.push(object); return object; };
  const live = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); return object; };
  const plain = (colour, extra = {}) => new THREE.MeshBasicMaterial({ color: colour, fog: false, ...extra });
  const veil = (colour, opacity) => plain(colour, { transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const dot = softDot();
  const { gate, wells, families } = level.granary;

  // ---- the land ------------------------------------------------------------------------
  add(hills(-40, 90, -34, -0.4, 2.5, 0x3a2c40, 6));
  add(hills(-40, 90, -46, 0, 5, 0x523a4e, 9));
  add(ground(170, 40, 0x7a5c44, [0x6a4e3a, 0x8c6c4e, 0x5c4434], 600), 22, -0.02, -25);
  // Cracked, rainless earth.
  add(earth(56, 3, 6, { body: 0x6e4a34, stones: [0x80593e, 0x5c3e2c, 0x8c6646], cap: 0x8f7442 }), 22, -1.5, -2);

  // ---- huts and the granary --------------------------------------------------------------
  const hut = (x, wide, tall, z = -2.2) => {
    add(made((g) => {
      part(g, block(wide, tall, 1.4, 0.08), MUD, 0, tall / 2, 0, 0.025);
      part(g, block(0.8, 1.35, 0.1, 0.03), 0x2a1a14, 0, 0.68, 0.7, 0.014);
      for (const side of [-1, 1]) part(g, block(wide * 0.62, 0.22, 1.8, 0.05), THATCH, side * wide * 0.27, tall + 0.3, 0, 0.022).rotation.z = -side * 0.42;
      part(g, block(0.3, 0.2, 1.9, 0.06), 0x9a7a3c, 0, tall + 0.62, 0, 0.016);
    }), x, 0, z);
    const window = live(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), plain(0xffc060)), x + wide * 0.3, tall * 0.6, z + 0.71);
    window.add(halo(dot, 0xff9a40, 1, 0.45));
    return window;
  };
  const homes = families.map((f) => ({ ...f, window: f.id === 'store' ? null : hut(f.x, 2.6, 1.9) }));
  const store = families.find((f) => f.id === 'store').x;
  add(made((g) => {
    part(g, bricksless(4.6, 3, 1.6), 0xa8865c, 0, 1.75, 0, 0.03);
    for (const x of [-2, -0.7, 0.7, 2]) part(g, limb(0.14, 0.14, 0.3), 0x6a5a4a, x, 0.3, 0.6, 0.018);
    part(g, block(1.2, 1.5, 0.12, 0.03), WOOD, 0, 1, 0.82, 0.018);
    part(g, block(1.4, 0.14, 0.1, 0.03), 0x4a4644, 0, 1.15, 0.9, 0.012);
    for (const side of [-1, 1]) part(g, block(3, 0.3, 2.2, 0.06), THATCH, side * 1.25, 3.75, 0, 0.026).rotation.z = -side * 0.45;
  }), store, 0, -2.4);
  for (const x of [8, 28, 38.5, 43]) hut(x, 1.9 + rand() * 0.5, 1.5 + rand() * 0.4, -4.4);
  function bricksless(w, h, d) { return block(w, h, d, 0.18); }

  // ---- the wells ---------------------------------------------------------------------------
  for (const w of wells) {
    add(made((g) => {
      part(g, turned([[0.55, 0], [0.6, 0.5], [0.66, 0.56], [0.5, 0.56], [0.46, 0.25]], 0), 0x8a7f74, 0, 0, 0, 0.022, THREE.DoubleSide);
      for (const side of [-0.6, 0.6]) part(g, limb(0.055, 0.055, 1.2), WOOD, side, 1.6, 0, 0.014);
      part(g, block(1.45, 0.1, 0.14, 0.04), WOOD, 0, 1.66, 0, 0.016);
      part(g, stroke([[0, 1.62, 0], [0, 1.05, 0]], [0.012, 0.012]), 0xc4a35a, 0, 0, 0, 0.006);
      part(g, turned([[0.001, 0.82], [0.13, 0.84], [0.17, 1.05], [0.14, 1.05]], 0), 0x7d5236, 0, 0, 0, 0.012, THREE.DoubleSide);
    }), w.x, 0, -1.2);
    add(new THREE.Mesh(new THREE.CircleGeometry(0.46, 20).rotateX(-Math.PI / 2), plain(0x2c5a70)), w.x, 0.46, -1.2);
  }

  // ---- the back gate and the forest -----------------------------------------------------------
  add(made((g) => {
    for (const x of [-0.95, 0.95]) part(g, limb(0.16, 0.18, 2.8), WOOD, x, 2.8, 0, 0.026);
    part(g, block(2.3, 0.22, 0.3, 0.06), WOOD, 0, 2.75, 0, 0.022);
  }), gate.x, 0, -1.3);
  for (let x = gate.x + 1.35; x < gate.x + 3.4; x += 0.34) add(made((g) => part(g, limb(0.09, 0.12, 1.5 + rand() * 0.2), WOOD, 0, 1.55, 0, 0.018)), x, 0, -1.5);
  const leaves = [-1, 1].map((side) => {
    const hinge = new THREE.Group();
    const leaf = made((g) => {
      for (let i = 0; i < 3; i++) part(g, block(0.26, 2.3, 0.14, 0.03), i % 2 ? 0x7a5232 : 0x6a4428, -side * (0.16 + i * 0.28), 1.2, 0, 0.016);
      for (const y of [0.6, 1.8]) part(g, block(0.86, 0.12, 0.18, 0.03), 0x4a4644, -side * 0.44, y, 0, 0.012);
    });
    hinge.add(leaf);
    live(hinge, gate.x + side * 0.88, 0, -1.25);
    return { hinge, side };
  });

  // ---- the fire ----------------------------------------------------------------------------------
  const blazes = level.granary.fires.map((f) => {
    add(made((g) => {
      for (const [x, lean] of [[-0.3, 0.5], [0.25, -0.6], [0, 0.1]]) part(g, limb(0.07, 0.07, 0.9), 0x2a1c16, x, 0.55, 0, 0.012).rotation.z = lean;
    }), f.x, 0, -0.3);
    const flames = [0, 1, 2, 3, 4].map((i) => {
      const tongue = live(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.9, 8).translate(0, 0.45, 0), veil(i % 2 ? 0xffc040 : 0xff6a20, 0.92)), f.x + (i - 2) * 0.22, 0, -0.15 + (i % 2) * 0.3);
      return tongue;
    });
    const glow = live(halo(dot, 0xff6a1a, 3, 0.32), f.x, 0.8, 0.2);
    const smoke = [0, 1, 2].map(() => live(halo(dot, 0x8a8088, 1.6, 0.35)));
    return { ...f, flames, glow, smoke };
  });

  // ---- the soldiers ------------------------------------------------------------------------------
  const guards = level.granary.soldiers.map((g) => {
    const figure = createFigure('soldier');
    live(figure.root);
    const shape = new THREE.Shape([new THREE.Vector2(0.1, 1.05), new THREE.Vector2(SIGHT, 1.6), new THREE.Vector2(SIGHT, 0), new THREE.Vector2(0.1, 0.9)]);
    const cone = live(new THREE.Mesh(new THREE.ShapeGeometry(shape), veil(0xffd060, 0.18)), 0, 0, 0.25);
    const mark = live(new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), plain(0xffd060)));
    return { id: g.id, figure, cone, mark, last: g.from };
  });

  // ---- the families --------------------------------------------------------------------------------
  const SIZE = { girl: 0.82, drumboy: 0.86 };
  const folk = families.map((f) => ({
    id: f.id,
    people: f.who.map((who, i) => {
      const figure = createFigure(who);
      figure.root.scale.setScalar(SIZE[who] ?? 1);
      live(figure.root);
      return { who, figure, home: f.x - 0.5 + i * 0.6, last: f.x };
    }),
  }));
  const pail = live(made((g) => {
    part(g, turned([[0.001, 0], [0.1, 0.02], [0.13, 0.2], [0.11, 0.2]], 0), 0x7d5236, 0, 0, 0, 0.012, THREE.DoubleSide);
    part(g, egg(0.105, 0.02, 0.105), 0x4a90b0, 0, 0.18, 0, 0);
  }));
  // The sword he leaves in the ground.
  const sword = live(made((g) => {
    part(g, block(0.09, 0.9, 0.03, 0.012), 0xd3dae4, 0, 0.3, 0, 0.012);
    part(g, block(0.32, 0.07, 0.08, 0.02), 0x8a6236, 0, 0.78, 0, 0.01);
    part(g, limb(0.03, 0.03, 0.16), 0x4a2016, 0, 0.96, 0, 0.008);
    part(g, ball(0.05), 0x8a6236, 0, 0.99, 0, 0.008);
  }));

  const ready = loadKit(add, [
    ['campfire', 41.5, 0, -1.4, 0.45], ['logStack', 37.8, 0, -1.8, 0.6], ['rockA', 17.6, 0, -4, 0.8], ['rockC', 31, 0, -3.6, 0.9],
    // The forest the villagers go into.
    ...[[-4, -4, 3.6], [-2.2, -2.4, 3], [-0.6, -4.6, 3.8], [0.6, -2.8, 2.6], [1.4, -5.4, 4.2], [-3, -6, 4.4], [-5.5, -2, 3.2], [3, -6.4, 3.4]]
      .map(([x, z, h]) => [pick(['tree', 'treeFat', 'treeDark']), x, 0, z, h]),
    ['bushLarge', 0.2, 0, -1.6, 0.8], ['bushLarge', -2.6, 0, -0.9, 0.7],
    ...Array.from({ length: 34 }, (_, i) => [pick(['treeDark', 'rockC', 'rockE', 'treeDark']), i * 2.4 - 24 + rand(), 0, -16 - rand() * 9, 0.9 + rand() * 1.6]),
  ], { grass: 0x6a6a40, dirt: 0x7a5c44, stone: 0x8a7a70, stoneDark: 0x5c5048, leafsDark: 0x2c4434, leafsGreen: 0x3c5a3a });

  const faceAlong = (dir) => (dir >= 0 ? -0.45 : Math.PI + 0.45);
  const stride = (from, to) => (Math.abs(to - from) < 0.5 ? Math.abs(to - from) : 0);

  function update(s, time, dt, speaker = null) {
    const r = s.granary, c = s.body;
    mood(scene, { fill: [0xd8c0d0, 0.95], sun: [0xffc8a0, 0.95], rim: [0xff8a50, 1.2] });

    for (const g of guards) {
      const now = r.soldiers.find((o) => o.id === g.id);
      const moved = stride(g.last, now.x);
      g.last = now.x;
      g.figure.root.position.set(now.x, 0, -0.15);
      g.figure.update(dt, time, { moved, heading: faceAlong(now.dir), speaking: speaker === 'soldier' && g.id === 'storeGuard' });
      const seeing = r.seer === g.id;
      g.cone.visible = now.mode === 'walk';
      g.cone.position.x = now.x;
      g.cone.scale.x = now.dir;
      g.cone.material.color.set(seeing ? 0xff3a2a : 0xffd060);
      g.cone.material.opacity = seeing ? 0.45 : 0.16;
      g.mark.visible = seeing || now.mode === 'away' || now.sulk > 0;
      g.mark.material.color.set(seeing || now.sulk > 0 ? 0xff5a3a : 0x7fd06a);
      g.mark.position.set(now.x, 1.75 + Math.sin(time * 6) * 0.05, 0);
    }

    for (const family of folk) {
      const saved = r.saved.includes(family.id), led = r.leading === family.id;
      family.people.forEach((p, i) => {
        const at = led ? r.followers[i] : null;
        p.figure.root.visible = !saved;
        if (saved) return;
        const x = at ? at.x : p.home;
        const moved = stride(p.last, x);
        p.last = x;
        p.figure.root.position.set(x, 0, at ? -0.05 - i * 0.07 : -1.05);
        p.figure.update(dt, time, { moved, heading: at ? faceAlong(at.facing) : faceAlong(i % 2 ? -1 : 1), speaking: speaker === p.who });
      });
    }
    for (const h of homes) if (h.window) h.window.visible = !r.saved.includes(h.id);

    for (const leaf of leaves) {
      const open = r.gate ? leaf.side * 1.9 : 0;
      leaf.hinge.rotation.y += (open - leaf.hinge.rotation.y) * (1 - Math.exp(-dt * 4));
    }

    for (const b of blazes) {
      const fire = r.fires.find((f) => f.id === b.id);
      const on = burning(fire, r.t);
      // A wisp before it catches, so it can be seen coming.
      const soon = !on && fire.at - r.t < 6 && r.t < fire.at;
      b.flames.forEach((tongue, i) => {
        tongue.visible = on;
        tongue.scale.set(1, 1 + Math.sin(time * 13 + i * 2.1) * 0.25, 1);
      });
      b.glow.visible = on;
      b.smoke.forEach((puff, i) => {
        const k = (time * 0.35 + i / 3) % 1;
        puff.visible = on || soon;
        puff.position.set(b.x + Math.sin(time + i * 2) * 0.2, 0.8 + k * 2.4, -0.3);
        puff.material.opacity = (on ? 0.4 : 0.28) * (1 - k);
      });
    }

    pail.visible = r.bucket;
    pail.position.set(c.x - c.facing * 0.3, c.y + 0.3, 0.3);
    sword.visible = s.won;
    sword.position.set(c.x - 0.75, -0.05, 0.1);
  }

  const settled = ready.then(() => settle(scene, placed));
  return { update, ready: settled };
}
