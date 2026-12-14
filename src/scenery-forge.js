// The iron hills at night: Kambili's burning forge, the carts, the cavalry lines and their standards.
import * as THREE from 'three';
import { solids, leader } from './sim.js';
import { canvasTexture, blot, loadKit, rand } from './scenery.js';
import { createRider } from './riders3d.js';
import { part, lit, egg, block, ring, stroke } from './toon.js';
import { earth, bricks, planks, carved, hills, ringHills, ground, sky, made, mood, settle, grow, fightGround } from './world3d.js';

const WOOD = 0x3d2a20;
const pick = (list) => list[Math.floor(rand() * list.length)];

// The night's colours for stone, ash and ground.
const ASH = 0x6b5750, SPECKS = [0x5a4943, 0x7a645a, 0x4c3f3c, 0x8a6a52];
const ROCK = { mortar: 0x3d2e38, stones: [0x6a5460, 0x5c4854, 0x76606a, 0x54404a], moss: null };
const BANK = { body: 0x54404a, stones: [0x624a50, 0x47353f, 0x6e5862], cap: ASH };

function textures() {
  return {
    flame: canvasTexture(128, 160, (g, w, h) => {
      for (const [scale, colour] of [[1, '#c2381c'], [0.72, '#f0761f'], [0.44, '#ffc23c'], [0.2, '#fff1a8']]) {
        const x = w / 2, base = h - 4, rise = (h - 12) * scale, wide = 52 * scale;
        g.fillStyle = colour;
        g.beginPath();
        g.moveTo(x - wide * 0.4, base);
        g.bezierCurveTo(x - wide * 1.2, base - rise * 0.35, x - wide * 0.2, base - rise * 0.55, x - wide * 0.45, base - rise * 0.82);
        g.bezierCurveTo(x, base - rise * 0.66, x - wide * 0.1, base - rise * 0.9, x + wide * 0.1, base - rise);
        g.bezierCurveTo(x + wide * 0.3, base - rise * 0.66, x + wide * 0.9, base - rise * 0.6, x + wide * 0.55, base - rise * 0.78);
        g.bezierCurveTo(x + wide * 1.25, base - rise * 0.3, x + wide, base - rise * 0.1, x + wide * 0.4, base);
        g.fill();
      }
    }, false),
    glow: canvasTexture(128, 128, (g) => {
      const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      fade.addColorStop(0, 'rgba(255,155,65,.65)');
      fade.addColorStop(1, 'rgba(255,120,40,0)');
      g.fillStyle = fade;
      g.fillRect(0, 0, 128, 128);
    }, false),
    smoke: canvasTexture(256, 192, (g, w, h) => {
      for (let i = 0; i < 130; i++) {
        const x = 34 + rand() * (w - 68), y = 30 + rand() * (h - 60);
        blot(g, x, y, 20 + rand() * 16, 18 + rand() * 12, pick(['rgba(72,62,70,.8)', 'rgba(96,84,90,.75)', 'rgba(120,104,104,.65)']));
      }
    }, false),
  };
}

export function createForgeScenery(scene, level) {
  const tex = textures();
  scene.background = sky({ stops: [[0, '#161a33'], [0.5, '#3a2a45'], [0.78, '#8a3f34'], [1, '#d8702f']], stars: 160 });
  mood(scene, { fill: [0xc9b4d8, 0.85], sun: [0xffb482, 0.8], rim: [0x7f9cff, 1.6] });
  scene.fog = new THREE.Fog(0x6e3a36, 100, 200);
  const placed = []; // what this level stands in the scene
  const add = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); placed.push(object); return object; };
  const plain = (colour, extra = {}) => new THREE.MeshBasicMaterial({ color: colour, ...extra });
  const post = (w, h, d, colour) => made((g) => part(g, block(w, h, d, Math.min(w, h, d) * 0.4), colour, 0, 0, 0, 0.022));
  const card = (map, w, h, extra = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...extra }));

  // ---- fire ----------------------------------------------------------------------
  const flames = [];
  const fire = (x, y, z, size, parent = scene) => {
    const glow = card(tex.glow, size * 3.2, size * 3.2, { blending: THREE.AdditiveBlending, fog: false });
    const tongue = card(tex.flame, size, size * 1.25, { fog: false });
    tongue.geometry.translate(0, size * 0.6, 0);
    glow.position.set(x, y + size * 0.5, z - 0.05);
    tongue.position.set(x, y, z);
    parent.add(glow, tongue);
    flames.push({ tongue, glow, phase: rand() * 6 });
    return [glow, tongue];
  };

  // ---- the hills and the ground ----------------------------------------------------
  add(hills(-60, 130, -36, -0.4, 2.4, 0x3a2a44, 5), 0, 0, 0);
  add(hills(-70, 140, -50, 0, 3.6, 0x56405c, 8), 0, 0, 0);
  add(ground(200, 40, ASH, SPECKS, 900), 30, -0.02, -25);
  let endWall; // at the road's end, where a hero's camera would sit against it
  const paving = []; // the road, put away for the fight, or its edge would cross the open ground
  for (const b of level.static.filter((o) => o.kind !== 'screen')) {
    const size = [b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0];
    const mesh = add(b.kind === 'floor' ? earth(...size, BANK) : bricks(...size, ROCK), (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
    if (b.id === 'endEast') endWall = mesh;
    if (b.kind === 'floor' && Math.abs((b.x0 + b.x1) / 2 - level.boss.at) - (b.x1 - b.x0) / 2 < 20) paving.push(mesh);
  }
  // Below the yard, where the side view would otherwise show sky.
  const under = add(new THREE.Mesh(new THREE.PlaneGeometry(240, 14), plain(0x1c1218)), 45, -9.9, 1.02);
  // Open ground all round Viraja, for the boss camera, which looks down.
  const arena = add(ground(60, 46, ASH, SPECKS, 500), level.boss.at, -0.01, 17);

  // ---- the trench and its raised bridge --------------------------------------------
  const [bridge] = level.bridges;
  const wide = bridge.x1 - bridge.x0;
  add(new THREE.Mesh(new THREE.PlaneGeometry(wide, 8), plain(0x1c1218)), (bridge.x0 + bridge.x1) / 2, -4.02, -4.9);
  const hinge = add(new THREE.Group(), bridge.x1, bridge.y1, 0);
  const deck = planks(wide, bridge.y1 - bridge.y0, bridge.z1 - bridge.z0, { woods: [0x6b472d, 0x5e3d28, 0x523420] });
  deck.position.set(-wide / 2, -(bridge.y1 - bridge.y0) / 2, 0);
  hinge.add(deck);
  hinge.rotation.z = -Math.PI / 2;
  const rope = level.targets.find((t) => t.sets === bridge.id);
  const knot = add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 24), plain(0xffd34d, { fog: false })), rope.x, rope.y, 0.05);
  const holding = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(rope.x, rope.y, 0), new THREE.Vector3(...rope.tie)]), new THREE.LineBasicMaterial({ color: 0xffd34d }));
  scene.add(holding);

  // ---- the forge and its sheds -----------------------------------------------------
  const house = (x, z, w, h) => {
    add(bricks(w, h, 3, ROCK), x, h / 2, z);
    // Two sloping beams of tile meet at the ridge.
    add(made((g) => {
      const half = w / 2 + 0.4, rise = h * 0.55;
      for (const side of [-1, 1]) part(g, block(Math.hypot(half, rise), 0.3, 3.4, 0.12), 0x52262a, (side * half) / 2, rise / 2, 0, 0.03).rotation.z = -side * Math.atan2(rise, half);
      for (let i = 1; i < 4; i++) part(g, block(half * 2 * (1 - i / 4), rise / 4, 2.8, 0.03), 0x2a1a1a, 0, rise * ((i - 0.5) / 4), 0, 0);
    }), x, h, z);
    add(bricks(0.7, h * 0.9, 0.7, ROCK), x + w * 0.3, h * 1.25, z);
    for (const dx of [-w * 0.25, w * 0.18]) add(new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), plain(0xffa436, { fog: false })), x + dx, h * 0.42, z + 1.53);
    fire(x - w * 0.28, h * 1.05, z + 1.7, 1.4);
    fire(x + w * 0.3, h * 1.7, z + 0.4, 0.9);
    fire(x + w * 0.12, h * 1.02, z + 1.72, 0.8);
  };
  house(14, -11, 6, 2.6);
  house(34, -13, 4, 2);
  house(57, -12, 5, 2.4);
  house(76, -13, 4, 2);
  house(90, -11, 5, 2.6);
  for (const x of [23, 26]) fire(x, -3.4, -2, 1.2);
  for (const x of [4, 19, 36, 45, 63, 72, 80, 87]) fire(x, 0, -6 - rand() * 2, 0.7 + rand() * 0.6);

  // ---- the burning carts -----------------------------------------------------------
  const barricade = level.walls.find((w) => w.kind === 'barricade');
  const carts = add(new THREE.Group(), (barricade.x0 + barricade.x1) / 2, 0, 0);
  for (const [y, z] of [[0.55, -3.9], [0.55, -2], [0.55, -0.1], [1.5, -3], [1.5, -0.9]]) {
    const cart = planks(1.3, 0.8, 1.6, { woods: [0x6b472d, 0x5e3d28, 0x523420] });
    cart.position.set(0, y, z);
    cart.rotation.z = (rand() - 0.5) * 0.3;
    carts.add(cart);
  }
  for (const z of [-2.9, -1, 0.8]) {
    const wheel = made((g) => {
      part(g, ring(0.42, 0.09), 0x3a251a, 0, 0, 0, 0.022);
      for (let a = 0; a < Math.PI; a += Math.PI / 4) part(g, stroke([[-Math.cos(a) * 0.4, -Math.sin(a) * 0.4, 0], [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0]], [0.035, 0.035]), 0x6b472d, 0, 0, 0, 0.01);
      part(g, egg(0.09, 0.09, 0.07), 0x8c8894, 0, 0, 0.02, 0.012);
    });
    wheel.position.set(-0.55, 0.42, z);
    carts.add(wheel);
  }
  fire(0, 1.85, -0.6, 1, carts);
  fire(-0.2, 1.8, -3.2, 0.8, carts);

  // ---- smoke, standards, lines of riders and command spots ---------------------------
  const smokes = level.static.filter((o) => o.kind === 'screen').map((b) => add(card(tex.smoke, b.x1 - b.x0 + 0.5, b.y1 - b.y0 + 0.5), (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));

  const lines = level.walls.filter((w) => w.kind === 'line').map((wall) => {
    const riders = [-4.2, -2.8, -1.4, 0.15].map((z) => {
      const rider = createRider('trooper');
      add(rider.root, wall.x0 + 0.75, 0, z);
      return { ...rider, z };
    });
    const target = level.targets.find((t) => t.sets === wall.needs);
    const flag = add(new THREE.Group(), target.x, 0, -0.4);
    const pole = post(0.09, target.y + 1.5, 0.09, WOOD);
    pole.position.y = (target.y + 1.5) / 2;
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), lit(0xc4342a, THREE.DoubleSide));
    banner.position.set(-0.45, target.y + 1.15, 0);
    flag.add(pole, banner);
    const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 24), plain(0xffd34d, { fog: false })), target.x, target.y, 0.05);
    const cord = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(target.x, target.y, 0), new THREE.Vector3(...target.tie)]), new THREE.LineBasicMaterial({ color: 0xffd34d }));
    scene.add(cord);
    return { wall, target, riders, flag, banner, ring, cord, fall: 0 };
  });

  const blocks = level.blocks.map((b) => {
    const mesh = add(carved(b.width, b.height, b.size, { stone: 0x7a6470, line: 0x3d2e38 }), b.start + b.width / 2, b.height / 2, 0);
    const trim = post(b.width + 0.04, 0.14, b.size + 0.04, 0x9aa0ad);
    trim.position.y = b.height / 2 - 0.07;
    mesh.add(trim);
    add(new THREE.Mesh(new THREE.BoxGeometry(b.end + b.width - b.start, 0.03, 0.06), plain(0x24160f)), (b.start + b.end + b.width) / 2, 0.02, b.size / 2 + 0.05);
    return { ...b, mesh };
  });

  const close = []; // road props near Viraja, where a hero's camera goes
  const addProp = (object, x = 0, y = 0, z = 0) => {
    if (Math.hypot(x - level.boss.at, z + 1.6) < 11) close.push(object);
    return add(object, x, y, z);
  };
  const ready = loadKit(addProp, [
    ['rockC', 0.8, 0, -4.6, 1.6], ['logStack', 3.6, 0, -4.5, 0.7], ['campfire', 7, 0, -4.3, 0.35], ['log', 12, 0, -4.7, 0.4],
    ['rockA', 17, 0, -4.8, 1], ['treeDark', 25, 0, -5.8, 2.4], ['rockE', 28, 0, -5, 1.4], ['logStack', 42, 0, -4.6, 0.7],
    ['rockA', 48, 0, -4.8, 0.9], ['treeDark', 54, 0, -5.8, 2.6], ['rockC', 64.5, 0, -4.4, 1.8],
    ['treeDark', 73, 0, -7, 2.8], ['logStack', 76, 0, -5.5, 0.8], ['rockA', 90, 0, -4.8, 1.2], ['treeDark', 91, 0, -7, 3],
    ...Array.from({ length: 58 }, (_, i) => [pick(['rockA', 'rockC', 'rockE', 'treeDark']), i * 2 - 12 + rand(), 0, -17 - rand() * 9, 0.9 + rand() * 1.9]),
  ], { grass: 0x5a4a45, dirt: 0x5e4650, stone: 0x6d5a66, stoneDark: 0x4a3a46, leafsDark: 0x2c3a30 });

  // ---- round the arena -------------------------------------------------------------
  // The road is dressed to be seen from the front. Over a hero's shoulder the camera looks along it,
  // so the ground round Viraja gets hills, rocks and fires, open only toward the wide camera.
  const around = add(new THREE.Group(), level.boss.at, 0, -1.6);
  const addAround = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); around.add(object); return object; };
  const open = (40 * Math.PI) / 180;
  addAround(ringHills(19, 2.6, 0x4a3450, open));
  addAround(ringHills(27, 5, 0x35263f, open));
  const round = (degrees, radius) => [Math.sin((degrees * Math.PI) / 180) * radius, Math.cos((degrees * Math.PI) / 180) * radius];
  for (const degrees of [62, 98, 135, 222, 262, 298]) {
    const [x, z] = round(degrees, 12.5);
    const hearth = addAround(new THREE.Group(), x, 0, z);
    hearth.rotation.y = (degrees * Math.PI) / 180 + Math.PI; // the flames are flat, so face him
    fire(0, 0, 0, 0.9 + rand() * 0.6, hearth);
  }
  const stones = loadKit(addAround, Array.from({ length: 22 }, (_, i) => {
    const [x, z] = round(48 + i * 12.6 + rand() * 6, 13 + rand() * 3);
    return [pick(['rockA', 'rockC', 'rockE', 'treeDark']), x, 0, z, 1 + rand() * 1.8];
  }), { grass: 0x5a4a45, dirt: 0x5e4650, stone: 0x6d5a66, stoneDark: 0x4a3a46, leafsDark: 0x2c3a30 });

  // Embers rise from these.
  const fires = flames.map((f) => f.tongue);

  function update(s, time, dt) {
    for (const f of flames) {
      const flicker = 1 + Math.sin(time * 9 + f.phase) * 0.1 + Math.sin(time * 15 + f.phase * 2) * 0.06;
      f.tongue.scale.set(2 - flicker, flicker, 1);
      f.glow.scale.setScalar(0.9 + flicker * 0.1);
    }
    const standing = new Set(solids(s).map((b) => b.id));
    const down = standing.has(barricade.id) ? 0 : 1;
    carts.visible = !down;
    for (const smoke of smokes) {
      smoke.material.opacity = leader(s) === 'darani' ? 0.72 : 0.95;
      smoke.rotation.z = Math.sin(time * 0.8 + smoke.position.x) * 0.04;
    }
    for (const line of lines) {
      const gone = !standing.has(line.wall.id);
      const loose = Boolean(s.on[line.wall.needs]);
      line.fall = gone ? Math.min(1, line.fall + dt / 0.8) : 0;
      line.riders.forEach((rider, i) => {
        const fling = line.fall * line.fall;
        rider.root.visible = line.fall < 1;
        rider.root.position.set(line.wall.x0 + 0.75 + fling * (5 + i), Math.sin(line.fall * Math.PI) * (1 + i * 0.3), rider.z);
        rider.root.rotation.z = -fling * (1.6 + i * 0.3);
        rider.update(dt, time + i, { facing: -1, reeling: loose && !gone, airborne: gone });
      });
      line.flag.visible = line.fall < 1;
      line.banner.rotation.y = Math.sin(time * 3 + line.wall.x0) * 0.4;
      line.flag.rotation.z += ((loose ? -1.35 : 0) - line.flag.rotation.z) * (1 - Math.exp(-dt * 6));
      line.ring.visible = line.cord.visible = !loose && Boolean(s.on[line.target.needs]);
      line.ring.scale.setScalar(1 + Math.sin(time * 5) * 0.12);
    }
    for (const b of blocks) b.mesh.position.x = s.blockX[b.id] + b.width / 2;
    const lowered = s.on[bridge.id];
    hinge.rotation.z += ((lowered ? 0 : -Math.PI / 2) - hinge.rotation.z) * (1 - Math.exp(-dt * 6));
    knot.visible = holding.visible = !lowered;
    knot.scale.setScalar(1 + Math.sin(time * 5) * 0.12);
    arena.visible = around.visible = s.phase === 'boss';
    for (const slab of paving) slab.visible = s.phase !== 'boss';
    under.visible = endWall.visible = s.phase !== 'boss';
    for (const prop of close) prop.visible = s.phase !== 'boss';
  }

  for (const b of level.static.filter((o) => o.kind === 'floor')) {
    for (let x = b.x0 + 0.4; x < b.x1 - 0.3; x += 0.8 + rand() * 1.4) {
      const tuft = rand() < 0.65, { model, bounds } = grow(tuft ? 'grass' : 'rockA', tuft ? 0x8a6a5a : null);
      const plant = model.clone(), tall = tuft ? 0.12 + rand() * 0.14 : 0.09 + rand() * 0.1;
      plant.scale.setScalar(tall / (bounds.max.y - bounds.min.y));
      plant.rotation.y = tuft ? 0 : rand() * 6;
      add(plant, x, -bounds.min.y * plant.scale.y, b.z1 - 0.12);
    }
  }
  // What lies about the fight ground, and dry grass between.
  addAround(fightGround('forge'));
  for (let i = 0; i < 40; i++) {
    const [x, z] = round(i * 9 + rand() * 6, 5.5 + rand() * 6);
    const { model, bounds } = grow('grass', 0x8a6a5a);
    const tuft = model.clone();
    tuft.scale.setScalar((0.14 + rand() * 0.2) / (bounds.max.y - bounds.min.y));
    addAround(tuft, x, 0, z);
  }
  const moving = new Set([...paving, endWall, under, arena, around, hinge, knot, carts, ...smokes, ...close, ...blocks.map((b) => b.mesh),
    ...lines.flatMap((l) => [l.flag, l.ring, ...l.riders.map((r) => r.root)])]);
  const settled = Promise.all([ready, stones]).then(() => {
    for (const prop of close) moving.add(prop); // the kit's arrive late
    settle(scene, placed.filter((o) => !moving.has(o)));
    settle(around, [...around.children], 100);
  });

  return { fires, update, ready: settled };
}
