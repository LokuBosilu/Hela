// The high pass: the road up the mountain, the gorge, the clan's gate, and the ground where Giriba
// stands. The sun goes down during the duel, and the dead rise at night.
import * as THREE from 'three';
import { solids } from './sim.js';
import { loadKit, rand, pick, softDot } from './scenery.js';
import { halo } from './effects.js';
import { part, lit, egg, ball, block, limb, stroke } from './toon.js';
import { earth, bricks, planks, carved, hills, ringHills, ground, sky, grow, made, mood, settle, fightGround } from './world3d.js';

const WOOD = 0x4a3324;

// The mountain's colours.
const SOIL = 0x8b7f6c, SPECKS = [0x7a705f, 0x9b8d76, 0x6d6455, 0x8f8a62];
const CLIFF = { body: 0x6d645b, stones: [0x5f584f, 0x7d7369, 0x665e55], cap: 0x9a8e74 };
const ROCK = { mortar: 0x5d5853, stones: [0x8a837c, 0x77716b, 0x969089, 0x6a645f] };

export function createPassScenery(scene, level) {
  const day = sky({ stops: [[0, '#5d86ad'], [0.6, '#b9cbd0'], [1, '#e8d9b8']], clouds: 'rgba(255,250,240,0.85)' });
  const dusk = sky({ stops: [[0, '#0b1024'], [0.6, '#1d2c46'], [1, '#41606a']], stars: 220 });
  scene.background = day;
  scene.fog = new THREE.Fog(0xaebcc0, 100, 200);
  const placed = []; // what this level stands in the scene
  const add = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); placed.push(object); return object; };
  const plain = (colour, extra = {}) => new THREE.MeshBasicMaterial({ color: colour, ...extra });
  const post = (w, h, d, colour) => made((g) => part(g, block(w, h, d, Math.min(w, h, d) * 0.4), colour, 0, 0, 0, 0.022));
  const line = (colour, a, b) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]), new THREE.LineBasicMaterial({ color: colour }));
    scene.add(l);
    return l;
  };

  // ---- the mountains and the ground ------------------------------------------------
  add(hills(-60, 140, -36, -0.4, 2.4, 0x6b7d72, 5), 0, 0, 0);
  add(hills(-70, 150, -50, 0, 3.6, 0x93a6b0, 6), 0, 0, 0);
  add(ground(220, 40, SOIL, SPECKS, 900), 40, -0.02, -25);
  let endWall; // at the road's end, where a hero's camera would sit against it
  const paving = []; // the road, put away for the fight, or its edge would cross the open ground
  for (const b of level.static) {
    const size = [b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0];
    const mesh = add(b.kind === 'floor' ? earth(...size, CLIFF) : bricks(...size, ROCK), (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
    if (b.id === 'endEast') endWall = mesh;
    if (b.kind === 'floor' && Math.abs((b.x0 + b.x1) / 2 - level.boss.at) - (b.x1 - b.x0) / 2 < 20) paving.push(mesh);
  }
  // Below the road, where the side view would otherwise show sky.
  const under = add(new THREE.Mesh(new THREE.PlaneGeometry(260, 14), plain(0x2a2f36)), 48, -9.9, 1.02);

  // ---- the gorge and its raised bridge ---------------------------------------------
  const [bridge] = level.bridges;
  const wide = bridge.x1 - bridge.x0;
  add(new THREE.Mesh(new THREE.PlaneGeometry(wide, 8), plain(0x222a33)), (bridge.x0 + bridge.x1) / 2, -4.02, -4.9);
  const hinge = add(new THREE.Group(), bridge.x1, bridge.y1, 0);
  const deck = planks(wide, bridge.y1 - bridge.y0, bridge.z1 - bridge.z0);
  deck.position.set(-wide / 2, -(bridge.y1 - bridge.y0) / 2, 0);
  hinge.add(deck);
  hinge.rotation.z = -Math.PI / 2;
  const ropes = level.targets.map((t) => ({
    ...t,
    parts: [line(0xffd34d, [t.x, t.y, 0], t.tie), add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 24), plain(0xffd34d, { fog: false })), t.x, t.y, 0.05)],
  }));

  // ---- rock slides, the crag's stone, the gate and its lever -----------------------
  const slides = level.walls.map((w) => {
    const heap = add(new THREE.Group(), (w.x0 + w.x1) / 2, 0, 0);
    for (let row = 0; row < 3; row++) {
      for (let z = -3.8 + row * 0.5; z <= 0.4 - row * 0.3; z += 0.95) {
        const rock = grow(pick(['rockA', 'rockC', 'rockE'])).model.clone();
        rock.position.set((rand() - 0.5) * 0.3, 0.1 + row * 0.7, z);
        rock.rotation.y = rand() * Math.PI * 2;
        rock.scale.setScalar(0.95 - row * 0.08);
        heap.add(rock);
      }
    }
    return { ...w, heap };
  });
  const blocks = level.blocks.map((b) => {
    const mesh = add(carved(b.width, b.height, b.size, { stone: 0x9b938a, line: 0x5d5853 }), b.start + b.width / 2, b.height / 2, 0);
    const trim = post(b.width + 0.04, 0.14, b.size + 0.04, 0xc9bfa6);
    trim.position.y = b.height / 2 - 0.07;
    mesh.add(trim);
    add(new THREE.Mesh(new THREE.BoxGeometry(b.end + b.width - b.start, 0.03, 0.06), plain(0x3a2c20)), (b.start + b.end + b.width) / 2, 0.02, b.size / 2 + 0.05);
    return { ...b, mesh };
  });
  const doors = level.doors.map((d) => {
    for (const x of [d.x0 - 0.5, d.x1 + 0.5]) add(bricks(0.5, d.height + 0.8, 0.5, ROCK), x, (d.height + 0.8) / 2, d.z0 - 0.3);
    add(post(d.x1 - d.x0 + 1.8, 0.4, 0.5, WOOD), (d.x0 + d.x1) / 2, d.height + 0.9, d.z0 - 0.3);
    return { ...d, mesh: add(planks(d.x1 - d.x0, d.height, d.z1 - d.z0), (d.x0 + d.x1) / 2, d.height / 2, (d.z0 + d.z1) / 2) };
  });
  const levers = level.levers.map((l) => {
    const arm = add(made((g) => {
      part(g, stroke([[0, 0, 0], [0, 0.9, 0]], [0.065, 0.055]), WOOD, 0, 0, 0, 0.02);
      part(g, ball(0.16), 0xe0a93a, 0, 0.92, 0, 0.022);
    }), l.x, 0, -0.8);
    add(post(0.6, 0.2, 0.4, 0x8a837c), l.x, 0.1, -0.8);
    return { ...l, arm };
  });

  const close = []; // road props near the boss, where a hero's camera goes
  const addProp = (object, x = 0, y = 0, z = 0) => {
    if (Math.hypot(x - level.boss.at, z + 1.6) < 11) close.push(object);
    return add(object, x, y, z);
  };

  // ---- goats, the lamp, and the clan's cairns ---------------------------------------
  for (const [x, z, turn] of [[15, -2.6, 1], [18.8, -3.2, -1], [20.2, -2, 1]]) {
    add(made((g) => {
      const wool = 0xe4dccb, shade = 0xc9bfa6, dark = 0x4a3a2c;
      part(g, egg(0.34, 0.21, 0.19), wool, 0, 0.47, 0, 0.02);
      part(g, stroke([[0.22, 0.52, 0], [0.36, 0.68, 0]], [0.09, 0.07]), wool, 0, 0, 0, 0.018);
      part(g, egg(0.14, 0.11, 0.1), wool, 0.42, 0.73, 0, 0.018);
      part(g, egg(0.07, 0.06, 0.07), shade, 0.54, 0.69, 0, 0.012);
      part(g, stroke([[0.38, 0.8, 0.05], [0.32, 0.94, 0.07], [0.22, 0.97, 0.08]], [0.028, 0.018, 0.006]), dark, 0, 0, 0, 0.008);
      part(g, egg(0.025, 0.03, 0.02), 0x201712, 0.47, 0.76, 0.09, 0);
      part(g, egg(0.09, 0.03, 0.04), shade, 0.34, 0.78, 0.12, 0.01);
      part(g, egg(0.06, 0.09, 0.04), shade, -0.34, 0.56, 0, 0.012);
      for (const px of [-0.2, 0.18]) for (const pz of [-0.09, 0.09]) {
        part(g, limb(0.045, 0.032, 0.28), shade, px, 0.36, pz, 0.014);
        part(g, egg(0.045, 0.04, 0.05), dark, px, 0.05, pz, 0.01);
      }
    }), x, 0, z).scale.x = turn;
  }
  const keeper = level.meetings.find((m) => m.who === 'keeper');
  add(post(0.1, 1.5, 0.1, WOOD), keeper.stand + 0.7, 0.75, -0.9);
  const lamp = add(new THREE.Mesh(ball(0.17), plain(0xffb640, { fog: false })), keeper.stand + 0.7, 1.62, -0.9);
  const dot = softDot();
  lamp.add(halo(dot, 0xffb640, 1.4));
  for (const x of [28, 45, 70, 77, 91]) {
    addProp(made((g) => {
      for (let i = 0; i < 4; i++) part(g, egg(0.46 - i * 0.08, 0.28 - i * 0.025, 0.4 - i * 0.06), i % 2 ? 0x9d968c : 0x8a837a, (rand() - 0.5) * 0.1, 0.24 + i * 0.46, 0, 0.026);
      part(g, stroke([[0, 1.75, 0], [0, 2.85, 0]], [0.03, 0.025]), WOOD, 0, 0, 0, 0.012);
      part(g, block(0.52, 0.28, 0.04, 0.015), 0xb8392f, 0.27, 2.65, 0, 0.015);
    }), x, 0, -5.6);
  }

  // ---- round the ground where he stands --------------------------------------------
  // Over a hero's shoulder the camera looks along the road, so there are peaks on every side but
  // the one the wide camera looks from.
  const arena = add(ground(60, 46, SOIL, SPECKS, 500), level.boss.at, -0.01, 17);
  const around = add(new THREE.Group(), level.boss.at, 0, -1.6);
  const addAround = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); around.add(object); return object; };
  const open = (40 * Math.PI) / 180;
  addAround(ringHills(19, 2.6, 0x6b7a78, open));
  addAround(ringHills(27, 4.6, 0x8fa0aa, open));
  const round = (degrees, radius) => [Math.sin((degrees * Math.PI) / 180) * radius, Math.cos((degrees * Math.PI) / 180) * radius];
  // Set where Ravana sees it, past Giriba.
  const [sunX, sunZ] = round(123, 16);
  const sun = addAround(new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), plain(0xffd27a, { fog: false })), sunX, 7, sunZ);
  sun.lookAt(level.boss.at, 7, -1.6);
  const shine = halo(dot, 0xffd27a, 6, 0.55);
  shine.position.z = 1.5; // clear of the disc, or the two cut through each other
  sun.add(shine);
  const stones = loadKit(addAround, Array.from({ length: 24 }, (_, i) => {
    const [x, z] = round(48 + i * 11.5 + rand() * 5, 13 + rand() * 3);
    return [pick(['rockA', 'rockC', 'rockE', 'rockC']), x, 0, z, 1 + rand() * 2.2];
  }), { grass: 0x7a7d62, dirt: 0x847a6c, stone: 0x928b83, stoneDark: 0x6a645f });

  const ready = loadKit(addProp, [
    ['treeDark', 2, 0, -5, 2.6], ['rockA', 6, 0, -4.6, 1], ['rockE', 9.5, 0, -4.8, 1.1], ['treeDark', 15, 0, -6, 3],
    ['rockC', 21, 0, -4.6, 1.2], ['rockA', 32, 0, -4.6, 0.9], ['treeDark', 36, 0, -6, 2.8], ['rockE', 46, 0, -5, 1],
    ['logStack', 52, 0, -4.6, 0.7], ['treeDark', 60, 0, -6, 3.2], ['rockC', 65, 0, -4.6, 1.5], ['rockA', 75, 0, -4.8, 1],
    ...Array.from({ length: 64 }, (_, i) => [pick(['rockA', 'rockC', 'rockE', 'rockE', 'treeDark']), i * 2 - 14 + rand(), 0, -18 - rand() * 10, 0.7 + rand() * 1.4]),
  ], { grass: 0x7a7d62, dirt: 0x847a6c, stone: 0x928b83, stoneDark: 0x6a645f, leafsDark: 0x33483a });

  function update(s, time, dt) {
    const now = solids(s);
    for (const w of slides) w.heap.visible = now.some((b) => b.id === w.id);
    for (const d of doors) {
      const b = now.find((o) => o.id === d.id);
      d.mesh.visible = Boolean(b);
      if (b) { d.mesh.scale.y = b.y1 / d.height; d.mesh.position.y = b.y1 / 2; }
    }
    for (const b of blocks) b.mesh.position.x = s.blockX[b.id] + b.width / 2;
    for (const l of levers) l.arm.rotation.z = s.on[l.sets] ? -0.7 : 0.7;
    const lowered = s.on[bridge.id];
    hinge.rotation.z += ((lowered ? 0 : -Math.PI / 2) - hinge.rotation.z) * (1 - Math.exp(-dt * 6));
    for (const t of ropes) {
      for (const part of t.parts) part.visible = !s.on[t.sets];
      t.parts[1].scale.setScalar(1 + Math.sin(time * 5) * 0.12);
    }
    lamp.scale.setScalar(1 + Math.sin(time * 9) * 0.08);

    const boss = s.phase === 'boss', night = Boolean(s.on.duelDone);
    arena.visible = around.visible = boss;
    for (const slab of paving) slab.visible = !boss;
    under.visible = endWall.visible = !boss;
    for (const prop of close) prop.visible = !boss;
    scene.background = night ? dusk : day;
    mood(scene, night ? { fill: [0x9fb4e0, 0.75], sun: [0x9db8ff, 0.55], rim: [0x79ffd8, 1.5] } : null);
    scene.fog.color.set(night ? 0x2c3d4a : 0xaebcc0);
    // `sunk` is how much of the duel has passed, set by the game.
    const low = s.sunk ?? 0;
    sun.visible = !night;
    sun.position.y += (7 - 5.6 * low - sun.position.y) * (1 - Math.exp(-dt * 2));
    sun.material.color.set(0xffd27a).lerp(new THREE.Color(0xe2492c), low);
    shine.material.color.copy(sun.material.color);
  }

  const settled = Promise.all([ready, stones]).then(() => {
    for (const b of level.static.filter((o) => o.kind === 'floor')) {
    for (let x = b.x0 + 0.4; x < b.x1 - 0.3; x += 0.8 + rand() * 1.4) {
      const tuft = rand() < 0.65, { model, bounds } = grow(tuft ? 'grass' : 'rockA', tuft ? 0xcabb88 : null);
      const plant = model.clone(), tall = tuft ? 0.12 + rand() * 0.14 : 0.09 + rand() * 0.1;
      plant.scale.setScalar(tall / (bounds.max.y - bounds.min.y));
      plant.rotation.y = tuft ? 0 : rand() * 6;
      add(plant, x, -bounds.min.y * plant.scale.y, b.z1 - 0.12);
    }
  }
  // What lies about the fight ground, and dry grass between.
  addAround(fightGround('pass'));
  for (let i = 0; i < 40; i++) {
    const [x, z] = round(i * 9 + rand() * 6, 5.5 + rand() * 6);
    const { model, bounds } = grow('grass', 0xcabb88);
    const tuft = model.clone();
    tuft.scale.setScalar((0.14 + rand() * 0.2) / (bounds.max.y - bounds.min.y));
    addAround(tuft, x, 0, z);
  }
  const moving = new Set([...paving, endWall, under, arena, around, hinge, lamp, ...close, ...ropes.flatMap((t) => t.parts),
      ...slides.map((w) => w.heap), ...blocks.map((b) => b.mesh), ...doors.map((d) => d.mesh), ...levers.map((l) => l.arm)]);
    settle(scene, placed.filter((o) => !moving.has(o)));
    settle(around, around.children.filter((o) => o !== sun), 100);
  });

  return { update, ready: settled };
}
