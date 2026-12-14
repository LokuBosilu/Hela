// The storm and the dawn after it: Mega's ship heeling on a black sea, then Durjaya's fleet at anchor,
// and the same ships alight. The people on the water are drawn here, so that they ride the roll.
import * as THREE from 'three';
import { rand, softDot } from './scenery.js';
import { halo } from './effects.js';
import { part, block, ring, stroke, turned, plate } from './toon.js';
import { sky, water, made, mood, settle } from './world3d.js';
import { createFigure } from './figures3d.js';
import { tilt, warned, lamp, turning, sighted, CHOP, FLIGHT } from './storm.js';

const WOOD = 0x6a4632, DARK = 0x46302a, PALE = 0x9a7048, ROPE = 0xc8a878, IRON = 0x3a3c46, SILVER = 0xd9dfe8, CANVAS = 0xd8ccb0;
const PIVOT = { x: 12, y: -1.2 }; // the deck rolls about this
const HEEL = 0.085;

export function createStormScenery(scene, level) {
  const { deck, fleet, archer } = level.storm;
  const stormSky = sky({ stops: [[0, '#05070f'], [0.55, '#1a2740'], [1, '#3c5870']], stars: 0, clouds: 'rgba(120,140,170,.35)' });
  const dawnSky = sky({ stops: [[0, '#33456e'], [0.55, '#c87a70'], [1, '#ffd590']], stars: 0, clouds: 'rgba(255,214,190,.55)', sun: [0.72, 0.62, 34, '#fff0c0', 'rgba(255,200,130,.7)'] });
  scene.background = stormSky;
  scene.fog = new THREE.Fog(0x22344c, 100, 200);
  const dot = softDot();
  const plain = (colour, extra = {}) => new THREE.MeshBasicMaterial({ color: colour, fog: false, ...extra });
  const veil = (colour, opacity) => plain(colour, { transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const put = (into, object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); into.add(object); return object; };
  const group = (into = scene, x = 0, y = 0, z = 0) => put(into, new THREE.Group(), x, y, z);
  const cast = (into, name, x, y, z) => {
    const figure = createFigure(name);
    put(into, figure.root, x, y, z);
    return figure;
  };
  const faceAlong = (dir) => (dir >= 0 ? -0.45 : Math.PI + 0.45);

  // ---- the sea, under everything -----------------------------------------------------------
  const swell = water(90, 60, { top: 0x2c5a74, deep: 0x10243a, glint: 0x9ac0d8, level: true });
  put(scene, swell.mesh, 12, -1.9, -28);
  const front = water(90, 8, { top: 0x2c5a74, deep: 0x0a1626, glint: 0xb8d8ec });
  put(scene, front.mesh, 12, -5.8, 2.2);

  // ---- a ship of the free Naga --------------------------------------------------------------
  const hull = (from, to, colour) => made((g) => part(g, plate((p) => {
    p.moveTo(from - 0.6, 0.5);
    p.lineTo(from + 0.4, -0.05);
    p.lineTo(to - 0.4, -0.05);
    p.lineTo(to + 1.3, 0.9);
    p.quadraticCurveTo(to - 0.2, -1.2, to - 2, -2);
    p.lineTo(from + 1.6, -2);
    p.quadraticCurveTo(from, -1.4, from - 0.6, 0.5);
  }, 1.2), colour, 0, 0, 0, 0.04)); // the bevel doubles the depth
  const boards = (from, to) => made((g) => {
    for (let x = from + 0.6; x < to - 0.3; x += 1.2) part(g, block(1.16, 0.16, 2.6, 0.03), rand() < 0.5 ? PALE : 0x8a6240, x, -0.08, 0, 0.012);
    for (let x = from + 0.8; x < to; x += 1.6) part(g, block(0.12, 0.7, 0.12, 0.04), DARK, x, 0.3, -1.25, 0.012);
    part(g, block(to - from - 1, 0.12, 0.16, 0.05), DARK, (from + to) / 2, 0.66, -1.25, 0.012);
    part(g, block(to - from - 0.6, 0.2, 0.14, 0.05), 0x2f8577, (from + to) / 2, -0.42, 1.28, 0.012);
    // Seams between the strakes, and the shields hung along her side.
    for (const y of [-0.78, -1.14]) part(g, block(to - from - 2, 0.05, 0.1, 0.02), DARK, (from + to) / 2, y, 1.28, 0.006);
    for (let x = from + 1.6; x < to - 1; x += 2.3) {
      part(g, ring(0.25, 0.045), 0x8a6a3a, x, -0.42, 1.38, 0.012);
      part(g, block(0.4, 0.4, 0.08, 0.19), 0x24605a, x, -0.42, 1.36, 0.01);
    }
  });
  const mast = (into, x, tall, cloth, wide, z = -1.6) => {
    put(into, made((g) => {
      part(g, stroke([[0, 0, 0], [0, tall, 0]], [0.16, 0.1]), DARK, 0, 0, 0, 0.022);
      part(g, block(wide, 0.14, 0.14, 0.06), DARK, 0, tall * 0.82, 0.08, 0.018);
      part(g, block(wide * 0.96, 0.42, 0.34, 0.18), cloth, 0, tall * 0.82 - 0.26, 0.12, 0.022); // the sail, furled
    }), x, 0, z);
  };

  const ship = group(scene, PIVOT.x, PIVOT.y, 0);
  const aboard = group(ship, -PIVOT.x, -PIVOT.y, 0); // so that all aboard can be placed by their own x
  put(aboard, hull(deck.x0 - 1, deck.x1 + 1, WOOD), 0, 0, -0.1);
  put(aboard, boards(deck.x0 - 1, deck.x1 + 1));
  mast(aboard, 9.7, 7.4, CANVAS, 4);
  mast(aboard, 14.3, 6.6, CANVAS, 3.4);

  // Where the ropes are made fast, each running up to a mast or over the side.
  const tops = [[9.7, 5.8], [9.7, 6.9], [14.3, 6.2], [14.3, 5]];
  const stations = deck.stations.map((station, i) => {
    put(aboard, made((g) => {
      part(g, block(0.2, 0.75, 0.2, 0.06), DARK, 0, 0.37, 0, 0.018);
      part(g, block(0.5, 0.12, 0.14, 0.05), DARK, 0, 0.66, 0, 0.012);
      part(g, ring(0.26, 0.06), ROPE, 0.02, 0.1, 0.3, 0.012).rotation.x = Math.PI / 2;
    }), station.x, 0, -0.85);
    const [tx, ty] = tops[i];
    const rope = put(aboard, made((g) => part(g, stroke([[station.x, 0.7, -0.85], [(station.x + tx) / 2, (0.7 + ty) / 2 - 0.2, -1.2], [tx, ty, -1.5]], [0.035, 0.035, 0.035]), ROPE, 0, 0, 0, 0.01)));
    const glow = put(aboard, halo(dot, 0xffd060, 2.2, 0.55), station.x, 0.55, -0.6);
    return { ...station, rope, glow };
  });
  const call = put(aboard, new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 4).rotateX(Math.PI), plain(0xffd060)));
  // How far the rope in hand has come.
  const gauge = (into, colour) => {
    const g = group(into);
    put(g, new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.18), veil(0x140c14, 0.8)));
    const fill = put(g, new THREE.Mesh(new THREE.PlaneGeometry(1, 0.1).translate(0.5, 0, 0), plain(colour)), -0.5, 0, 0.01);
    g.renderOrder = fill.renderOrder = 6;
    return { g, set: (k) => { g.visible = k > 0; fill.scale.x = Math.max(0.001, Math.min(1, k)); } };
  };
  const hauling = gauge(aboard, 0x7be08a);

  const barrels = level.storm.deck.barrels.map(() => put(aboard, made((g) => {
    part(g, turned([[0.001, -0.3], [0.24, -0.28], [0.32, 0], [0.24, 0.28], [0.001, 0.3]], 0).rotateX(Math.PI / 2), 0x8a5430, 0, 0, 0, 0.022);
    for (const z of [-0.16, 0.16]) part(g, ring(0.305, 0.025), IRON, 0, 0, z, 0.008);
    part(g, block(0.5, 0.06, 0.04, 0.02), DARK, 0, 0, 0.31, 0.006);
  })));

  const ravana = cast(aboard, 'ravana', level.start.x, 0, 0);
  const captain = cast(aboard, 'mega', 3.9, 0, -0.9);
  const hands = [cast(aboard, 'sailor', 11.9, 0, -1), cast(aboard, 'sailor', 17, 0, -1)];

  // ---- weather -------------------------------------------------------------------------------
  const DROPS = 420;
  const drops = Array.from({ length: DROPS }, () => ({ x: rand() * 32 - 4, y: rand() * 13, z: rand() * 7 - 4, speed: 11 + rand() * 6 }));
  const streaks = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(DROPS * 6), 3));
  const rain = put(scene, new THREE.LineSegments(streaks, new THREE.LineBasicMaterial({ color: 0x9ac0e0, transparent: true, opacity: 0.45, fog: false })));
  rain.frustumCulled = false;
  // The big wave: a hump that rises behind, then breaks across the deck.
  const hump = put(scene, new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12), veil(0x3a7090, 0.85)), 12, -2, -9);
  const breaker = group(scene);
  for (let i = 0; i < 9; i++) put(breaker, new THREE.Mesh(new THREE.SphereGeometry(0.5 + (i % 3) * 0.22, 14, 8), veil(i % 2 ? 0xd8f0ff : 0x6aa8c8, 0.5)), (i % 3) * 0.7 - 0.7, i * 0.22, (i % 4) * 0.25 - 0.3);

  // ---- Durjaya's fleet -----------------------------------------------------------------------
  const durjaya = fleet.x.map((x, i) => {
    const vessel = group(scene, x, 0, -0.7);
    const rocking = group(vessel);
    put(rocking, made((g) => {
      part(g, plate((p) => {
        p.moveTo(-1.9, 0);
        p.lineTo(1.9, 0);
        p.lineTo(2.2, 0.35);
        p.quadraticCurveTo(1.7, -1.3, 1.1, -1.8);
        p.lineTo(-1.1, -1.8);
        p.quadraticCurveTo(-1.7, -1.3, -2.2, 0.35);
      }, 0.8), 0x553240, 0, -0.3, 0, 0.035);
      part(g, block(3.7, 0.14, 1.7, 0.04), 0x8a6240, 0, -0.3, 0, 0.014);
      part(g, block(3.3, 0.16, 0.12, 0.05), 0xc04838, 0, -0.75, 0.86, 0.012);
      part(g, stroke([[0, -0.3, -0.3], [0, 4.4, -0.3]], [0.11, 0.07]), DARK, 0, 0, 0, 0.018);
    }));
    const at = archer.sails[i].y;
    const sail = put(rocking, made((g) => {
      part(g, block(1.55, 1.45, 0.14, 0.07), CANVAS, 0, 0, 0, 0.026);
      part(g, block(1.57, 0.26, 0.16, 0.05), 0xc04838, 0, 0.12, 0, 0.008);
      for (const y of [0.76, -0.76]) part(g, block(1.75, 0.11, 0.12, 0.05), DARK, 0, y, 0, 0.014);
    }), 0, at, -0.1);
    const pennant = put(rocking, made((g) => part(g, plate((p) => { p.moveTo(0, 0.18); p.lineTo(1.1, 0); p.lineTo(0, -0.18); }, 0.03), 0xf0c050, 0, 0, 0, 0.012)), 0, 4.3, -0.3);
    const chain = put(vessel, made((g) => {
      for (let y = -0.4; y > -2.4; y -= 0.2) part(g, ring(0.09, 0.028), IRON, 0, y, 0, 0.008).rotation.y = (Math.round(y * 5) % 2) * 1.2;
    }), 0, 0, 1);
    // The watch, and what his lantern shows him.
    const watch = cast(rocking, 'soldier', -1.1, -0.23, 0.2);
    const lantern = put(rocking, new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), plain(0xffd060)), -0.62, 0.55, 0.6);
    const shine = put(rocking, halo(dot, 0xffc050, 1.1, 0.6), -0.62, 0.55, 0.65);
    const beam = put(vessel, new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.55, 0.55), new THREE.Vector2(-0.45, 0.55), new THREE.Vector2(1.1, -2), new THREE.Vector2(-1.1, -2)])), veil(0xffd060, 0.3)), 0, 0, 1.15);
    const flames = group(rocking, 0, at, 0.15);
    for (const [dx, dy, size] of [[-0.45, -0.3, 0.8], [0.1, 0.05, 1.15], [0.5, -0.45, 0.7], [-0.1, -0.55, 0.9]]) {
      const flame = put(flames, new THREE.Mesh(new THREE.ConeGeometry(0.2 * size, 0.75 * size, 8), plain(0xff8a20)), dx, dy + 0.3, 0);
      put(flame, new THREE.Mesh(new THREE.ConeGeometry(0.1 * size, 0.42 * size, 8), plain(0xffe080)), 0, -0.1, 0.12);
    }
    put(flames, halo(dot, 0xff7020, 3, 0.55), 0, 0, 0.2);
    return { vessel, rocking, sail, pennant, chain, watch, lantern, shine, beam, flames };
  });
  const chopping = gauge(scene, 0xffb050);

  // Giriba's skiff.
  const skiff = group(scene, 0, -1.7, 1.1);
  put(skiff, made((g) => {
    part(g, plate((p) => {
      p.moveTo(-1.1, 0.15);
      p.lineTo(1.1, 0.15);
      p.quadraticCurveTo(0.8, -0.45, 0, -0.45);
      p.quadraticCurveTo(-0.8, -0.45, -1.1, 0.15);
    }, 0.45), 0x7a5438, 0, 0, 0, 0.028);
  }));
  const giriba = cast(skiff, 'giriba', 0, 0, 0);

  // Mega's prow, seen at dawn from the side, with Darani on it.
  const prow = group(scene);
  put(prow, hull(-2.5, 4, WOOD), 0, 0, -0.1);
  put(prow, boards(-2.5, 4.4));
  const darani = cast(prow, 'darani', archer.from.x, 0, 0.3);
  const mate = cast(prow, 'mega', 2.4, 0, -0.5);
  const axeman = cast(prow, 'giriba', 1.3, 0, -0.6);

  // The arrow, its flame and the sight.
  const arrow = group(scene, 0, 0, 0.5);
  put(arrow, new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.05), plain(0xc9a070)));
  put(arrow, new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 7).rotateZ(-Math.PI / 2), plain(0xffa030)), 0.52, 0, 0);
  put(arrow, halo(dot, 0xff8020, 1, 0.8), 0.5, 0, 0);
  const sight = group(scene, 0, 0, 1.3);
  sight.add(new THREE.Mesh(new THREE.RingGeometry(0.25, 0.32, 32), veil(0xfff1c0, 0.95)), new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), veil(0xfff1c0, 0.95)));
  sight.add(new THREE.Mesh(new THREE.RingGeometry(0.32, 0.37, 32), veil(0x1a1426, 0.9)), new THREE.Mesh(new THREE.RingGeometry(0.21, 0.25, 32), veil(0x1a1426, 0.9)));

  let sunk = 0;
  function update(s, time, dt, speaker = null) {
    const storm = s.storm, night = storm.part === 'night', cut = storm.part === 'cut', fire = storm.part === 'fire';
    const flash = night && (time % 7.3 < 0.09 || (time % 7.3 > 0.18 && time % 7.3 < 0.24));
    scene.background = night ? stormSky : dawnSky;
    front.mesh.position.y = night ? -5.05 : -5.8; // higher in the storm; low enough at dawn to show the skiff
    scene.fog.color.set(night ? 0x22344c : 0xc89080);
    mood(scene, night
      ? { fill: [flash ? 0xffffff : 0x9ab0d8, flash ? 2 : 0.95], sun: [0xbdd0ff, flash ? 1.8 : 0.8], rim: [0x7ac0ff, 1.2] }
      : { fill: [0xffe4d0, 1], sun: [0xffd8a0, 1.15], rim: [0xff9a60, 1.1] });
    swell.update(time * (night ? 2.6 : 1));
    front.update(time * (night ? 2.6 : 1));

    ship.visible = night;
    rain.visible = night;
    skiff.visible = cut;
    prow.visible = fire;
    for (const d of durjaya) d.vessel.visible = !night;

    const lean = night ? tilt(storm) : 0;
    ship.rotation.z = -lean * HEEL;
    ship.position.y = PIVOT.y + (night ? Math.sin(time * 1.9) * 0.12 : 0);

    if (night) {
      const moved = storm.moved;
      ravana.root.position.set(storm.x, storm.y, 0);
      ravana.update(dt, time, {
        moved, airborne: storm.y > 0.01, pushing: storm.gripping, heading: storm.gripping ? Math.PI / 2 + 0.7 : faceAlong(storm.face),
        hurt: Math.min(1, storm.stun), speaking: speaker === 'ravana', unarmed: true,
      });
      captain.update(dt, time, { heading: faceAlong(1), speaking: speaker === 'mega' });
      hands.forEach((h, i) => h.update(dt, time + i, { pushing: Math.sin(time * 2.4 + i * 2) > -0.2, heading: faceAlong(i ? -1 : 1), speaking: speaker === 'sailor' && i === 0, unarmed: true }));
      const called = storm.call?.station;
      stations.forEach((station, i) => {
        station.glow.visible = called === i;
        station.glow.material.opacity = 0.4 + Math.sin(time * 9) * 0.2;
        station.rope.position.x = called === i ? Math.sin(time * 26) * 0.03 : 0;
      });
      call.visible = called !== undefined;
      if (call.visible) call.position.set(stations[called].x, 1.95 + Math.sin(time * 7) * 0.1, -0.5);
      hauling.set(storm.progress);
      hauling.g.position.set(storm.x, storm.y + 1.65, 0.4);
      storm.barrels.forEach((barrel, i) => {
        const mesh = barrels[i];
        mesh.rotation.z -= (barrel.x - (mesh.userData.x ?? barrel.x)) / 0.3;
        mesh.userData.x = barrel.x;
        mesh.position.set(barrel.x, 0.32, 0.15);
      });

      // The rain, slanting with the wind.
      const points = streaks.attributes.position;
      drops.forEach((d, i) => {
        d.y -= d.speed * dt;
        d.x -= 4 * dt;
        if (d.y < -1.5) { d.y += 13; d.x = rand() * 32 - 4; }
        points.setXYZ(i * 2, d.x, d.y, d.z);
        points.setXYZ(i * 2 + 1, d.x + 0.12, d.y + 0.4, d.z);
      });
      points.needsUpdate = true;
    }
    hump.visible = night && warned(storm);
    if (hump.visible) {
      const k = 1 - storm.wave / 1.8;
      hump.scale.set(13, 0.5 + k * 5.5, 3);
    }
    breaker.visible = night && storm.hit > 0;
    if (breaker.visible) {
      const k = 1 - storm.hit / 0.8, from = lean >= 0 ? -1 : 1; // it comes from the high side
      breaker.position.set(12 + from * (11 - k * 22), -0.2 + Math.sin(k * Math.PI) * 0.8, 0.9);
      breaker.scale.setScalar(1.6);
    }

    if (!night) {
      durjaya.forEach((d, i) => {
        const boat = storm.ships[i], burning = fire && (storm.sails[i] > 0 || s.won);
        d.vessel.position.x = boat.x;
        sunk = s.won ? Math.min(2.4, sunk + dt * 0.07) : 0;
        d.vessel.position.y = -sunk;
      d.vessel.position.z = -0.7 - i * 0.14; // hulls run together when tangled, so no two share a face
        d.rocking.rotation.z = Math.sin(time * 1.1 + i * 1.7) * 0.025 + sunk * 0.09 * (i % 2 ? 1 : -1);
        // Pennants lie along the wind, and shiver just before it turns.
        d.pennant.rotation.y = storm.wind > 0 ? 0 : Math.PI;
        d.pennant.rotation.z = turning(storm.t) && cut ? Math.sin(time * 24) * 0.35 : Math.sin(time * 6 + i) * 0.08;
        d.chain.visible = boat.anchored && !s.won;
        const look = cut ? lamp(storm, i) : 0;
        d.watch.root.visible = d.lantern.visible = d.shine.visible = !fire;
        d.watch.update(dt, time + i, { heading: look === 1 ? -Math.PI / 2 : faceAlong(-1), moved: 0 });
        d.lantern.material.color.set(look === 1 ? 0xfff2b0 : look === 'warn' ? (Math.sin(time * 24) > 0 ? 0xffd060 : 0x6a4a20) : 0x8a6428);
        d.shine.material.opacity = look === 1 ? 0.9 : 0.3;
        d.beam.visible = look === 1;
        d.flames.visible = burning;
        if (burning) d.flames.children.forEach((f, k) => f.scale.set(1, 1 + Math.sin(time * 13 + k * 2 + i) * 0.22, 1));
        // A fire about to be beaten out gutters.
        d.flames.scale.setScalar(s.won ? 1.35 : storm.sails[i] < 2 ? 0.45 + storm.sails[i] * 0.27 : 1);
      });
    }

    if (cut) {
      skiff.position.set(storm.x, -1.6 + Math.sin(time * 2.2) * 0.07, 1.1);
      const swing = storm.chop > 0 ? (storm.chop * CHOP * 1.8) % 1 : 0;
      giriba.update(dt, time, { moved: 0, heading: faceAlong(storm.chop > 0 ? -1 : storm.face), action: swing, hurt: Math.min(1, storm.stun), speaking: speaker === 'giriba' });
    }
    chopping.set(cut ? storm.chop : 0);
    chopping.g.position.set(storm.x, 0.35, 1.4);

    if (fire) {
      const drawn = !storm.arrow && !s.won && !storm.nock;
      darani.update(dt, time, { heading: faceAlong(1), action: drawn ? 1 : storm.arrow ? 0.05 : 0, speaking: speaker === 'darani' });
      mate.update(dt, time, { heading: faceAlong(1), speaking: speaker === 'mega' });
      axeman.update(dt, time, { heading: faceAlong(1), speaking: speaker === 'giriba' });
    }
    arrow.visible = fire && Boolean(storm.arrow);
    if (arrow.visible) {
      const { from } = archer, { to } = storm.arrow, k = Math.min(1, storm.arrow.t / FLIGHT);
      const rise = Math.sin(k * Math.PI) * 0.5;
      arrow.position.set(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k + rise, 0.5);
      arrow.rotation.z = Math.atan2(to.y - from.y + Math.cos(k * Math.PI) * 1.6, to.x - from.x);
    }
    sight.visible = fire && !s.won;
    if (sight.visible) {
      const p = sighted(storm);
      sight.position.set(p.x, p.y, 1.3);
      sight.scale.setScalar(storm.nock ? 0.6 : 1);
    }
  }

  const settled = Promise.resolve().then(() => settle(scene, []));
  return { update, ready: settled };
}
