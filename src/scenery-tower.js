// The priests' watchtower at night: the floors and ladders, the shadows to hide in, the guards and
// crows that watch, and the great black bird over the roof.
import * as THREE from 'three';
import { loadKit, rand, pick, softDot } from './scenery.js';
import { halo } from './effects.js';
import { part, joint, bake, egg, ball, block, limb, stroke, plate } from './toon.js';
import { earth, bricks, planks, hills, ground, sky, made, mood, settle } from './world3d.js';
import { createFigure } from './figures3d.js';
import { createRider } from './riders3d.js';
import { gaze, onFloor, hidden } from './stealth.js';
import { birdAt, crowsAt, sighted, FLIGHT } from './shot.js';

const WOOD = 0x4a3324, IRON = 0x4a4a55;
const WALL = { mortar: 0x2b2735, stones: [0x474252, 0x3f3b4a, 0x504a5c, 0x393543], moss: 0x3a4a3e };
const STONE = { mortar: 0x3a3542, stones: [0x6b6576, 0x5f596a, 0x767084, 0x55505f], moss: 0x4a5c48 };

export function createTowerScenery(scene, level) {
  scene.background = sky({ stops: [[0, '#070a1c'], [0.6, '#17203c'], [1, '#2f4258']], stars: 260 });
  scene.fog = new THREE.Fog(0x1c2740, 100, 200);
  const placed = []; // what never moves, to be merged
  const add = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); placed.push(object); return object; };
  const live = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); return object; };
  const plain = (colour, extra = {}) => new THREE.MeshBasicMaterial({ color: colour, fog: false, ...extra });
  const veil = (colour, opacity) => plain(colour, { transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const beam = (w, h, d, colour = WOOD) => made((g) => part(g, block(w, h, d, Math.min(w, h, d) * 0.3), colour, 0, 0, 0, 0.02));
  const dot = softDot();
  const { floors, hides, crows, bells } = level.watch;
  const roof = floors.at(-1);

  // ---- the night, the yard and the tower -------------------------------------------
  add(hills(-50, 80, -34, -0.4, 3, 0x1f2c3c, 5));
  add(hills(-50, 80, -46, 0, 6, 0x2b3b52, 8));
  add(ground(150, 40, 0x3d4252, [0x333847, 0x4a5063, 0x2e3340], 500), 12, -0.02, -25);
  add(new THREE.Mesh(new THREE.PlaneGeometry(120, 12), plain(0x14161f)), 12, -9, 1.02);
  for (const b of level.static) {
    const size = [b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0];
    if (b.id.startsWith('end')) continue; // the walls of the world, which are not seen
    const mesh = b.kind === 'floor' ? earth(...size, { body: 0x3a3a48, stones: [0x45455a, 0x33333f, 0x4d4d62], cap: 0x4a5a52 })
      : b.id.startsWith('floor') ? planks(...size, { woods: [0x6b4a34, 0x5c3f2c, 0x77553c], iron: IRON }) : bricks(...size, STONE);
    add(mesh, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
  }
  // The back wall of every storey, and battlements along the roof.
  for (let i = 0; i < floors.length - 1; i++) add(bricks(16, floors[i + 1] - floors[i] - 0.3, 0.3, WALL), 14, (floors[i] + floors[i + 1] - 0.3) / 2, -2.35);
  for (let x = 6.6; x < 22; x += 1.6) add(bricks(0.8, 0.7, 0.4, STONE), x, roof + 0.35, -2.2);

  for (const l of level.ladders) {
    add(made((g) => {
      const tall = l.y1 - l.y0 + 0.9;
      for (const x of [-0.28, 0.28]) part(g, stroke([[x, 0, 0], [x, tall, 0]], [0.05, 0.05]), 0x8a6a44, 0, 0, 0, 0.014);
      for (let y = 0.25; y < tall; y += 0.36) part(g, stroke([[-0.28, y, 0], [0.28, y, 0]], [0.032, 0.032]), 0xa8855a, 0, 0, 0, 0.01);
    }), l.x, l.y0, -0.55);
  }

  // A doorway full of dark, with a torn hanging over it.
  for (const h of hides) {
    const y = floors[h.floor];
    add(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.75), plain(0x07070d)), h.x, y + 0.87, -2.18);
    live(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.55), veil(0x04040a, 0.5)), h.x, y + 0.78, 0.42);
    add(beam(1.6, 0.14, 0.3), h.x, y + 1.82, -2.05);
    add(made((g) => {
      for (let i = 0; i < 5; i++) {
        const long = 0.3 + (i % 2) * 0.22;
        part(g, block(0.24, long, 0.05, 0.015), i % 2 ? 0x4a2f52 : 0x5a3a62, -0.52 + i * 0.26, -long / 2, 0, 0.012);
      }
    }), h.x, y + 1.74, 0.45);
  }

  const fires = [];
  for (const [x, y] of [[5, 1.7], [8.6, floors[1] + 1.6], [19, floors[2] + 1.6], [9, floors[3] + 1.6], [7, roof + 1]]) {
    add(beam(0.14, 0.7, 0.14), x, y - 0.35, -1.9);
    const flame = live(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 8), plain(0xffb84a)), x, y + 0.18, -1.9);
    flame.add(halo(dot, 0xff8a2a, 2.2, 0.55));
    fires.push(flame);
  }

  // ---- bells ------------------------------------------------------------------------
  const hung = bells.map((b) => {
    const y = floors[b.floor] + 2.3;
    add(beam(0.12, 0.12, 1.3), b.x, y + 0.12, -1.4);
    const swing = live(made((g) => {
      part(g, stroke([[0, 0, 0], [0, -0.18, 0]], [0.02, 0.02]), IRON, 0, 0, 0, 0.008);
      part(g, egg(0.2, 0.24, 0.2), 0xd2a24a, 0, -0.4, 0, 0.022);
      part(g, block(0.46, 0.08, 0.46, 0.04), 0xb9892f, 0, -0.6, 0, 0.018);
      part(g, ball(0.06), IRON, 0, -0.69, 0, 0.012);
    }), b.x, y, -0.8);
    return { ...b, swing, at: -9 };
  });

  // ---- crows ------------------------------------------------------------------------
  function bird(eyes) {
    const root = new THREE.Group();
    const body = joint(root), black = 0x15131c, sheen = 0x2a2740;
    part(body, egg(0.24, 0.17, 0.15), black, 0, 0, 0, 0.016);
    part(body, egg(0.12, 0.12, 0.11), black, 0.22, 0.14, 0, 0.014);
    part(body, stroke([[0.3, 0.14, 0], [0.46, 0.09, 0]], [0.045, 0.004]), 0x8a7a50, 0, 0, 0, 0.008);
    part(body, stroke([[-0.18, 0, 0], [-0.44, 0.04, 0]], [0.09, 0.02]), sheen, 0, 0, 0, 0.012);
    for (const z of [-0.06, 0.06]) part(body, limb(0.014, 0.014, 0.14), 0x8a7a50, 0.02, -0.13, z, 0.006);
    const wings = [-1, 1].map((side) => {
      const wing = joint(body, 0, 0.05, side * 0.13);
      part(wing, plate((p) => { p.moveTo(0.14, 0); p.quadraticCurveTo(-0.05, 0.14, -0.4, 0.06); p.lineTo(-0.1, -0.08); p.lineTo(0.14, 0); }, 0.03), sheen, 0, 0, 0, 0.012);
      return { wing, side };
    });
    const glow = plain(eyes);
    const lamps = [-1, 1].map((side) => {
      const eye = new THREE.Mesh(ball(0.028), glow);
      eye.position.set(0.28, 0.17, side * 0.085);
      body.add(eye);
      return eye;
    });
    bake(root);
    return { root, wings, lamps, glow };
  }

  const watchers = crows.map((c) => {
    const x = (c.x0 + c.x1) / 2, y = floors[c.floor], high = 2.35;
    add(beam(0.1, 0.1, 1.5), x, y + high - 0.22, -1.6);
    const crow = bird(0xffffff);
    live(crow.root, x, y + high, -0.9);
    // What it sees: a shaft of its sight down to the boards.
    const half = (c.x1 - c.x0) / 2, shape = new THREE.Shape([new THREE.Vector2(-0.08, high), new THREE.Vector2(0.08, high), new THREE.Vector2(half, 0), new THREE.Vector2(-half, 0)]);
    const shaft = live(new THREE.Mesh(new THREE.ShapeGeometry(shape), veil(0xc86bff, 0.3)), x, y + 0.02, 0.2);
    const strip = live(new THREE.Mesh(new THREE.BoxGeometry(c.x1 - c.x0, 0.05, 0.1), veil(0xe0a0ff, 0.9)), x, y + 0.02, 0.9);
    return { ...c, crow, shaft, strip };
  });

  // ---- guards -----------------------------------------------------------------------
  const guards = level.watch.guards.map((g) => {
    const figure = createFigure('soldier');
    live(figure.root);
    const far = g.range;
    const shape = new THREE.Shape([new THREE.Vector2(0.1, 1.05), new THREE.Vector2(far, 1.7), new THREE.Vector2(far, 0), new THREE.Vector2(0.1, 0.9)]);
    const cone = live(new THREE.Mesh(new THREE.ShapeGeometry(shape), veil(0xffd060, 0.2)), 0, floors[g.floor], 0.25);
    const mark = live(new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), plain(0xffd060)));
    return { id: g.id, floor: g.floor, figure, cone, mark, last: g.from };
  });

  // ---- those who wait at the foot, and Darani on the roof ---------------------------
  const company = level.company.map(({ who, x }) => {
    const figure = who === 'kambili' ? createRider(who) : createFigure(who);
    live(figure.root, x, 0, who === 'kambili' ? -1.2 : -0.5 - (x % 1) * 0.3);
    return { who, figure };
  });
  const darani = createFigure('darani');
  live(darani.root, level.shot.at, roof, 0);

  // ---- the roof: the perches, the moon, the great bird and the arrow ----------------
  add(new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), plain(0xc9d3ee)), 16.6, roof + 3.1, -6);
  live(halo(dot, 0xbfd0ff, 3.8, 0.4), 16.6, roof + 3.1, -5.8);
  for (const [x, y] of level.shot.perches) {
    add(beam(0.1, y - roof - 0.2, 0.1, 0x231f2c), x, (y + roof - 0.2) / 2, -0.5);
    add(beam(0.8, 0.09, 0.16, 0x231f2c), x, y - 0.24, -0.4);
  }
  const great = bird(0xff4434);
  great.root.scale.setScalar(1.7);
  live(great.root);
  for (const eye of great.lamps) eye.add(halo(dot, 0xff4434, 0.3, 0.9));
  // The lesser crows that get in the way.
  const lesser = level.shot.crows.map(() => {
    const crow = bird(0xe0a0ff);
    crow.root.scale.setScalar(0.85);
    live(crow.root);
    return crow;
  });
  const shaftOf = (length) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(length, 0.05, 0.05), plain(0xc9a070)));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 6).rotateZ(-Math.PI / 2), plain(0xe8eef8));
    tip.position.x = length / 2 + 0.09;
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.02), plain(0xd8382c));
    vane.position.x = -length / 2 + 0.08;
    g.add(tip, vane);
    return g;
  };
  const arrow = live(shaftOf(0.7));
  const sight = live(new THREE.Group());
  sight.add(new THREE.Mesh(new THREE.RingGeometry(0.2, 0.25, 32), veil(0xfff1c0, 0.95)), new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), veil(0xfff1c0, 0.95)));
  // A dark rim, so it can still be seen against the moon.
  sight.add(new THREE.Mesh(new THREE.RingGeometry(0.25, 0.29, 32), veil(0x1a1426, 0.9)), new THREE.Mesh(new THREE.RingGeometry(0.17, 0.2, 32), veil(0x1a1426, 0.9)));
  sight.renderOrder = 5;

  // A few things about the yard.
  const ready = loadKit(add, [
    ['treeDark', -2, 0, -5, 2.8], ['rockA', 1, 0, -4.4, 0.9], ['logStack', 24.5, 0, -2.4, 0.6], ['treeDark', 25, 0, -5.5, 3.2],
    ...Array.from({ length: 34 }, (_, i) => [pick(['treeDark', 'rockC', 'rockE', 'treeDark']), i * 2.2 - 24 + rand(), 0, -16 - rand() * 9, 0.9 + rand() * 1.6]),
  ], { grass: 0x3a4a48, dirt: 0x3d4252, stone: 0x555a6c, stoneDark: 0x3c4050, leafsDark: 0x22343a });

  const faceAlong = (dir) => (dir >= 0 ? -0.45 : Math.PI + 0.45);

  function update(s, time, dt, speaker = null) {
    mood(scene, { fill: [0xaebfe8, 1], sun: [0xbdd0ff, 0.85], rim: [0xffb070, 1.1] });
    const { stealth, arrowShot: shot, body: c } = s;
    const here = onFloor(level, c);

    for (const g of guards) {
      const now = stealth.guards.find((o) => o.id === g.id), y = floors[g.floor];
      const moved = Math.abs(now.x - g.last);
      g.last = now.x;
      g.figure.root.position.set(now.x, y, -0.05);
      g.figure.update(dt, time, { moved: moved < 0.5 ? moved : 0, heading: faceAlong(now.dir) });
      const seeing = stealth.seer === g.id;
      g.cone.position.x = now.x;
      g.cone.scale.x = now.dir;
      g.cone.material.color.set(seeing ? 0xff3a2a : 0xffd060);
      g.cone.material.opacity = seeing ? 0.45 : 0.18;
      g.mark.visible = seeing || now.mode === 'go' || now.mode === 'look';
      g.mark.material.color.set(seeing ? 0xff3a2a : 0xffd060);
      g.mark.position.set(now.x, y + 1.75 + Math.sin(time * 6) * 0.05, 0);
    }

    for (const w of watchers) {
      const state = gaze(w, stealth.t), seeing = stealth.seer === w.id;
      const open = state === 1 ? 1 : state === 'warn' ? (Math.sin(time * 22) > 0 ? 0.35 : 0.08) : 0;
      w.shaft.visible = w.strip.visible = open > 0;
      w.shaft.material.opacity = 0.34 * open;
      w.shaft.material.color.set(seeing ? 0xff3a2a : 0xc86bff);
      w.strip.material.opacity = open;
      w.crow.glow.color.set(state === 1 ? (seeing ? 0xff3a2a : 0xe0a0ff) : state === 'warn' ? 0x9a70c0 : 0x2a2438);
      w.crow.root.rotation.y = state === 1 ? -Math.PI / 2 : Math.sin(time * 0.6 + w.x0) * 0.8;
    }

    for (const b of hung) {
      if (stealth.rung === b.id && stealth.rang !== b.heard) { b.heard = stealth.rang; b.at = time + 0.3; }
      const since = time - b.at;
      b.swing.rotation.z = since > 0 ? Math.sin(since * 9) * 0.5 * Math.exp(-since * 0.8) : 0;
    }

    for (const flame of fires) flame.scale.set(1, 1 + Math.sin(time * 11 + flame.position.x) * 0.18, 1);

    // Seen only from the yard, or the walls would hide them anyway.
    for (const m of company) {
      m.figure.root.visible = here < 2;
      if (here < 2) m.figure.update(dt, time, { heading: faceAlong(1), speaking: speaker === m.who });
    }

    const atTop = s.phase === 'shot' || s.won;
    darani.root.visible = atTop;
    const drawn = atTop && !shot.arrow && !shot.hit && !shot.rest;
    if (atTop) darani.update(dt, time, { heading: faceAlong(1), action: drawn ? 1 : shot.arrow ? 0.05 : 0, speaking: speaker === 'darani' });

    // The great bird: sitting, flitting, or falling once it is struck.
    const at = shot.hit ? shot.fell : birdAt(level, shot);
    const flying = shot.hit || s.phase !== 'shot' ? [] : crowsAt(level, shot);
    lesser.forEach((crow, i) => {
      const where = flying[i];
      crow.root.visible = Boolean(where);
      if (!where) return;
      crow.root.position.set(where.x, where.y, 0.1);
      for (const w of crow.wings) w.wing.rotation.x = w.side * Math.sin(time * 19 + i * 2) * 0.9;
    });
    const since = shot.hit ? stealth.t - (great.fellAt ??= stealth.t) : 0;
    if (!shot.hit) great.fellAt = undefined;
    const sunk = shot.hit ? (great.drop = Math.min(3, (great.drop ?? 0) + dt)) : (great.drop = 0);
    great.root.position.set(at.x + sunk * 0.4, at.y - sunk * sunk * 1.6, -0.1);
    great.root.rotation.z = shot.hit ? sunk * 5 : 0;
    great.root.rotation.y = !shot.hit && at.toward < 0 ? Math.PI : 0;
    great.root.visible = sunk < 2.2 && since >= 0;
    for (const w of great.wings) w.wing.rotation.x = w.side * (at.sitting && !shot.hit ? -0.15 : Math.sin(time * 16) * 0.9);
    for (const eye of great.lamps) eye.visible = !shot.hit;

    arrow.visible = Boolean(shot.arrow);
    if (shot.arrow) {
      const { from } = level.shot, { to } = shot.arrow, k = Math.min(1, shot.arrow.t / FLIGHT);
      arrow.position.set(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, 0);
      arrow.rotation.z = Math.atan2(to.y - from.y, to.x - from.x);
    }
    sight.visible = s.phase === 'shot' && !s.won;
    if (sight.visible) {
      const p = sighted(shot);
      sight.position.set(p.x, p.y, 0.6);
      sight.scale.setScalar(shot.rest || shot.arrow ? 0.6 : 1);
    }
  }

  const settled = ready.then(() => settle(scene, placed));
  return { update, ready: settled, fires, hidden: (s) => hidden(level, s.body) };
}
