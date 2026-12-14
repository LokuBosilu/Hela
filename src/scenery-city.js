// Lankapura by night: the water tunnels under the walls, the harbour, the walls, the gate and the
// square. One kit, and a builder for each stage. Those who act on them are drawn here too, except on
// the walked stage, where the company is drawn with the road's.
import * as THREE from 'three';
import { rand, softDot } from './scenery.js';
import { halo } from './effects.js';
import { part, block, egg, ball, ring, stroke, turned, plate } from './toon.js';
import { earth, bricks, planks, sky, water, made, mood, settle } from './world3d.js';
import { createFigure } from './figures3d.js';
import { beamAt, sighted, mark, BEAM, FLIGHT, DRAW, WARN, BAND, SWING } from './city.js';

const WOOD = 0x6a4632, DARK = 0x3a2a30, IRON = 0x4a4a58, ROPE = 0xc8a878;
const STONE = { mortar: 0x3a3542, stones: [0x6b6576, 0x5f596a, 0x767084, 0x55505f], moss: 0x4a5c48 };
const PALE = { mortar: 0x6d6478, stones: [0xa79cb0, 0x978ca4, 0xb4a9bc, 0x8a8098], moss: 0x5a7058 };

// What every stage is built with.
function kit(scene, night = true) {
  scene.background = sky(night
    ? { stops: [[0, '#0a0e24'], [0.6, '#22305a'], [1, '#4a5578']], stars: 200, clouds: 'rgba(140,150,200,.25)' }
    : { stops: [[0, '#05060c'], [1, '#141826']] });
  scene.fog = new THREE.Fog(0x22284a, 100, 200);
  const placed = []; // what never moves, to be merged
  const add = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); placed.push(object); return object; };
  const live = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); return object; };
  const plain = (colour, extra = {}) => new THREE.MeshBasicMaterial({ color: colour, fog: false, ...extra });
  const veil = (colour, opacity) => plain(colour, { transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const beam = (w, h, d, colour = WOOD) => made((g) => part(g, block(w, h, d, Math.min(w, h, d) * 0.3), colour, 0, 0, 0, 0.02));
  const dot = softDot();
  const fires = [];
  const torch = (x, y, z = -1.6) => {
    add(beam(0.14, 0.6, 0.14), x, y - 0.3, z);
    const flame = live(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 8), plain(0xffb84a)), x, y + 0.18, z);
    flame.add(halo(dot, 0xff8a2a, 2.4, 0.55));
    fires.push(flame);
    return flame;
  };
  const cast = (name, x, y, z) => {
    const figure = createFigure(name);
    live(figure.root, x, y, z);
    return figure;
  };
  const moon = (x, y) => {
    add(new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), plain(0xe4e8fa)), x, y, -24);
    live(halo(dot, 0xbfd0ff, 4, 0.4), x, y, -23.8);
  };
  // Towers and roofs of the city, far off, with a few windows lit.
  const skyline = (from, to, z, high, colour) => {
    add(made((g) => {
      for (let x = from; x < to; x += 2.6 + rand() * 1.8) {
        const w = 1.6 + rand() * 2, h = high * (0.5 + rand() * 0.6);
        part(g, block(w, h, 1, 0.06), colour, x, h / 2, 0, 0);
        part(g, turned([[0.001, 0], [w * 0.62, 0], [0.001, 0.7 + rand() * 0.8]], 0), colour, x, h, 0, 0);
      }
    }), 0, -0.4, z);
    for (let i = 0; i < (to - from) / 3; i++) {
      add(new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.28), plain(0xffc868)), from + rand() * (to - from), 0.4 + rand() * high * 0.55, z + 0.6);
    }
  };
  const tone = () => mood(scene, { fill: [0xaebfe8, 1], sun: [0xbdd0ff, 0.85], rim: [0xffb070, 1.15] });
  const done = () => Promise.resolve().then(() => settle(scene, placed));
  return { add, live, plain, veil, beam, torch, cast, moon, skyline, tone, done, dot, fires };
}
const faceAlong = (dir) => (dir >= 0 ? -0.45 : Math.PI + 0.45);

// ---- the water tunnels -------------------------------------------------------------------------
function tunnels(scene, level) {
  const k = kit(scene, false);
  const { add, live, plain, veil, beam } = k;
  const { hides, bells } = level.watch;

  // The back of the tunnel, its ribs, and the channel that runs along the front.
  const old = { mortar: 0x221f2c, stones: [0x34303f, 0x2e2a39, 0x3b3648, 0x282433], moss: 0x2c4038 };
  // A plain dark wall, with the brickwork showing through in patches.
  add(new THREE.Mesh(new THREE.PlaneGeometry(56, 14), plain(0x221f2c)), 18, 3, -3.7);
  for (let x = 1.5; x < 40; x += 3.3) add(bricks(2.4, 1.3, 0.3, old), x + rand(), 0.8 + rand() * 3, -3.5);
  for (let x = -1.4; x < 40; x += 6.6) {
    add(bricks(0.9, 5, 0.8, STONE), x, 2.5, -2.6);
    add(made((g) => part(g, ring(3, 0.28, Math.PI), 0x565064, 0, 0, 0, 0.03)), x + 3.3, 3, -2.7);
  }
  add(bricks(46, 1.4, 1.2, STONE), 18, 5.7, -1.8);
  add(earth(46, 1, 6, { body: 0x3a3a48, stones: [0x45455a, 0x33333f, 0x4d4d62], cap: 0x50566a }), 18, -0.5, -2);
  const flow = water(60, 3, { top: 0x2c6a70, deep: 0x0c2830, glint: 0x9ae0d8 });
  flow.mesh.position.set(18, -2.4, 1.6);
  scene.add(flow.mesh);

  // The patches of shadow: a niche hung with roots.
  for (const h of hides) {
    add(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2), veil(0x05040a, 0.72)), h.x, 1, -2.9);
    add(made((g) => {
      for (let i = 0; i < 6; i++) part(g, stroke([[0, 0, 0], [rand() * 0.1 - 0.05, -0.3 - rand() * 0.4, 0]], [0.04, 0.01]), 0x2c4038, -0.6 + i * 0.24, 0, 0, 0.008);
    }), h.x, 2.1, 0.4);
  }
  for (const x of [1.5, 8, 19, 24.5, 34]) k.torch(x, 2.2, -2.4);

  // The bell is an old water bucket hung where a drip strikes it.
  const hung = bells.map((b) => {
    add(beam(0.12, 0.12, 1.3), b.x, 2.45, -1.4);
    const swing = live(made((g) => {
      part(g, stroke([[0, 0, 0], [0, -0.2, 0]], [0.02, 0.02]), IRON, 0, 0, 0, 0.008);
      part(g, turned([[0.001, -0.42], [0.18, -0.4], [0.24, 0]], 0), 0xb9892f, 0, -0.22, 0, 0.022);
      part(g, ring(0.24, 0.025), IRON, 0, -0.22, 0, 0.01).rotation.x = Math.PI / 2;
    }), b.x, 2.4, -0.8);
    return { ...b, swing, at: -9 };
  });

  // The sluice: an iron grate, and the wheel that raises it.
  const door = level.doors[0], wheelAt = level.levers[0].x;
  add(bricks(1, 3, 1, STONE), door.x0 + 0.3, door.height + 1.5, -1.6);
  const grate = live(made((g) => {
    for (const y of [-1.4, -0.4, 0.6, 1.4]) part(g, block(0.16, 0.12, 2.4, 0.04), IRON, 0, y, 0, 0.016);
    for (let z = -1.1; z <= 1.11; z += 0.44) part(g, block(0.12, 3.2, 0.12, 0.05), 0x5a5a6a, 0, 0, z, 0.016);
  }), door.x0 + 0.3, 1.6, -0.6);
  add(beam(0.2, 1, 0.2, DARK), wheelAt, 0.5, -0.9);
  const wheel = live(made((g) => {
    part(g, ring(0.42, 0.06), IRON, 0, 0, 0, 0.016);
    for (let i = 0; i < 4; i++) part(g, block(0.82, 0.07, 0.07, 0.03), WOOD, 0, 0, 0, 0.012).rotation.z = (i * Math.PI) / 4;
  }), wheelAt, 1.1, -0.7);
  // Daylight it is not: moonlight where the passage comes out.
  add(new THREE.Mesh(new THREE.PlaneGeometry(4, 4), veil(0x8aa8d8, 0.35)), 36, 2, -3);

  const guards = level.watch.guards.map((g) => {
    const figure = k.cast('soldier', g.from, 0, -0.05);
    const far = g.range;
    const shape = new THREE.Shape([new THREE.Vector2(0.1, 1.05), new THREE.Vector2(far, 1.7), new THREE.Vector2(far, 0), new THREE.Vector2(0.1, 0.9)]);
    const cone = live(new THREE.Mesh(new THREE.ShapeGeometry(shape), veil(0xffd060, 0.2)), 0, 0, 0.25);
    const mark = live(new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), plain(0xffd060)));
    return { id: g.id, figure, cone, mark, last: g.from };
  });

  function update(s, time, dt) {
    k.tone();
    flow.update(time);
    for (const g of guards) {
      const now = s.stealth.guards.find((o) => o.id === g.id);
      const moved = Math.abs(now.x - g.last);
      g.last = now.x;
      g.figure.root.position.x = now.x;
      g.figure.update(dt, time, { moved: moved < 0.5 ? moved : 0, heading: faceAlong(now.dir) });
      const seeing = s.stealth.seer === g.id;
      g.cone.position.x = now.x;
      g.cone.scale.x = now.dir;
      g.cone.material.color.set(seeing ? 0xff3a2a : 0xffd060);
      g.cone.material.opacity = seeing ? 0.45 : 0.18;
      g.mark.visible = seeing || now.mode === 'go' || now.mode === 'look';
      g.mark.material.color.set(seeing ? 0xff3a2a : 0xffd060);
      g.mark.position.set(now.x, 1.95 + Math.sin(time * 5) * 0.08, 0.1);
      g.mark.rotation.y = time * 3;
    }
    for (const b of hung) {
      if (s.stealth.rung === b.id && s.stealth.rang !== b.rang) Object.assign(b, { rang: s.stealth.rang, at: time });
      const since = time - b.at;
      b.swing.rotation.z = since < 2.5 ? Math.sin(since * 14) * 0.5 * (1 - since / 2.5) : 0;
    }
    grate.position.y = 1.6 + s.drop.sluice * 3.1;
    wheel.rotation.z = -s.drop.sluice * 9;
  }
  return { update, ready: k.done(), fires: k.fires };
}

// ---- the harbour -------------------------------------------------------------------------------
function harbour(scene, level) {
  const k = kit(scene);
  const { add, live, plain, veil, beam } = k;
  const { winches, lamps } = level.city;
  k.moon(4, 7);
  const sea = water(90, 4, { top: 0x3a6c88, deep: 0x10243a, glint: 0xcfe4f8 });
  sea.mesh.position.set(12, -0.6, -8);
  scene.add(sea.mesh);
  k.skyline(-12, 2, -22, 4.5, 0x181c34);
  k.skyline(22, 40, -22, 4.5, 0x181c34);
  // The quay the company stands on, with its face down to the water.
  add(bricks(30, 3, 4, STONE), 12, -1.6, -1);
  add(planks(30, 0.2, 4, { woods: [0x6b4a34, 0x5c3f2c, 0x77553c], iron: IRON }), 12, -0.1, -1);
  for (let x = 0; x < 26; x += 3.2) add(beam(0.24, 0.6, 0.24, DARK), x, 0.3, -2.9);
  // Their ships, waiting outside.
  for (const [x, z] of [[8, -15], [17, -19], [26, -13]]) {
    add(made((g) => {
      part(g, plate((p) => { p.moveTo(-2, 0.6); p.lineTo(2, 0.6); p.quadraticCurveTo(1.4, -0.5, 0.8, -0.6); p.lineTo(-0.8, -0.6); p.quadraticCurveTo(-1.4, -0.5, -2, 0.6); }, 0.5), 0x2a1e2c, 0, 0, 0, 0);
      part(g, stroke([[0, 0.5, 0], [0, 3.6, 0]], [0.1, 0.06]), 0x2a1e2c, 0, 0, 0, 0);
      part(g, block(1.8, 1.3, 0.1, 0.05), 0x6a5a70, 0, 2.4, 0, 0);
    }), x, 1.2, z);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), plain(0xffc868)), x - 1.6, 2, z + 0.4);
  }

  // The winches, each with its drum, and the chain that comes up out of the water behind it.
  const gear = winches.map(({ x }) => {
    add(made((g) => {
      for (const side of [-0.55, 0.55]) part(g, block(0.18, 1, 0.5, 0.06), DARK, side, 0.5, 0, 0.018);
    }), x, 0, -0.9);
    const drum = live(made((g) => {
      part(g, turned([[0.001, -0.45], [0.3, -0.45], [0.3, 0.45], [0.001, 0.45]], 0).rotateZ(Math.PI / 2), WOOD, 0, 0, 0, 0.022);
      for (let i = 0; i < 3; i++) part(g, block(0.1, 1.1, 0.1, 0.04), IRON, 0.52, 0, 0, 0.012).rotation.x = (i * Math.PI) / 3;
    }), x, 0.75, -0.9);
    const chain = live(made((g) => {
      for (let i = 0; i < 16; i++) part(g, ring(0.2, 0.055), 0x8a8a9a, 0, -i * 0.3, -i * 0.22, 0.012).rotation.y = (i % 2) * 1.3;
    }), x, -0.2, -3.4);
    const gauge = live(new THREE.Group(), x, 2.05, 0);
    gauge.add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.18), veil(0x140c14, 0.8)));
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.1).translate(0.55, 0, 0), plain(0x7be08a));
    fill.position.set(-0.55, 0, 0.01);
    gauge.add(fill);
    gauge.renderOrder = fill.renderOrder = 6;
    return { x, drum, chain, gauge, fill };
  });

  // The watchmen's towers and the pools of light they throw.
  const watch = lamps.map((lamp, i) => {
    const post = (lamp.from + lamp.to) / 2, high = 5.2 + i * 0.5;
    add(bricks(1.2, high, 1, STONE), post, high / 2, -3.6);
    add(beam(1.8, 0.2, 1.4, DARK), post, high, -3.4);
    const man = k.cast('soldier', post, high + 0.1, -3);
    const lantern = live(new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), plain(0xffe090)), post, high + 0.7, -2.4);
    lantern.add(halo(k.dot, 0xffc050, 1.6, 0.6));
    const shaft = live(new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), veil(0xffd060, 0.16)));
    shaft.frustumCulled = false;
    const pool = live(new THREE.Mesh(new THREE.PlaneGeometry(BEAM * 2, 0.14), veil(0xffe090, 0.85)), 0, 0.03, 1.02);
    const wash = live(new THREE.Mesh(new THREE.PlaneGeometry(BEAM * 2, 1.6), veil(0xffd060, 0.13)), 0, 0.8, 0.5);
    return { lamp, post, high, man, shaft, pool, wash };
  });
  for (const x of [1, 24]) k.torch(x, 1.8, -2);

  const mega = k.cast('mega', level.start.x, 0, 0);

  function update(s, time, dt, speaker = null) {
    k.tone();
    sea.update(time);
    const c = s.city;
    mega.root.position.set(c.x, 0, 0);
    mega.update(dt, time, { moved: c.moved, pushing: c.winding, heading: c.winding ? Math.PI / 2 + 0.6 : faceAlong(c.face), hurt: Math.min(1, c.stun), speaking: speaker === 'mega', unarmed: c.winding });
    gear.forEach((g, i) => {
      const done = s.won ? 1 : c.wound[i];
      g.drum.rotation.x = done * 18;
      g.chain.position.y = -0.2 + done * 2.2;
      g.gauge.visible = !s.won && done > 0 && done < 1;
      g.fill.scale.x = Math.max(0.001, done);
    });
    for (const w of watch) {
      const at = beamAt(w.lamp, c.t);
      const points = w.shaft.geometry.attributes.position;
      points.setXYZ(0, w.post, w.high + 0.7, -2.4);
      points.setXYZ(1, at - BEAM, 0, 0.3);
      points.setXYZ(2, at + BEAM, 0, 0.3);
      points.needsUpdate = true;
      w.pool.position.x = w.wash.position.x = at;
      w.man.update(dt, time, { heading: -Math.PI / 2 + (at - w.post) * 0.08 });
      w.shaft.visible = w.pool.visible = w.wash.visible = !s.won;
    }
  }
  return { update, ready: k.done(), fires: k.fires };
}

// ---- the walls ---------------------------------------------------------------------------------
function walls(scene, level) {
  const k = kit(scene);
  const { add, live, plain, veil, beam } = k;
  const { from, crenels } = level.city;
  k.moon(2, 7.5);
  k.skyline(-6, 30, -20, 6.5, 0x1a1e38);
  add(earth(40, 2, 8, { body: 0x4a4050, stones: [0x5a5060, 0x3a3444], cap: 0x46604a }), 12, -1, -2);

  // The wall, with a stone ledge and two merlons for each place a man can stand.
  add(bricks(14, 3, 1.4, PALE), 14.4, 1.5, -2.2);
  for (const c of crenels) {
    add(bricks(2.2, Math.max(0.5, c.y - 0.55 - 3), 1.4, PALE), c.x, 3 + Math.max(0.5, c.y - 0.55 - 3) / 2, -2.2);
    if (c.y < 3) {
      // A window low in the wall.
      add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), plain(0x14101c)), c.x, c.y, -1.46);
      add(beam(1.5, 0.18, 0.5, DARK), c.x, c.y - 0.72, -1.4);
    } else {
      for (const side of [-0.9, 0.9]) add(bricks(0.45, 1.1, 1.5, PALE), c.x + side, c.y, -2.15);
      add(beam(2.3, 0.18, 1.7, DARK), c.x, c.y - 0.62, -2.1);
    }
  }
  for (const x of [8.4, 11.4, 16.9, 20.6]) k.torch(x, 2.4, -1.35);
  // Farmers waiting below, out of the torchlight.
  const farmers = [6.8, 8.1, 9.3, 16.6, 17.9, 19].map((x, i) => ({ figure: k.cast(i % 2 ? 'burner' : 'goatherd', x, 0, -0.6 - (i % 3) * 0.3), x }));
  // Darani's cover.
  add(bricks(1.3, 0.55, 0.8, STONE), from.x + 0.9, 0.28, 0.35);
  const darani = k.cast('darani', from.x, 0, 0);

  const men = crenels.map((c) => {
    const figure = k.cast('soldier', c.x, c.y - 0.6, -1.3);
    const bar = live(new THREE.Group(), c.x, c.y + 0.95, -0.9);
    bar.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.16), veil(0x140c14, 0.85)));
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.09).translate(0.46, 0, 0), plain(0xffb050));
    fill.position.set(-0.46, 0, 0.01);
    bar.add(fill);
    return { figure, bar, fill };
  });

  const arrow = live(new THREE.Group());
  arrow.add(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.05), plain(0xe0b880)));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 6).rotateZ(-Math.PI / 2), plain(0xe8eef8));
  tip.position.x = 0.46;
  const vane = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.02), plain(0xd8382c));
  vane.position.x = -0.3;
  arrow.add(tip, vane);
  const sight = live(new THREE.Group());
  sight.add(new THREE.Mesh(new THREE.RingGeometry(0.22, 0.28, 32), veil(0xfff1c0, 0.95)), new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), veil(0xfff1c0, 0.95)));
  sight.add(new THREE.Mesh(new THREE.RingGeometry(0.28, 0.33, 32), veil(0x1a1426, 0.9)), new THREE.Mesh(new THREE.RingGeometry(0.18, 0.22, 32), veil(0x1a1426, 0.9)));

  function update(s, time, dt, speaker = null) {
    k.tone();
    const c = s.city;
    darani.root.position.set(from.x, 0, 0);
    const drawn = !s.won && !c.arrow && !c.nock;
    darani.update(dt, time, { heading: faceAlong(1), action: drawn ? 1 : 0, speaking: speaker === 'darani', hurt: c.hurt });
    farmers.forEach((f, i) => f.figure.update(dt, time + i, { heading: faceAlong(i < 3 ? 1 : -1), crouch: !s.won, unarmed: true }));
    men.forEach((man, i) => {
      const guard = c.guards.find((g) => g.at === i);
      man.figure.root.visible = man.bar.visible = Boolean(guard) && !s.won;
      if (!guard) return;
      const ready = 1 - Math.min(1, guard.left / DRAW);
      man.figure.update(dt, time + i, { heading: Math.PI + 0.9, action: ready > 0.7 ? (ready - 0.7) * 2 : 0 });
      man.fill.scale.x = Math.max(0.001, ready);
      man.fill.material.color.set(ready > 0.7 ? 0xff4434 : 0xffb050);
    });
    arrow.visible = Boolean(c.arrow);
    if (arrow.visible) {
      const { to } = c.arrow, q = Math.min(1, c.arrow.t / FLIGHT);
      const rise = Math.sin(q * Math.PI) * 0.4;
      arrow.position.set(from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q + rise, 0.2 - q * 1.2);
      arrow.rotation.z = Math.atan2(to.y - from.y + Math.cos(q * Math.PI) * 1.26, to.x - from.x);
    }
    sight.visible = !s.won;
    const p = sighted(c);
    sight.position.set(p.x, p.y, 0);
    sight.scale.setScalar(c.nock ? 0.65 : 1);
  }
  return { update, ready: k.done(), fires: k.fires };
}

// ---- the gate ----------------------------------------------------------------------------------
function gate(scene, level) {
  const k = kit(scene);
  const { add, live, plain, veil, beam } = k;
  const at = level.city, gx = 14.2;
  k.moon(3, 7.5);
  k.skyline(-6, 9, -20, 5.5, 0x1a1e38);
  add(earth(40, 2, 8, { body: 0x4a4050, stones: [0x5a5060, 0x3a3444], cap: 0x50566a }), 12, -1, -2);
  for (const [x, w] of [[16.2, 2.4], [11.6, 1.4]]) {
    add(bricks(w, 7, 1.6, PALE), x, 3.5, -2.2);
    add(beam(w + 0.5, 0.35, 2, DARK), x, 7.1, -2.2);
  }
  add(bricks(8, 7, 1, STONE), 21, 3.5, -2.8);
  add(bricks(3.4, 2.4, 1.2, PALE), 13.6, 6, -2.4);
  for (const x of [11.6, 16.2]) k.torch(x, 2.6, -1.3);
  // The gate itself, in two leaves, which give way when the last blow lands.
  const leaves = [-1, 1].map((side) => {
    const hinge = live(new THREE.Group(), gx + side * 1.4, 0, -1.9);
    hinge.add(made((g) => {
      part(g, block(1.38, 4.8, 0.34, 0.06), WOOD, -side * 0.7, 2.4, 0, 0.026);
      for (const y of [0.7, 2.4, 4.1]) part(g, block(1.4, 0.18, 0.42, 0.05), IRON, -side * 0.7, y, 0, 0.012);
      for (let i = 0; i < 4; i++) part(g, block(0.05, 4.6, 0.4, 0.02), DARK, -side * (0.2 + i * 0.34), 2.4, 0, 0);
    }));
    return { hinge, side };
  });
  const cracks = Array.from({ length: 8 }, (_, i) => {
    const crack = live(new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.5 + rand() * 0.6), plain(0xffd8a0)), gx - 0.7 + rand() * 1.4, 0.7 + (i % 4) * 0.9, -1.68);
    crack.rotation.z = (rand() - 0.5) * 1.6;
    return crack;
  });
  const men = [13.1, 14.3].map((x, i) => ({ figure: k.cast('soldier', x, 7.2 - 0.02, -2.2), x, i }));
  const stone = live(made((g) => part(g, egg(0.5, 0.42, 0.45), 0x8a8098, 0, 0, 0, 0.03)));
  const warn = live(new THREE.Mesh(new THREE.PlaneGeometry(gx - at.clear - 0.4, 0.14), veil(0xff5a45, 0.9)), (gx + at.clear) / 2 - 0.2, 0.03, 1.02);
  const giriba = k.cast('giriba', level.start.x, 0, 0);
  const farmers = Array.from({ length: 10 }, (_, i) => {
    const x = 2.2 + (i % 5) * 1.15 + (i > 4 ? 0.5 : 0);
    return { figure: k.cast(i % 3 ? 'farmer' : 'burner', x, 0, i > 4 ? -1.6 : -0.9), x, at: x };
  });
  // The meter over Giriba: swing as the mark crosses the bright band.
  const meter = live(new THREE.Group());
  meter.add(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.26), veil(0x140c14, 0.85)));
  const band = new THREE.Mesh(new THREE.PlaneGeometry(2.1 * BAND * 2, 0.2), plain(0x7be08a));
  const pin = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.4), plain(0xfff1c0));
  band.position.z = 0.01;
  pin.position.z = 0.02;
  meter.add(band, pin);
  meter.renderOrder = band.renderOrder = pin.renderOrder = 6;
  let swung = 0, open = 0;

  function update(s, time, dt, speaker = null) {
    k.tone();
    const c = s.city;
    swung = c.swing;
    open = s.won ? Math.min(1, open + dt * 1.4) : 0;
    giriba.root.position.set(c.x, 0, 0);
    giriba.update(dt, time, { moved: c.moved, heading: faceAlong(c.moved > 0.001 ? c.face : 1), action: swung / SWING, hurt: c.hit, speaking: speaker === 'giriba' });
    leaves.forEach(({ hinge, side }) => { hinge.rotation.y = side * open * 1.9; });
    cracks.forEach((crack, i) => { crack.visible = !s.won && i < c.blows; });
    const due = !s.won && c.stone <= WARN;
    warn.visible = due && Math.sin(time * 18) > -0.3;
    stone.visible = !s.won && (c.stone < 0.35 || c.hit > 0.5);
    stone.position.set(gx - 1.7, c.stone < 0.35 ? Math.max(0.35, (c.stone / 0.35) * 7) : 0.35, 0.1);
    men.forEach((m) => {
      m.figure.root.visible = !s.won;
      m.figure.update(dt, time + m.i, { heading: Math.PI + 1.2, action: due ? 0.9 : 0 });
    });
    farmers.forEach((f, i) => {
      const goal = s.won ? gx - 1 + (i % 5) * 0.7 : f.x;
      const before = f.at;
      if (s.won) f.at = Math.min(goal, f.at + dt * (3 + (i % 3)));
      else f.at = f.x;
      f.figure.root.position.x = f.at;
      f.figure.update(dt, time + i, { moved: Math.abs(f.at - before), heading: faceAlong(1), action: due && i === 4 ? 0.6 : 0, speaking: speaker === 'farmer' && i === 4 });
    });
    meter.visible = !s.won && c.x >= at.reach;
    meter.position.set(c.x - 0.6, 2.75, 0.3);
    pin.position.x = (mark(c) - 0.5) * 2.1;
    band.material.color.set(c.swing ? 0x4a8a5a : 0x7be08a);
  }
  return { update, ready: k.done(), fires: k.fires };
}

// ---- the square --------------------------------------------------------------------------------
function square(scene, level) {
  const k = kit(scene);
  const { add, live, plain, beam } = k;
  k.moon(6, 6.5);
  k.skyline(-4, 28, -16, 5, 0x1a1e38);
  add(earth(40, 2, 10, { body: 0x4a4050, stones: [0x5a5060, 0x3a3444], cap: 0x5a586a }), 11, -1, -3);
  add(bricks(22, 1.2, 0.8, PALE), 11, 0.6, -5);
  for (const x of [5.5, 17]) k.torch(x, 2.4, -2.2);
  // A dry fountain behind them.
  add(made((g) => {
    part(g, turned([[0.001, 0], [1.5, 0], [1.6, 0.5], [1.35, 0.55], [0.001, 0.5]], 0), 0x8a8098, 0, 0, 0, 0.026);
    part(g, turned([[0.001, 0.5], [0.3, 0.5], [0.18, 1.6], [0.55, 1.8], [0.001, 1.85]], 0), 0xa79cb0, 0, 0, 0, 0.024);
  }), 11, 0, -3.6);
  const makara = k.cast('makara', level.start.x, 0, 0.2);
  const troops = Array.from({ length: 12 }, (_, i) => {
    const x = 11 + (i % 6) * 1.05 + (i > 5 ? 0.5 : 0), z = i > 5 ? -1.7 : -0.1;
    const figure = k.cast('soldier', x, 0, z);
    const dropped = live(made((g) => {
      part(g, block(0.9, 0.05, 0.05, 0.02), 0xcfd6e4, 0, 0, 0, 0.012);
      part(g, block(0.07, 0.07, 0.26, 0.02), 0x8a6a3a, -0.34, 0, 0, 0.008);
    }), x - 0.45, 0.04, z + 0.35);
    dropped.rotation.y = (i % 3) * 0.5 - 0.5;
    return { figure, dropped, i };
  });
  // Which of them gives up his sword at each step.
  const ORDER = [0, 5, 8, 2, 10, 4, 6, 1, 11, 3, 9, 7];

  function update(s, time, dt, speaker = null) {
    k.tone();
    const c = s.city, share = c.dropped / level.city.doubts.length;
    const down = c.dropped === 0 ? 0 : c.dropped === 1 ? 1 : Math.round(share * troops.length);
    makara.update(dt, time, { heading: faceAlong(1), speaking: speaker === 'makara' });
    troops.forEach((t) => {
      const bare = ORDER.indexOf(t.i) < down;
      t.dropped.visible = bare;
      t.figure.update(dt, time + t.i * 0.7, { heading: Math.PI + 0.45, unarmed: bare, crouch: s.won, action: !bare && c.proud && c.said && !s.won && t.i % 3 === 0 ? 0.5 : 0, speaking: speaker === 'soldier' && t.i === 0 });
    });
  }
  return { update, ready: k.done(), fires: k.fires };
}

const STAGES = { tunnels, harbour, walls, gate, square };
export const createCityScenery = (scene, level) => STAGES[level.id](scene, level);
