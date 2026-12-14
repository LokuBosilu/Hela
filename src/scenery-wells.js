// The valley of the black wells and the falls above it: the sick on their mats and Peshali's pot
// below; the rock face, the water, the falling stones, the cracked holds and the visions above.
import * as THREE from 'three';
import { loadKit, rand, pick, softDot } from './scenery.js';
import { halo } from './effects.js';
import { part, egg, ball, block, limb, stroke, turned } from './toon.js';
import { earth, bricks, hills, ground, sky, water, made, mood, settle } from './world3d.js';
import { createFigure } from './figures3d.js';
import { stoneAt, gushAt } from './wells.js';

const LEDGE = { mortar: 0x5a4c3c, stones: [0xb3a080, 0xa18e70, 0xc4b08c], moss: 0x8fae45 };

export function createWellsScenery(scene, level) {
  scene.background = sky({ stops: [[0, '#1b2136'], [0.6, '#4a4a68'], [1, '#c98a6a']], stars: 90 });
  scene.fog = new THREE.Fog(0x7a6a78, 100, 200);
  const placed = []; // what never moves, to be merged
  const add = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); placed.push(object); return object; };
  const live = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); return object; };
  const plain = (colour, extra = {}) => new THREE.MeshBasicMaterial({ color: colour, fog: false, ...extra });
  const veil = (colour, opacity) => plain(colour, { transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const dot = softDot();
  const { face, sick, pot, stones, loose, visions } = level.wells;
  const top = face.ledges.at(-1);
  const wide = face.x1 - face.x0, middle = (face.x0 + face.x1) / 2;

  // ---- the valley -------------------------------------------------------------------
  add(hills(-50, 80, -34, -0.4, 3.5, 0x3a3a54, 5));
  add(hills(-50, 80, -46, 0, 7, 0x55506a, 9));
  add(ground(150, 40, 0x6a5d52, [0x584c46, 0x7a6c5c, 0x4c443f], 600), 12, -0.02, -25);
  add(earth(31, 3, 6, { body: 0x55453f, stones: [0x66544a, 0x463a37, 0x6e5c50], cap: 0x6f7a48 }), 14.5, -1.5, -2);

  // The wells, gone black.
  for (const [x, z] of [[0.6, -2.4], [6.8, -3.2], [11, -2.8], [14.2, -1.8]]) {
    add(made((g) => {
      part(g, turned([[0.62, 0], [0.66, 0.55], [0.72, 0.62], [0.54, 0.62], [0.5, 0.3]], 0), 0x8a7f74, 0, 0, 0, 0.022, THREE.DoubleSide);
      for (const side of [-0.66, 0.66]) part(g, limb(0.06, 0.06, 1.1), 0x5a3f2c, side, 1.5, 0, 0.014);
      part(g, block(1.6, 0.12, 0.14, 0.04), 0x5a3f2c, 0, 1.56, 0, 0.016);
    }), x, 0, z);
    add(new THREE.Mesh(new THREE.CircleGeometry(0.55, 24).rotateX(-Math.PI / 2), plain(0x07050c)), x, 0.55, z);
    add(made((g) => part(g, egg(0.5, 0.13, 0.5), 0x120a1a, 0, 0.6, 0, 0.016)), x, 0, z);
    live(halo(dot, 0x6a2a8a, 1.3, 0.4), x, 0.75, z);
  }

  // Peshali's pot over its fire.
  add(made((g) => {
    for (let i = 0; i < 3; i++) part(g, stroke([[0, 0.05, 0], [Math.cos(i * 2.1) * 0.5, 0.1, Math.sin(i * 2.1) * 0.5]], [0.07, 0.05]), 0x5a3a26, 0, 0, 0, 0.012);
    part(g, turned([[0.001, 0.24], [0.3, 0.3], [0.42, 0.5], [0.36, 0.72], [0.42, 0.78], [0.3, 0.78]], 0), 0x8a5236, 0, 0, 0, 0.022, THREE.DoubleSide);
    part(g, egg(0.3, 0.05, 0.3), 0x86b85a, 0, 0.72, 0, 0);
  }), pot.x, 0, -0.35);
  const fire = live(new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.32, 8), plain(0xffa23a)), pot.x, 0.16, -0.05);
  fire.add(halo(dot, 0xff8a2a, 2.4, 0.5));
  const steam = [0, 1, 2].map(() => live(halo(dot, 0xd8f0c8, 0.5, 0.35)));

  // The sick, each on a mat, with how long they have left shown above them.
  const lying = sick.map((p) => {
    add(made((g) => {
      part(g, block(1.7, 0.08, 0.8, 0.03), 0xc4a35a, 0, 0.04, 0, 0.014);
      part(g, egg(0.22, 0.1, 0.26), 0xe8dcc0, -0.62, 0.12, 0, 0.012);
    }), p.x, 0, -0.45);
    const figure = createFigure(p.who);
    figure.root.rotation.z = Math.PI / 2;
    live(figure.root, p.x + 0.66, 0.24, -0.45);
    const back = live(new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.16), veil(0x14101c, 0.85)), p.x, 1.3, 0);
    const fill = live(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.1).translate(0.5, 0, 0), plain(0x7fd06a)), p.x - 0.5, 1.3, 0.01);
    return { ...p, figure, back, fill };
  });
  const cups = [0, 1].map(() => {
    const cup = made((g) => {
      part(g, turned([[0.001, 0], [0.07, 0.02], [0.1, 0.1], [0.08, 0.1]], 0), 0x9a5636, 0, 0, 0, 0.01, THREE.DoubleSide);
      part(g, egg(0.075, 0.025, 0.075), 0x86b85a, 0, 0.09, 0, 0);
    });
    return live(cup);
  });

  // ---- the falls ----------------------------------------------------------------------
  // Broken rock: flat-sided boulders, all of one kind drawn at once, over a dark cleft.
  const stonework = new THREE.IcosahedronGeometry(1, 0);
  const boulders = (colour, list) => {
    const mesh = new THREE.InstancedMesh(stonework, new THREE.MeshLambertMaterial({ color: colour, flatShading: true }), list.length);
    const at = new THREE.Object3D();
    list.forEach(([x, y, z, sx, sy, sz], i) => {
      at.position.set(x, y, z);
      at.scale.set(sx, sy, sz);
      at.rotation.set(rand() * 0.6 - 0.3, rand() * 0.6 - 0.3, rand() * 0.7 - 0.35);
      at.updateMatrix();
      mesh.setMatrixAt(i, at.matrix);
    });
    mesh.receiveShadow = true;
    return live(mesh);
  };
  add(new THREE.Mesh(new THREE.PlaneGeometry(wide + 0.8, top + 0.6), plain(0x2c2833)), middle, top / 2 - 0.3, -1.6);
  const slabs = [[], [], []];
  for (let y = 0.2, row = 0; y < top; y += 1.05, row++) {
    for (let x = face.x0 + (row % 2) * 0.7; x < face.x1 + 0.2; x += 1.5) {
      pick(slabs).push([x + rand() * 0.4, y + rand() * 0.3, -1.35, 0.8 + rand() * 0.35, 0.55 + rand() * 0.25, 0.45]);
    }
  }
  [0x6a6270, 0x5c5664, 0x756b74].forEach((colour, i) => boulders(colour, slabs[i]));
  const holds = [];
  for (let y = 0.6; y < top - 0.2; y += 1.15) {
    for (let x = face.x0 + 0.6; x < face.x1 - 0.4; x += 1.5) holds.push([x + rand() * 0.7, y + rand() * 0.4, -0.82, 0.17 + rand() * 0.1, 0.09 + rand() * 0.05, 0.14]);
  }
  boulders(0xa49aa4, holds);
  // The sides of the cleft.
  const sides = [];
  for (const x of [face.x0 - 0.1, face.x1 + 0.1]) for (let y = 0; y < top + 1; y += 1.1) sides.push([x + rand() * 0.2 - 0.1, y, -1, 0.55, 0.75 + rand() * 0.2, 0.55]);
  boulders(0x4c4654, sides);
  for (const y of face.ledges.slice(1)) {
    add(bricks(wide + 0.4, 0.28, 1.1, LEDGE), middle, y - 0.14, -0.5);
    add(made((g) => {
      for (let x = face.x0; x < face.x1; x += 0.7) part(g, egg(0.2, 0.09, 0.12), pick([0x6f8f3c, 0x8fae45, 0x55742f]), x + rand() * 0.3, 0, 0, 0.01);
    }), 0, y - 0.02, -0.02);
  }
  const pouring = [];
  for (const [x, w] of [[face.x0 - 0.9, 1.3], [face.x1 + 1.7, 2.8]]) {
    const fall = water(w, top + 3, { top: 0xbfe4e8, deep: 0x3a6a80, glint: 0xf6fbff });
    live(fall.mesh, x, (top + 3) / 2 - 0.5, -1.4);
    pouring.push(fall);
    for (let i = 0; i < 4; i++) live(halo(dot, 0xdff4ff, 1.6, 0.35), x - w / 2 + (i + 0.5) * (w / 4), 0.2, -0.6);
  }

  // The lip of rock each fall comes over.
  const lips = [];
  for (const [x, w] of [[face.x0 - 0.9, 1.3], [face.x1 + 1.7, 2.8]]) for (let at = -w / 2; at <= w / 2; at += 0.6) lips.push([x + at, top + 2.6 + rand() * 0.2, -1.3, 0.55, 0.4 + rand() * 0.15, 0.4]);
  boulders(0x5c5664, lips);

  // The flower at the top.
  const bloom = live(made((g) => {
    part(g, stroke([[0, 0, 0], [0.05, 0.5, 0]], [0.04, 0.03]), 0x55742f, 0, 0, 0, 0.012);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      part(g, stroke([[0.05, 0.55, 0], [0.05 + Math.cos(a) * 0.28, 0.7, Math.sin(a) * 0.28], [0.05 + Math.cos(a) * 0.34, 0.88, Math.sin(a) * 0.34]], [0.03, 0.1, 0.004], 0.5), 0xfdf6ff, 0, 0, 0, 0.01);
    }
    part(g, ball(0.09), 0xffd25a, 0.05, 0.7, 0, 0.01);
  }), 22, top, -0.5);
  bloom.add(halo(dot, 0xfff1c0, 3, 0.6));

  // Holds that will give way: cracked, to be seen only while his eyes are his own.
  const crack = plain(0x1c1420);
  const cracked = loose.map((h) => {
    const g = new THREE.Group();
    const w = h.x1 - h.x0, tall = h.y1 - h.y0;
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, tall), veil(0x3a2030, 0.45)));
    for (let x = -w / 2 + 0.5; x < w / 2 - 0.2; x += 0.75) {
      let from = [x, tall / 2 - 0.05];
      for (let i = 1; i <= 3; i++) {
        const to = [x + (rand() - 0.5) * 0.6, tall / 2 - (i * (tall - 0.1)) / 3];
        const line = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(to[0] - from[0], to[1] - from[1]), 0.045, 0.02), crack);
        line.position.set((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0.01);
        line.rotation.z = Math.atan2(to[1] - from[1], to[0] - from[0]);
        g.add(line);
        from = to;
      }
    }
    return live(g, (h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, -0.66);
  });

  const falling = stones.map((stone) => {
    const rock = live(made((g) => {
      part(g, egg(0.34, 0.3, 0.3), 0x8a6a52, 0, 0, 0, 0.03);
      part(g, egg(0.18, 0.16, 0.18), 0x76583f, 0.18, 0.14, 0.1, 0.018);
    }));
    const path = live(new THREE.Mesh(new THREE.PlaneGeometry(0.7, stone.y1 - stone.y0), veil(0xffb060, 0.16)), stone.x, (stone.y0 + stone.y1) / 2, -0.6);
    const grit = [0, 1, 2, 3, 4].map(() => live(new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), plain(0xd8b890))));
    return { ...stone, rock, path, grit };
  });
  const gushes = level.wells.water.map((w) => {
    const band = live(new THREE.Mesh(new THREE.PlaneGeometry(wide, w.y1 - w.y0), veil(0xcdf0ff, 0.8)), middle, (w.y0 + w.y1) / 2, 0.2);
    const spray = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => live(halo(dot, 0xe8faff, 0.75, 0.3), face.x0 + (i + 0.5) * (wide / 8), (w.y0 + w.y1) / 2, 0.3));
    return { ...w, band, spray };
  });

  // Those he sees dead: pale, lying on the air beside him.
  const ghosts = Object.fromEntries(visions.map((v) => {
    const figure = createFigure(v.who);
    figure.root.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = false;
      const pale = (m) => Object.assign(m.clone(), { transparent: true, opacity: 0.55, depthWrite: false });
      o.material = Array.isArray(o.material) ? o.material.map(pale) : pale(o.material);
    });
    const holder = new THREE.Group();
    figure.root.rotation.z = Math.PI / 2;
    figure.root.position.x = 0.65;
    holder.add(figure.root, halo(dot, 0x8aa0ff, 3, 0.35));
    holder.visible = false;
    live(holder);
    return [v.id, { holder, figure }];
  }));

  const ready = loadKit(add, [
    ['treeDark', -2.5, 0, -5, 3], ['rockA', -0.5, 0, -4, 1], ['bushLarge', 4.2, 0, -5.6, 0.7], ['logStack', 9, 0, -4.6, 0.7], ['rockC', 15, 0, -3.6, 1.1], ['treeDark', 30.5, 0, -5, 3.2],
    ...Array.from({ length: 34 }, (_, i) => [pick(['treeDark', 'rockC', 'rockE', 'treeDark']), i * 2.2 - 24 + rand(), 0, -16 - rand() * 9, 0.9 + rand() * 1.6]),
  ], { grass: 0x5a6a48, dirt: 0x6a5d52, stone: 0x8a828c, stoneDark: 0x5c5664, leafsDark: 0x3a5044 });

  function update(s, time, dt, speaker = null) {
    const { wells: w } = s;
    for (const fall of pouring) fall.update(time * 3); // falling water hurries
    const dim = w.vision ? 0.45 : 1;
    mood(scene, { fill: [0xd8d0f0, 1.05 * dim], sun: [0xffd8b8, 1.1 * dim], rim: [0x9ac0ff, 1] });
    const climbing = s.order[0] === 'ravana';
    const climber = climbing ? s.body : s.slots[0];

    for (const p of lying) {
      p.figure.update(dt, time, { heading: 0, speaking: speaker === p.who });
      const health = w.sick[p.id];
      p.fill.scale.x = Math.max(0.001, health);
      p.fill.material.color.set(health > 0.6 ? 0x7fd06a : health > 0.35 ? 0xf0c040 : 0xff4a3a);
      p.back.scale.setScalar(health < 0.35 ? 1 + Math.sin(time * 9) * 0.08 : 1);
    }
    const peshali = climbing ? s.slots[0] : s.body;
    cups.forEach((cup, i) => {
      cup.visible = i < w.cups;
      cup.position.set(peshali.x - 0.14 + i * 0.28, 1.62 + Math.sin(time * 3 + i) * 0.03, 0.05);
    });
    fire.scale.set(1, 1 + Math.sin(time * 11) * 0.18, 1);
    steam.forEach((puff, i) => {
      const k = (time * 0.4 + i / 3) % 1;
      puff.position.set(pot.x + Math.sin(time + i * 2) * 0.12, 0.85 + k * 0.9, -0.3);
      puff.material.opacity = 0.4 * (1 - k);
    });

    // While a vision holds him, he cannot tell the sound rock from the broken.
    for (const c of cracked) c.visible = !w.vision;
    for (const f of falling) {
      const y = stoneAt(f, w.t);
      f.rock.visible = typeof y === 'number';
      if (f.rock.visible) { f.rock.position.set(f.x, y, 0.05); f.rock.rotation.z = -w.t * 6; }
      f.path.visible = y !== null;
      f.path.material.opacity = y === 'warn' ? 0.06 + Math.abs(Math.sin(time * 12)) * 0.12 : 0.05;
      f.grit.forEach((bit, i) => {
        bit.visible = y === 'warn';
        bit.position.set(f.x + Math.sin(i * 7 + time * 3) * 0.26, f.y1 - ((time * 2.4 + i * 0.37) % 1.4), 0.1);
      });
    }
    for (const g of gushes) {
      const state = gushAt(g, w.t);
      const open = state === 1 ? 1 : state === 'warn' ? 0.2 + Math.abs(Math.sin(time * 14)) * 0.2 : 0;
      g.band.visible = open > 0;
      g.band.material.opacity = 0.42 * open;
      g.band.scale.y = state === 1 ? 1 + Math.sin(time * 20) * 0.12 : 0.25;
      g.spray.forEach((puff, i) => {
        puff.visible = state === 1;
        puff.position.y = (g.y0 + g.y1) / 2 + Math.sin(time * 15 + i * 2) * 0.12;
      });
    }
    for (const [id, ghost] of Object.entries(ghosts)) {
      ghost.holder.visible = climbing && w.vision === id;
      if (!ghost.holder.visible) continue;
      const side = climber.x > middle ? -1.9 : 1.9;
      ghost.holder.position.set(climber.x + side, climber.y + 1.5 + Math.sin(time * 1.4) * 0.15, 0.1);
      ghost.figure.update(dt, time, { heading: 0, hurt: 0.5 });
    }
    bloom.visible = !s.won;
    bloom.rotation.y = Math.sin(time * 0.8) * 0.3;
  }

  const settled = ready.then(() => settle(scene, placed));
  return { update, ready: settled };
}
