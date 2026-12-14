// The palace of Lankapura: the steps where the generals stand, and the throne hall with the black
// stone, the serpent and the moon-blade.
import * as THREE from 'three';
import { rand, softDot } from './scenery.js';
import { halo } from './effects.js';
import { part, block, egg, ball, ring, turned } from './toon.js';
import { bricks, ground, sky, made, mood, settle } from './world3d.js';
import { createFigure } from './figures3d.js';
import { aimMark, threatened, COVER, TRUE, AIR, TELL } from './throne.js';

const DARK = 0x3a2a30, GOLD = 0xeab445, RED = 0x8e2230;
const PALE = { mortar: 0x6d6478, stones: [0xb0a4b6, 0x9e93a8, 0xbdb2c2, 0x928699], moss: 0x66755e };

function kit(scene) {
  const placed = [];
  const add = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); placed.push(object); return object; };
  const live = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); return object; };
  const plain = (colour, extra = {}) => new THREE.MeshBasicMaterial({ color: colour, fog: false, ...extra });
  const veil = (colour, opacity) => plain(colour, { transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const dot = softDot();
  const fires = [];
  // A tall brazier.
  const brazier = (x, z) => {
    add(made((g) => {
      part(g, turned([[0.001, 0], [0.3, 0], [0.09, 0.14], [0.07, 1.1], [0.28, 1.35], [0.3, 1.45]], 0), 0x6a5a30, 0, 0, 0, 0.022);
    }), x, 0, z);
    const flame = live(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.6, 9), plain(0xffb84a)), x, 1.7, z);
    flame.add(halo(dot, 0xff8a2a, 3.2, 0.5));
    fires.push(flame);
  };
  // A pillar with a gold collar.
  const pillar = (x, z, tall = 6) => add(made((g) => {
    part(g, block(1.1, 0.4, 1.1, 0.1), 0x8a8098, 0, 0.2, 0, 0.025);
    part(g, turned([[0.001, 0.4], [0.42, 0.4], [0.34, tall - 0.5], [0.5, tall]], 0), 0xa79cb0, 0, 0, 0, 0.028);
    part(g, ring(0.4, 0.09), GOLD, 0, tall - 0.7, 0, 0.018).rotation.x = Math.PI / 2;
  }), x, 0, z);
  // A long banner of the Deva.
  const banner = (x, y, z, long = 2.6) => add(made((g) => {
    part(g, block(1, long, 0.08, 0.03), RED, 0, -long / 2, 0, 0.016);
    part(g, block(1.2, 0.12, 0.14, 0.05), GOLD, 0, 0, 0, 0.014);
    part(g, ball(0.22), GOLD, 0, -long * 0.4, 0.06, 0.012);
  }), x, y, z);
  const done = () => Promise.resolve().then(() => settle(scene, placed));
  return { add, live, plain, veil, brazier, pillar, banner, done, dot, fires };
}

// ---- the palace steps ---------------------------------------------------------------------------
function steps(scene, level) {
  const k = kit(scene);
  const { add } = k;
  const x = level.boss.at;
  scene.background = sky({ stops: [[0, '#0a0c20'], [0.6, '#2a2850'], [1, '#8a4a48']], stars: 160, clouds: 'rgba(90,70,90,.4)' });
  scene.fog = new THREE.Fog(0x3a2a40, 100, 200);
  add(ground(90, 60, 0x4e475c, [0x45405a, 0x5a5268, 0x3c3850], 500), x, -0.02, -10);
  // Paving under the fight, so that the floor reads as cut stone from any side.
  add(made((g) => {
    for (let i = -8; i <= 8; i++) for (let j = -4; j <= 4; j++) {
      part(g, block(1.5, 0.06, 1.5, 0.02), [0x625a72, 0x6b6279, 0x574f68][(i * 5 + j * 3 + 60) % 3], i * 1.6 + (j % 2) * 0.5, 0, j * 1.6, 0);
    }
  }), x, -0.02, -0.4);
  // Side courts, for the views taken over a shoulder.
  for (const side of [-1, 1]) {
    add(bricks(16, 4.5, 1, PALE), x + side * 15, 2.2, -2).rotation.y = Math.PI / 2;
    for (const z of [-6, -1, 4]) {
      k.pillar(x + side * 13.6, z, 5.5);
      if (z < 4) k.banner(x + side * 14.2, 5.2, z + 2.5);
    }
  }
  // The steps up to the doors.
  for (let i = 0; i < 5; i++) add(bricks(20 - i * 1.6, 0.45, 2.4 - i * 0.1, PALE), x, 0.22 + i * 0.45, -7 - i * 1.1);
  add(bricks(26, 8, 1, PALE), x, 5.5, -13.5);
  add(made((g) => {
    part(g, block(3.6, 4.6, 0.4, 0.08), DARK, 0, 2.3, 0, 0.03);
    part(g, block(0.14, 4.6, 0.5, 0.05), GOLD, 0, 2.3, 0.02, 0.012);
    part(g, ring(2, 0.24, Math.PI), GOLD, 0, 4.5, 0.05, 0.022);
  }), x, 2.3, -12.9);
  for (const dx of [-8.5, -4.2, 4.2, 8.5]) k.pillar(x + dx, -10.5, 8);
  for (const dx of [-6.3, 6.3]) k.banner(x + dx, 8.2, -12.8, 4);
  // Well back, clear of every view taken over a shoulder.
  for (const dx of [-6.5, 6.5]) k.brazier(x + dx, -7.4);
  // Smoke of the fighting, and what was dropped in it.
  for (let i = 0; i < 26; i++) {
    const px = x + (rand() - 0.5) * 22, pz = -5 + rand() * 9;
    if (Math.abs(px - x) < 5 && pz > -3 && pz < 3) continue; // clear of the fighters
    add(made((g) => part(g, egg(0.14, 0.06, 0.12), i % 2 ? 0x5a5266 : 0x97a1b2, 0, 0, 0, 0.014)), px, 0.05, pz);
  }

  function update() {
    mood(scene, { fill: [0xc0c0e0, 1.05], sun: [0xffd8b0, 0.95], rim: [0xff8a50, 1] });
  }
  return { update, ready: k.done(), fires: k.fires };
}

// ---- the throne hall ----------------------------------------------------------------------------
const faceAlong = (dir) => (dir >= 0 ? -0.45 : Math.PI + 0.45);

function throne(scene, level) {
  const k = kit(scene);
  const { add, live, plain, veil, dot } = k;
  const at = level.city;
  const cast = (name, x, y, z) => {
    const figure = createFigure(name);
    live(figure.root, x, y, z);
    return figure;
  };
  scene.background = sky({ stops: [[0, '#0d0a14'], [1, '#2a1c30']], stars: 0, clouds: 'rgba(0,0,0,0)' });
  scene.fog = new THREE.Fog(0x2a1c30, 100, 200);
  add(ground(50, 24, 0x4e475c, [0x45405a, 0x5a5268, 0x3c3850], 300), 10, -0.02, -4);
  add(bricks(34, 11, 1, { mortar: 0x2e2838, stones: [0x6a6078, 0x5e556c, 0x766b86, 0x544c62], moss: 0x3c3a4c }), 10, 5.5, -5);
  for (const x of [1, 6.5, 12, 19.5]) k.pillar(x, -3.8, 7);
  for (const x of [3.8, 9.2, 15]) k.banner(x, 5.8, -4.3, 3);
  for (const x of [2, 12.6]) k.brazier(x, -2.8);
  // The dais and the empty throne.
  add(bricks(4.2, 0.45, 2.6, PALE), 18, 0.22, -2.6);
  add(made((g) => {
    part(g, block(1.5, 0.5, 1, 0.1), RED, 0, 0.55, 0, 0.022);
    part(g, block(1.6, 2.2, 0.3, 0.1), GOLD, 0, 1.5, -0.5, 0.024);
    for (const x of [-0.8, 0.8]) part(g, block(0.24, 0.9, 1, 0.08), GOLD, x, 0.75, 0, 0.018);
    part(g, ball(0.2), RED, 0, 2.75, -0.5, 0.012);
  }), 17.6, 0.45, -2.8);
  // The black stone.
  add(made((g) => {
    part(g, egg(0.9, 0.75, 0.6), 0x17141c, 0, 0.55, 0, 0.035);
    part(g, egg(0.5, 0.4, 0.4), 0x1f1b26, 0.6, 0.3, 0.1, 0.028);
    part(g, egg(0.45, 0.5, 0.4), 0x1c1822, -0.65, 0.35, 0, 0.028);
  }), at.stone, 0, -0.9);
  // A sword with its grip uppermost, or held out.
  const sword = (blade, edge) => made((g) => {
    part(g, block(0.16, 1.5, 0.06, 0.03), blade, 0, -0.75, 0, edge);
    part(g, block(0.56, 0.12, 0.14, 0.05), GOLD, 0, 0.05, 0, 0.012);
    part(g, block(0.11, 0.4, 0.11, 0.04), RED, 0, 0.3, 0, 0.01);
    part(g, ball(0.09), GOLD, 0, 0.56, 0, 0.01);
  });
  const stuck = live(sword(0xd8e4ff, 0.014), at.stone, 1.55, -0.9);
  const drawn = live(sword(0xf2f7ff, 0.014));
  drawn.add(halo(dot, 0xbcd0ff, 2.4, 0.4));
  const shards = [[-0.5, 0.25], [0.1, -0.15], [0.55, 0.3], [0.9, -0.05]].map(([dx, z], i) => {
    const shard = live(made((g) => part(g, block(0.34, 0.05, 0.09, 0.02), 0xc8ced8, 0, 0, 0, 0.012)), at.strikeAt + dx - 0.2, 0.05, z + 0.4);
    shard.rotation.y = i * 1.3;
    return shard;
  });
  const somadatta = cast('somadatta', 15.6, 0, -0.5);
  const kubera = cast('kubera', 16.4, 0, -2);
  const friends = at.friends.map((f) => ({ ...f, figure: cast(f.name, f.x, 0, -0.35) }));
  const ravana = cast('ravana', level.start.x, 0, 0.45);
  // The serpent: a chain of black coals, thick at the root, with a head that looks about.
  const coils = Array.from({ length: 44 }, (_, i) => {
    const size = 0.46 - i * 0.0045;
    const coil = live(new THREE.Mesh(new THREE.SphereGeometry(size, 10, 8), plain(i % 6 === 2 ? 0x2c1028 : 0x140a18)));
    if (i % 5 === 0) coil.add(halo(dot, i % 2 ? 0x8a2a80 : 0xff5a30, size * 4.5, 0.45));
    return coil;
  });
  const head = live(new THREE.Group());
  head.add(made((g) => {
    part(g, egg(0.62, 0.4, 0.45), 0x1a0c20, 0, 0, 0, 0.03);
    part(g, egg(0.44, 0.14, 0.34), 0x3a1430, -0.22, -0.34, 0, 0.02);
    for (const z of [-0.26, 0.26]) part(g, ball(0.09), 0xffc040, -0.34, 0.12, z, 0.01);
    for (const z of [-0.2, 0.2]) part(g, block(0.5, 0.11, 0.11, 0.04), 0x1a0c20, 0.36, 0.38, z, 0.014).rotation.z = 0.6;
  }));
  head.add(halo(dot, 0xff4a28, 2.6, 0.55));
  const warn = live(new THREE.Mesh(new THREE.PlaneGeometry(COVER * 2, 0.16), veil(0xff5a45, 0.95)), 0, 0.04, 1.05);
  const sweep = live(new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), plain(0xff7a30)), 0, 0.3, 0.45);
  sweep.add(halo(dot, 0xff5a20, 2.2, 0.8));
  const moonlight = live(new THREE.Group(), at.stone, 2.4, -1.4);
  moonlight.add(halo(dot, 0xbcd0ff, 12, 0.28));
  const meter = live(new THREE.Group());
  meter.add(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.26), veil(0x140c14, 0.85)));
  const band = new THREE.Mesh(new THREE.PlaneGeometry(2.1 * TRUE * 2, 0.2), plain(0x7be08a));
  const pin = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.4), plain(0xfff1c0));
  band.position.z = 0.01;
  pin.position.z = 0.02;
  meter.add(band, pin);
  meter.renderOrder = band.renderOrder = pin.renderOrder = 6;
  const nose = new THREE.Vector3(14.6, 3.4, -0.4), root = new THREE.Vector3(17, 0.3, -1.6), goal = new THREE.Vector3();
  let cut = 0, gone = 0;

  function update(s, time, dt, speaker = null) {
    const c = s.city, lit = c.stage === 'stroke' || s.won;
    mood(scene, lit ? { fill: [0xaac0f8, 0.95], sun: [0xd0e0ff, 0.85], rim: [0x8ab0ff, 1.2] } : { fill: [0xb0a0c8, 0.95], sun: [0xffc8a0, 0.85], rim: [0xff6a40, 1.2] });
    const striking = c.stage === 'guard' && c.blow > 0;
    ravana.root.position.set(c.x, 0, 0.45);
    ravana.update(dt, time, {
      moved: c.moved, heading: c.stage === 'draw' ? Math.PI / 2 + 0.9 : faceAlong(c.face), unarmed: c.stage !== 'strike' && !striking,
      action: c.blow > 0 ? c.blow / 0.8 : c.pulling ? 0.8 : 0, hurt: Math.min(1, c.stun), speaking: speaker === 'ravana', crouch: c.pulling,
    });
    ravana.root.position.y = c.air > 0 ? Math.sin((1 - c.air / AIR) * Math.PI) * 1.1 : 0;
    somadatta.root.visible = !s.won;
    somadatta.update(dt, time, { heading: faceAlong(-1), action: c.stage === 'strike' ? 0 : 0.8, speaking: speaker === 'somadatta' });
    kubera.root.visible = s.won;
    kubera.update(dt, time, { heading: faceAlong(-1), crouch: true, unarmed: true, speaking: speaker === 'kubera' });
    const bent = threatened(level, c);
    friends.forEach((f, i) => f.figure.update(dt, time + i, { heading: faceAlong(1), crouch: bent === i, unarmed: s.won, speaking: speaker === f.name }));
    // The sword in the stone rises as it gives; drawn, it is in his hand.
    stuck.visible = !lit;
    stuck.position.y = 1.55 + c.drawn * 0.6;
    drawn.visible = lit;
    const swing = s.won ? Math.min(1, (0.8 - c.blow) / 0.3) : 0;
    drawn.position.set(c.x + 0.55, 1.5, 0.75);
    drawn.rotation.z = Math.PI + 0.35 - swing * 2.2;
    shards.forEach((shard) => { shard.visible = c.stage !== 'strike'; });
    warn.visible = bent !== null && Math.sin(time * 16) > -0.4;
    if (bent !== null) warn.position.x = at.friends[bent].x;
    const coming = c.stage === 'draw' && c.sweep <= TELL;
    sweep.visible = coming;
    if (coming) sweep.position.x = at.stone + (c.sweep / TELL) * 6;
    // Where its head would be.
    if (bent !== null) {
      const fall = c.due < 0.45 ? 1 - c.due / 0.45 : 0;
      goal.set(at.friends[bent].x + 0.3, 3.3 - fall * 1.9, -0.3);
    } else if (c.stage === 'draw') goal.set(at.stone + 3.6, 2.6 + Math.sin(time * 2) * 0.3, -0.3);
    else if (c.stage === 'stroke') goal.set(at.stone + 3, 3, -0.3);
    else goal.set(14.4 + Math.sin(time * 1.3) * 0.5, 3.4 + Math.sin(time * 2.1) * 0.3, -0.5);
    nose.lerp(goal, 1 - Math.exp(-dt * 6));
    cut = s.won ? Math.min(1, cut + dt * 0.7) : 0;
    gone = s.won ? Math.min(1, gone + dt * 0.45) : 0;
    const out = gone >= 1;
    coils.forEach((coil, i) => {
      const u = i / coils.length, v = 1 - u, half = i > coils.length / 2;
      coil.position.set(
        v * v * root.x + 2 * v * u * (nose.x + 1.8) + u * u * (nose.x + 0.45),
        v * v * root.y + 2 * v * u * (nose.y + 1.4) + u * u * nose.y + Math.sin(time * 4 - i * 0.3) * 0.16,
        -1 + Math.sin(time * 3 - i * 0.2) * 0.18,
      );
      // Cut through, the two ends fall apart and burn out.
      if (cut) { coil.position.x += (half ? -1 : 1) * cut * 1.6; coil.position.y -= cut * cut * (half ? 2.4 : 1); }
      coil.scale.setScalar(Math.max(0.001, 1 - gone));
      coil.visible = !out;
    });
    head.visible = !out;
    head.position.set(nose.x - cut * 1.8, nose.y - cut * cut * 2.6, -0.4);
    head.rotation.z = cut * 1.4 + Math.sin(time * 2.4) * 0.08;
    head.scale.setScalar(Math.max(0.001, 1 - gone));
    moonlight.visible = lit;
    meter.visible = c.stage === 'stroke' && !s.won;
    meter.position.set(c.x, 2.9, 0.8);
    pin.position.x = (aimMark(c) - 0.5) * 2.1;
    band.material.color.set(c.stun ? 0x4a8a5a : 0x7be08a);
  }
  return { update, ready: k.done(), fires: k.fires };
}

const STAGES = { steps, throne };
export const createPalaceScenery = (scene, level) => STAGES[level.id](scene, level);
