// Horses and the people who ride them: Kambili, the Deva troopers, and the mount under Viraja.
// A rider faces +x, feet at y = 0.
import * as THREE from 'three';
import { INK, WHITE, part, joint, bake, egg, ball, block, ring, flatRing, turned, limb, stroke, bend, eye, lively } from './toon.js';

// Builds a horse on `horse`, standing with its back at about 1.9. Returns the parts that move.
export function buildHorse(horse, { coat, mane, cloth, trim, leather, hoof = 0x3a2a22 }) {
  const barrel = turned([[0.001, -1.0], [0.3, -0.95], [0.46, -0.72], [0.49, -0.45], [0.41, -0.05], [0.44, 0.32], [0.48, 0.6], [0.34, 0.88], [0.001, 0.97]]).rotateZ(-Math.PI / 2).scale(1, 1, 0.92);
  part(horse, barrel, coat, 0, 1.4);

  const neck = joint(horse, 0.68, 1.6);
  part(neck, stroke([[-0.12, -0.16, 0], [0.12, 0.2, 0], [0.34, 0.52, 0], [0.5, 0.68, 0]], [0.34, 0.24, 0.18, 0.15], 0.8), coat);
  const head = joint(neck, 0.48, 0.66);
  part(head, egg(0.21, 0.2, 0.17), coat, 0.01, 0.03);
  part(head, stroke([[0.02, 0.04, 0], [0.2, -0.07, 0], [0.34, -0.2, 0], [0.45, -0.28, 0]], [0.17, 0.14, 0.1, 0.11], 0.85), coat);
  part(head, egg(0.13, 0.11, 0.12), coat, 0.45, -0.28).rotation.z = -0.6;
  part(head, stroke([[0.02, 0.23, 0], [0.19, 0.11, 0], [0.34, -0.04, 0], [0.45, -0.17, 0]], [0.02, 0.075, 0.05, 0.02], 1.2), trim, 0, 0, 0, 0.014);
  part(head, flatRing(0.128, 0.022).rotateZ(-0.6 + Math.PI / 2).scale(1, 1, 0.95), leather, 0.34, -0.19, 0, 0);
  for (const side of [-1, 1]) {
    part(head, stroke([[-0.07, 0.14, side * 0.1], [-0.08, 0.27, side * 0.13], [-0.05, 0.4, side * 0.12]], [0.065, 0.06, 0.005], 0.6), coat, 0, 0, 0, 0.016);
    part(head, ball(0.045), INK, 0.11, 0.07, side * 0.155, 0);
    part(head, ball(0.015), WHITE, 0.135, 0.09, side * 0.19, 0);
    part(head, ball(0.024), INK, 0.54, -0.28, side * 0.075, 0);
    part(head, stroke([[0.34, -0.2, side * 0.115], [0.12, -0.12, side * 0.17], [-0.06, 0.1, side * 0.16]], [0.02, 0.02, 0.02]), leather, 0, 0, 0, 0);
  }
  // Mane: locks that fall from the crest to either side.
  for (let i = 0; i < 7; i++) {
    const t = i / 6, x = -0.22 + t * 0.6, y = 0.14 + t * 0.66, z = i % 2 ? 0.1 : -0.1;
    part(neck, stroke([[x + 0.1, y - 0.03, 0], [x - 0.08, y, z * 0.9], [x - 0.2, y - 0.18, z * 1.9], [x - 0.22, y - 0.34, z * 2.1]], [0.07, 0.09, 0.055, 0.004], 0.7), mane, 0, 0, 0, 0.016);
  }
  part(head, stroke([[-0.08, 0.2, 0], [0.04, 0.27, 0.03], [0.14, 0.18, 0.07]], [0.06, 0.05, 0.004]), mane, 0, 0, 0, 0.014);
  const tail = joint(horse, -0.92, 1.58);
  for (const [z, drop, out] of [[0, 1.0, 0.42], [0.09, 0.84, 0.36], [-0.09, 0.9, 0.3]]) {
    part(tail, stroke([[0, 0, 0], [-0.24, -0.04, z], [-out, -drop * 0.55, z * 1.6], [-out + 0.08, -drop, z]], [0.07, 0.13, 0.11, 0.004], 0.8), mane, 0, 0, 0, 0.018);
  }

  const legs = [[0.55, 0.28], [0.55, -0.28], [-0.55, 0.28], [-0.55, -0.28]].map(([x, z]) => {
    const front = x > 0;
    const hip = joint(horse, x, 1.18, z);
    part(hip, egg(front ? 0.19 : 0.24, 0.32, 0.17), coat, front ? 0.01 : -0.03, 0.08, -z * 0.15);
    part(hip, limb(0.15, 0.085, 0.54), coat);
    const knee = joint(hip, 0, -0.54);
    part(knee, ball(0.095), coat);
    part(knee, limb(0.08, 0.062, 0.5), coat);
    part(knee, ball(0.085), mane, -0.01, -0.47, 0, 0.014);
    part(knee, turned([[0.001, -0.07], [0.135, -0.07], [0.12, -0.02], [0.085, 0.06], [0.001, 0.07]], 0), hoof, 0.02, -0.57);
    return { hip, knee, front };
  });

  part(horse, block(0.86, 0.5, 0.98, 0.2), cloth, -0.02, 1.52);
  part(horse, block(0.9, 0.09, 1.02, 0.04), trim, -0.02, 1.27, 0, 0.012);
  for (let i = -3; i <= 3; i++) for (const side of [-1, 1]) part(horse, ball(0.035), trim, -0.02 + i * 0.12, 1.19, side * 0.5, 0.01);
  part(horse, block(0.58, 0.17, 0.62), leather, -0.02, 1.84);
  for (const [x, lean] of [[-0.31, 0.35], [0.27, -0.35]]) part(horse, egg(0.08, 0.14, 0.24), leather, x, 1.93).rotation.z = lean;
  // The girth has a joint of its own, so that it can be cut.
  const girth = joint(horse, 0.3, 1.4);
  part(girth, ring(0.47, 0.05).rotateY(Math.PI / 2).scale(1, 1.02, 0.94), leather, 0, 0, 0, 0.012);
  part(horse, stroke([[0.62, 1.78, 0.34], [0.98, 1.5, 0.24], [1.08, 1.45, 0], [0.98, 1.5, -0.24], [0.62, 1.78, -0.34]], [0.04, 0.04, 0.04, 0.04, 0.04]), cloth, 0, 0, 0, 0.012);
  part(horse, ball(0.09), trim, 1.11, 1.43);
  return { neck, head, tail, legs, girth };
}

const RIDERS = {
  kambili: {
    horse: { coat: 0x3b3947, mane: 0x1a1820, cloth: 0xc2682f, trim: 0xd2a24a, leather: 0x7a4a2c },
    skin: 0xa9693f, hair: 0x221d22, garb: 0x6b3f28, garbTrim: 0xc59a6a, boot: 0x5a331f, armour: 0xb9bec8,
    beard: true, topKnot: true, weapon: 'hammer',
  },
  trooper: {
    horse: { coat: 0x7a5238, mane: 0x2e1f18, cloth: 0x46587a, trim: 0x8d97a8, leather: 0x4b3a34 },
    skin: 0xb98260, hair: 0x221b1c, garb: 0x46587a, garbTrim: 0x8d97a8, boot: 0x4b3a34, armour: 0x8d97a8,
    helmet: true, plume: 0xd3782c, weapon: 'sabre',
  },
};

export function createRider(name) {
  const look = RIDERS[name];
  const root = new THREE.Group();
  const turner = joint(root);
  const steed = joint(turner);
  const { neck, tail, legs } = buildHorse(steed, look.horse);

  const man = joint(steed, -0.02, 1.92);
  for (const side of [-1, 1]) {
    part(man, stroke([[-0.08, 0.08, side * 0.2], [0.18, 0.08, side * 0.46], [0.45, 0.0, side * 0.54]], [0.14, 0.14, 0.11]), look.garb);
    part(man, limb(0.12, 0.09, 0.52), look.boot, 0.44, 0.02, side * 0.54);
    part(man, flatRing(0.115, 0.028), look.garbTrim, 0.44, -0.04, side * 0.54, 0.01);
    part(man, block(0.32, 0.14, 0.18), look.boot, 0.52, -0.54, side * 0.54);
  }
  part(man, turned([[0.001, -0.02], [0.27, 0.02], [0.24, 0.22], [0.34, 0.46], [0.35, 0.62], [0.22, 0.78], [0.001, 0.82]]).scale(1, 1, 1.14), look.skin);
  part(man, turned([[0.001, -0.03], [0.29, 0.01], [0.26, 0.22], [0.31, 0.38], [0.2, 0.4]], 0).scale(1, 1, 1.15), look.garb);
  part(man, flatRing(0.27, 0.05).scale(1, 1, 1.14), look.boot, 0, 0.12, 0, 0.012);
  part(man, block(0.07, 0.13, 0.15), look.garbTrim, 0.3, 0.12, 0, 0.012);
  for (const side of [-1, 1]) {
    for (const [y, r] of [[0.76, 0.2], [0.68, 0.22], [0.6, 0.19]]) part(man, egg(r, 0.075, r), look.armour, 0, y, side * 0.4);
    part(man, stroke([[0.04, 0.8, side * 0.26], [0.32, 0.58, side * 0.06], [0.28, 0.3, -side * 0.18]], [0.04, 0.04, 0.04]), look.garbTrim, 0, 0, 0, 0.01);
  }

  const face = joint(man, 0.03, 1.02);
  part(face, limb(0.12, 0.12, 0.1), look.skin, -0.02, -0.14);
  part(face, egg(0.27, 0.28, 0.26), look.skin);
  part(face, egg(0.075, 0.06, 0.065), look.skin, 0.27, -0.035, 0, 0.012);
  for (const side of [-1, 1]) {
    eye(face, 0.232, 0.05, side * 0.1, side, 0.052, look.hair);
    part(face, egg(0.055, 0.085, 0.04), look.skin, -0.02, -0.01, side * 0.255, 0.012);
  }
  if (look.beard) {
    part(face, bend(egg(0.2, 0.2, 0.22).translate(0.07, -0.19, 0), (p) => { if (p.y < -0.26) p.x += (-0.26 - p.y) * 0.4; }), look.hair);
    part(face, stroke([[0.26, -0.11, -0.11], [0.3, -0.09, 0], [0.26, -0.11, 0.11]], [0.004, 0.04, 0.004]), look.hair, 0, 0, 0, 0);
    part(face, stroke([[0.285, -0.14, -0.08], [0.3, -0.175, 0], [0.285, -0.14, 0.08]], [0.008, 0.026, 0.008]), WHITE, 0, 0, 0, 0.008);
  }
  const alive = lively(face, look.skin, { x: 0.232, y: 0.05, z: 0.1, size: 0.052 }, { x: look.beard ? 0.31 : 0.265, y: look.beard ? -0.15 : -0.11, size: 0.055 }, name.length);
  if (look.topKnot) {
    part(face, bend(egg(0.285, 0.28, 0.28), (p) => { if (p.x > 0.05 && p.y < 0.14) p.x = 0.05; }), look.hair, -0.04, 0.05);
    part(face, egg(0.14, 0.13, 0.14), look.hair, -0.05, 0.36);
    part(face, flatRing(0.1, 0.035), 0x8a2f22, -0.05, 0.28, 0, 0.01);
  }
  if (look.helmet) {
    part(face, new THREE.SphereGeometry(0.31, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.46), look.armour, -0.01, 0.06, 0, 0.022, THREE.DoubleSide);
    part(face, flatRing(0.305, 0.035), look.garbTrim, -0.01, 0.1, 0, 0.012);
    part(face, stroke([[-0.01, 0.36, 0], [-0.08, 0.6, 0], [-0.3, 0.62, 0], [-0.46, 0.42, 0]], [0.04, 0.11, 0.08, 0.004], 0.7), look.plume, 0, 0, 0, 0.018);
  }

  const arm = (side) => {
    const shoulder = joint(man, 0, 0.66, side * 0.45);
    part(shoulder, limb(0.14, 0.1, 0.4), look.skin);
    part(shoulder, flatRing(0.125, 0.03), look.armour, 0, -0.22, 0, 0.01);
    if (name === 'kambili') part(shoulder, flatRing(0.135, 0.02), look.garbTrim, 0, -0.14, 0, 0.008);
    const elbow = joint(shoulder, 0, -0.4);
    part(elbow, limb(0.11, 0.08, 0.34), look.skin);
    part(elbow, limb(0.11, 0.095, 0.18), look.boot, 0, -0.14);
    part(elbow, egg(0.105, 0.11, 0.095), look.skin, 0, -0.43);
    return { shoulder, elbow, hand: joint(elbow, 0, -0.42) };
  };
  const swing = arm(1), rein = arm(-1);
  // Held upright in the hand, so that it rests over the shoulder.
  const weapon = joint(swing.hand);
  if (look.weapon === 'hammer') {
    part(weapon, stroke([[0, -0.14, 0], [0, 0.4, 0], [0, 0.82, 0]], [0.048, 0.048, 0.048]), 0x8a5a34);
    part(weapon, block(0.56, 0.32, 0.32, 0.07), 0x8a919e, 0, 0.9);
    for (const x of [-0.2, 0.2]) part(weapon, block(0.07, 0.35, 0.35, 0.03), 0x565c66, x, 0.9, 0, 0.012);
  } else {
    part(weapon, stroke([[0, 0.06, 0], [0.01, 0.5, 0], [0.1, 0.86, 0], [0.26, 1.02, 0]], [0.055, 0.06, 0.04, 0.004], 0.35), 0xdfe4ec, 0, 0, 0, 0.016);
    part(weapon, block(0.26, 0.06, 0.1), 0xd2a24a, 0, 0.06);
    part(weapon, limb(0.035, 0.035, 0.14), 0x4a2016, 0, 0.03, 0, 0.012);
  }
  turner.scale.setScalar(0.62);
  bake(root);

  let phase = 0, heading = null, aloft = false, squash = 0;
  const turn = (object, angle, ease) => { object.rotation.z += (angle - object.rotation.z) * ease; };

  // pose: { moved, airborne, charging, action (0 to 1), reeling, facing, heading }
  function update(dt, time, { moved = 0, airborne = false, charging = false, action = 0, reeling = false, facing = 1, heading: to, speaking = false }) {
    if (aloft && !airborne) squash = 1;
    aloft = airborne;
    squash *= Math.exp(-dt * 11);
    steed.scale.y = 1 - squash * 0.1;
    alive(time, speaking);
    face.rotation.y = moved > 0.002 || speaking ? 0 : Math.sin(time * 0.43) ** 5 * 0.4;
    const ease = 1 - Math.exp(-dt * 16);
    const walking = moved > 0.002;
    phase += moved * (charging ? 2.4 : 4);
    const goal = to ?? (facing >= 0 ? -0.45 : Math.PI + 0.45);
    if (heading === null) heading = goal;
    heading += Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading)) * (1 - Math.exp(-dt * 10));
    turner.rotation.y = heading;
    legs.forEach((l, i) => {
      const step = Math.sin(phase + (charging ? (l.front ? Math.PI : 0) + (i % 2 ? 0.5 : 0) : i * Math.PI * 0.5));
      let hip = walking ? step * (charging ? 0.75 : 0.34) : 0;
      let knee = walking ? -Math.max(0, Math.cos(phase + i)) * (l.front ? 0.9 : -0.5) : 0;
      if (airborne) { hip = l.front ? 1 : -0.7; knee = l.front ? -1.7 : -0.5; }
      turn(l.hip, hip, ease);
      turn(l.knee, knee, ease);
    });
    steed.position.y = walking ? Math.abs(Math.sin(phase)) * (charging ? 0.1 : 0.04) : Math.sin(time * 2) * 0.01;
    turn(neck, Math.sin(time * 1.6) * 0.04 + (charging ? -0.25 : walking ? Math.sin(phase * 2) * 0.05 : 0), ease);
    tail.rotation.x = Math.sin(time * 2.2) * 0.14;
    tail.rotation.z = walking ? -0.3 : 0;
    turn(man, reeling ? 0.32 + Math.sin(time * 9) * 0.14 : charging ? -0.22 : walking ? -0.08 + Math.sin(phase * 2) * 0.05 : 0, ease);
    // Weapon over the shoulder at rest, swung out and down to strike.
    // A blow on foot is wound up over the head and brought down in front.
    const blow = !reeling && !charging && action > 0, up = Math.min(1, Math.max(0, (action - 0.6) / 0.4));
    const shoulder = reeling ? -0.9 : charging ? 1.9 : blow ? 0.8 + up * 1.9 : 0.35;
    const elbow = reeling ? 0.4 : charging ? 0.35 : blow ? 0.35 : 2.1;
    const quick = blow ? Math.min(1, ease * 2) : ease;
    turn(swing.shoulder, shoulder, quick);
    turn(swing.elbow, elbow, quick);
    turn(weapon, reeling ? 0.6 : charging ? -3.4 : blow ? -2 + up * 2.6 - shoulder - elbow : -2.2, quick);
    turn(rein.shoulder, 0.55, ease);
    turn(rein.elbow, 1.0, ease);
  }

  return { root, update };
}
