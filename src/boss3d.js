// The bosses as solid figures. Unlike the flat crew they are real 3D, so the tilted boss camera shows
// their sides. They are cel shaded and inked to sit with the drawn cut-outs. They face +x.
// Units are world units, feet at y = 0.
import * as THREE from 'three';
import { part, joint, bake, shadow, egg, ball, block, ring, flatRing, turned, limb, stroke, bend, shaggy, plate, eye, lively, v } from './toon.js';
import { buildHorse } from './riders3d.js';

const C = {
  coat: 0xe4ded0, mane: 0x9a9284, hoof: 0x3a2a22, cloth: 0x9c2f3c, leather: 0x66391f, gold: 0xe6b54c,
  steel: 0xdfe6f0, skin: 0xc58b64, hair: 0x2a2024, tunic: 0x7a2f3e, legs: 0x46618a, plume: 0xee8a26, cape: 0xf3ebdc, ink: 0x2a1a17,
  white: 0xfaf4e8,
};

export function createBoss3D() {
  const root = new THREE.Group();
  const mount = joint(root, -0.55, 1.18, 0); // pivots about the hind legs, so he can rear
  const horse = joint(mount, 0.55, -1.18, 0);

  const { neck, tail, legs, girth } = buildHorse(horse, { coat: C.coat, mane: C.mane, cloth: C.cloth, trim: C.gold, leather: C.leather, hoof: C.hoof });

  // ---- rider --------------------------------------------------------------------
  const rider = joint(horse, -0.02, 1.92);
  for (const side of [-1, 1]) {
    part(rider, stroke([[-0.08, 0.08, side * 0.2], [0.18, 0.08, side * 0.46], [0.45, 0.0, side * 0.54]], [0.13, 0.13, 0.1]), C.legs);
    part(rider, limb(0.11, 0.08, 0.52), C.leather, 0.44, 0.02, side * 0.54);
    part(rider, flatRing(0.105, 0.028), C.gold, 0.44, -0.04, side * 0.54, 0.01);
    part(rider, block(0.32, 0.14, 0.18), C.leather, 0.52, -0.54, side * 0.54);
  }
  part(rider, turned([[0.001, -0.02], [0.25, 0.02], [0.21, 0.2], [0.27, 0.42], [0.29, 0.58], [0.19, 0.73], [0.001, 0.77]]).scale(1, 1, 1.14), C.tunic);
  part(rider, turned([[0.24, 0.28], [0.3, 0.42], [0.325, 0.56], [0.27, 0.68], [0.16, 0.74]]).scale(1, 1, 1.14), C.gold, 0.012, 0, 0, 0.018);
  part(rider, ball(0.085), C.cloth, 0.33, 0.52, 0, 0.012);
  part(rider, flatRing(0.225, 0.04).scale(1, 1, 1.14), C.leather, 0, 0.18, 0, 0.012);
  part(rider, block(0.06, 0.11, 0.13), C.gold, 0.25, 0.18, 0, 0.012);
  for (const side of [-1, 1]) {
    part(rider, egg(0.19, 0.14, 0.18), C.gold, 0, 0.68, side * 0.35);
    part(rider, flatRing(0.15, 0.022), C.cloth, 0, 0.62, side * 0.37, 0);
  }

  // The cape hangs in folds and flares toward the hem.
  const cape = joint(rider, -0.26, 0.68);
  const cloth = bend(block(0.05, 0.98, 0.68, 0.02).translate(0, -0.47, 0), (p) => {
    const down = Math.min(1, Math.max(0, -p.y));
    p.x += p.z * p.z * 1.3 + Math.sin(p.z * 17) * 0.05 * down - down * down * 0.42;
    p.z *= 1 + down * 0.45;
  });
  part(cape, cloth, C.cape);
  for (const side of [-1, 1]) part(cape, ball(0.055), C.gold, 0.06, -0.01, side * 0.3, 0.012);

  const face = joint(rider, 0.03, 0.96);
  part(face, limb(0.1, 0.1, 0.1), C.skin, -0.02, -0.12);
  part(face, egg(0.23, 0.24, 0.22), C.skin);
  part(face, egg(0.06, 0.05, 0.05), C.skin, 0.23, -0.035, 0, 0.01);
  for (const side of [-1, 1]) {
    eye(face, 0.198, 0.04, side * 0.085, side, 0.042, C.hair);
    part(face, egg(0.05, 0.075, 0.035), C.skin, -0.02, -0.01, side * 0.215, 0.012);
    part(face, stroke([[0.245, -0.075, 0], [0.22, -0.095, side * 0.09], [0.16, -0.14, side * 0.15]], [0.032, 0.026, 0.004]), C.hair, 0, 0, 0, 0);
  }
  const alive = lively(face, C.skin, { x: 0.198, y: 0.04, z: 0.085, size: 0.042 }, null, 2);
  part(face, bend(egg(0.16, 0.17, 0.17).translate(0.07, -0.17, 0), (p) => { if (p.y < -0.22) p.x += (-0.22 - p.y) * 0.5; }), C.hair);
  part(face, new THREE.SphereGeometry(0.262, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), C.gold, -0.01, 0.055, 0, 0.022, THREE.DoubleSide);
  part(face, flatRing(0.258, 0.032), C.gold, -0.01, 0.088, 0, 0.012);
  part(face, ball(0.035), C.cloth, 0.265, 0.095, 0, 0.01);
  part(face, turned([[0.085, 0], [0.04, 0.05], [0.03, 0.12], [0.05, 0.15], [0.001, 0.2]], 0), C.gold, -0.01, 0.3, 0, 0.014);
  part(face, stroke([[-0.01, 0.46, 0], [-0.06, 0.68, 0], [-0.26, 0.72, 0], [-0.46, 0.52, 0]], [0.035, 0.11, 0.09, 0.004], 0.7), C.plume, 0, 0, 0, 0.018);

  const arm = (side) => {
    const shoulder = joint(rider, 0, 0.64, side * 0.38);
    part(shoulder, limb(0.11, 0.085, 0.38), C.tunic);
    const elbow = joint(shoulder, 0, -0.38);
    part(elbow, limb(0.088, 0.066, 0.34), C.gold);
    part(elbow, flatRing(0.082, 0.022), C.leather, 0, -0.06, 0, 0);
    part(elbow, flatRing(0.07, 0.022), C.leather, 0, -0.3, 0, 0);
    part(elbow, egg(0.085, 0.095, 0.075), C.skin, 0, -0.42);
    return { shoulder, elbow, hand: joint(elbow, 0, -0.4) };
  };
  const sword = arm(1), rein = arm(-1);
  // A curved sabre, edge forward.
  part(sword.hand, plate((s) => {
    s.moveTo(-0.045, -0.1);
    s.quadraticCurveTo(-0.04, -0.7, 0.16, -1.12);
    s.quadraticCurveTo(0.17, -0.7, 0.07, -0.1);
  }, 0.024), C.steel, 0, 0, 0, 0.016);
  part(sword.hand, block(0.3, 0.055, 0.11), C.gold, 0.01, -0.08);
  part(sword.hand, limb(0.035, 0.035, 0.16), C.leather, 0, 0.1, 0, 0.012);
  part(sword.hand, ball(0.055), C.gold, 0, 0.11);

  root.scale.setScalar(1.3);
  const ground = shadow(root, 1.15, 0.55);
  bake(root);

  const turn = (object, axis, angle, ease) => { object.rotation[axis] += (angle - object.rotation[axis]) * ease; };
  let gone = 0;

  // state: { intent ('sabre', 'trample', 'rally' or null), doing (his action), progress (0 to 1),
  //          hit (0 to 1, fading), reared, shaken, down }
  function update(dt, time, { intent = null, doing = null, progress = 0, hit = 0, reared = false, shaken = false, down = false, walk = null }) {
    if (!down) alive(time);
    const ease = 1 - Math.exp(-dt * 10);
    gone = down ? gone + dt : 0;
    ground.visible = gone < 1;
    const rearing = reared || (doing === 'trample' && progress < 0.6);
    const striking = doing === 'sabre' || doing === 'trample';
    const swinging = striking && progress > 0.47 && progress < 0.85;

    // How high he holds the sabre tells the party what is coming.
    let reach = 0.5, bent = 1.2;
    if (intent === 'sabre') { reach = 1.6; bent = 1.0; }
    if (intent === 'trample') { reach = 2.95; bent = 0.15; }
    if (striking) { reach = swinging ? 0.6 : progress < 0.5 ? 2.9 : 0.8; bent = swinging ? 0.1 : 0.4; }
    if (down) { reach = 0.2; bent = 0.2; }
    turn(sword.shoulder, 'z', reach, striking ? Math.min(1, ease * 2) : ease);
    turn(sword.elbow, 'z', bent, ease);
    turn(rein.shoulder, 'z', intent === 'rally' || doing === 'rally' ? 2.7 : 0.7, ease);
    turn(rein.elbow, 'z', intent === 'rally' || doing === 'rally' ? 0.2 : 1.1, ease);

    turn(mount, 'z', rearing ? 0.55 + Math.sin(time * 9) * 0.06 : 0, ease);
    legs.forEach((l, i) => {
      const paw = rearing && l.front;
      const gallop = walk === null || rearing ? null : walk + (l.front ? Math.PI : 0) + (i % 2) * 0.5;
      turn(l.hip, 'z', paw ? 0.9 + Math.sin(time * 11 + i * 2) * 0.35 : rearing ? -0.55 : down ? Math.sin(time * 14 + i * 1.7) * 0.6 : gallop === null ? 0 : Math.sin(gallop) * 0.55, gallop === null ? ease : 0.6);
      turn(l.knee, 'z', paw ? -1.5 : gallop === null ? 0 : -Math.max(0, Math.cos(gallop)) * (l.front ? 0.9 : -0.5), gallop === null ? ease : 0.6);
    });
    turn(neck, 'z', Math.sin(time * 1.6) * 0.05 + (rearing ? -0.2 : 0), ease);
    tail.rotation.x = Math.sin(time * 2.2) * 0.14;
    cape.rotation.z = Math.sin(time * 1.9) * 0.06;
    girth.visible = !shaken && !down;

    // The strike is a lunge toward the party, a blow taken is a shudder.
    horse.position.x = 0.55 + (swinging ? Math.sin((progress - 0.47) / 0.38 * Math.PI) * 0.45 : 0) + Math.sin(time * 40) * 0.07 * hit;

    if (down) {
      // He goes off the side and lands flat; the horse bolts without him.
      if (rider.parent !== root) root.add(rider);
      const t = Math.min(1, gone / 0.7);
      rider.position.set(-0.02 - t * 0.4, 1.92 - 1.6 * t * t, t * 1.3);
      rider.rotation.set(t * 0.15, 0, t * 1.5); // onto his back, the cloak under him
      mount.position.x = -0.55 + Math.max(0, gone - 0.5) * 5;
      mount.visible = gone < 2.2;
    } else {
      if (rider.parent !== horse) horse.add(rider);
      rider.position.set(-0.02, 1.92, 0);
      mount.position.x = -0.55;
      mount.visible = true;
      turn(rider, 'x', shaken ? 0.45 + Math.sin(time * 7) * 0.12 : 0, ease);
      turn(rider, 'z', shaken ? 0.3 : striking ? -0.2 : 0, ease);
      turn(rider, 'y', 0, ease);
    }
  }

  return { root, update };
}

const turnTo = (object, axis, angle, ease) => { object.rotation[axis] += (angle - object.rotation[axis]) * ease; };

// Giriba on foot: a giant under a fur mantle, with a double axe and his bow across his back.
export function createGiriba3D({ shadows = true } = {}) {
  const root = new THREE.Group();
  const body = joint(root);
  const skin = 0x9a5f3a, hair = 0x2b2220, fur = 0xaba598, hide = 0x6b4a34, leather = 0x452d1f, iron = 0x99a2b0, wrap = 0x8e2f2a;
  const legs = [-1, 1].map((side) => {
    const hip = joint(body, 0, 1.15, side * 0.26);
    part(hip, limb(0.23, 0.15, 0.58), hide);
    const knee = joint(hip, 0, -0.58);
    part(knee, limb(0.15, 0.11, 0.46), skin);
    part(knee, limb(0.14, 0.14, 0.14), leather, 0, -0.32);
    part(knee, shaggy(0.13).scale(1.1, 0.55, 1.1), fur, 0, -0.27, 0, 0.014);
    part(knee, block(0.48, 0.17, 0.28), leather, 0.11, -0.5);
    return { hip, knee, side };
  });
  // Kilt of hide, ragged at the hem, under a broad belt.
  part(body, bend(turned([[0.001, 0.98], [0.5, 0.98], [0.47, 1.16], [0.38, 1.36], [0.001, 1.38]], 0), (p) => {
    if (p.y < 1.05 && Math.hypot(p.x, p.z) > 0.3) p.y -= 0.09 * Math.abs(Math.sin(Math.atan2(p.z, p.x) * 7));
  }), hide);
  part(body, flatRing(0.385, 0.075), leather, 0, 1.34);
  part(body, egg(0.06, 0.13, 0.13), C.gold, 0.45, 1.33);

  const chest = joint(body, 0, 1.34);
  part(chest, turned([[0.001, -0.02], [0.33, 0.02], [0.33, 0.2], [0.45, 0.5], [0.52, 0.68], [0.38, 0.86], [0.001, 0.94]]).scale(0.92, 1, 1.12), skin);
  part(chest, stroke([[0.02, 0.9, 0.46], [0.42, 0.72, 0.3], [0.54, 0.46, 0.04], [0.42, 0.2, -0.2], [0.12, 0.05, -0.38]], [0.055, 0.055, 0.055, 0.055, 0.055]), leather, 0, 0, 0, 0.012);
  part(chest, ball(0.085), C.gold, 0.56, 0.46, 0.04, 0.012);
  // The mantle: tufts over the shoulders and down the back.
  for (const [x, y, z, r] of [[-0.18, 0.84, 0, 0.4], [-0.08, 0.8, 0.44, 0.29], [-0.08, 0.8, -0.44, 0.29], [-0.34, 0.56, 0.24, 0.26], [-0.34, 0.56, -0.24, 0.26], [-0.38, 0.32, 0, 0.24]]) {
    part(chest, shaggy(r), fur, x, y, z);
  }

  const head = joint(chest, 0.1, 1.16);
  part(head, limb(0.16, 0.16, 0.16), skin, -0.04, -0.08);
  part(head, egg(0.25, 0.27, 0.25), skin);
  part(head, egg(0.08, 0.07, 0.075), skin, 0.25, -0.02, 0, 0.012);
  const alive = lively(head, skin, { x: 0.215, y: 0.07, z: 0.1, size: 0.046 }, { x: 0.255, y: -0.13, size: 0.06 }, 4);
  for (const side of [-1, 1]) {
    eye(head, 0.215, 0.07, side * 0.1, side, 0.046, hair);
    part(head, egg(0.05, 0.08, 0.04), skin, -0.02, 0, side * 0.245, 0.012);
    part(head, stroke([[0.28, -0.07, 0], [0.26, -0.11, side * 0.13], [0.2, -0.24, side * 0.2]], [0.05, 0.04, 0.004]), hair, 0, 0, 0, 0.012);
    part(head, stroke([[0.16, -0.3, side * 0.09], [0.24, -0.46, side * 0.1], [0.22, -0.6, side * 0.06]], [0.08, 0.06, 0.004]), hair, 0, 0, 0, 0.014);
  }
  part(head, shaggy(0.19).scale(0.95, 1.1, 1.15), hair, 0.07, -0.24);
  part(head, bend(egg(0.27, 0.27, 0.285), (p) => { p.multiplyScalar(1 + 0.05 * Math.abs(Math.sin(p.z * 34))); }), hair, -0.085, 0.075);
  part(head, flatRing(0.262, 0.032).rotateZ(0.12), wrap, -0.025, 0.155, 0, 0.012);
  part(head, stroke([[-0.14, 0.26, 0], [-0.34, 0.34, 0], [-0.46, 0.16, 0], [-0.44, -0.16, 0]], [0.08, 0.13, 0.1, 0.004]), hair);
  part(head, flatRing(0.09, 0.035).rotateZ(0.9), wrap, -0.22, 0.31, 0, 0.01);
  for (const side of [-1, 1]) part(head, stroke([[-0.04, 0.12, side * 0.25], [-0.12, -0.12, side * 0.27], [-0.1, -0.36, side * 0.22]], [0.09, 0.08, 0.004]), hair, 0, 0, 0, 0.014);

  const arm = (side) => {
    const shoulder = joint(chest, 0, 0.72, side * 0.56);
    part(shoulder, ball(0.21), skin, 0, -0.02);
    part(shoulder, limb(0.17, 0.12, 0.5), skin);
    part(shoulder, flatRing(0.15, 0.032), wrap, 0, -0.27, 0, 0.012);
    const elbow = joint(shoulder, 0, -0.5);
    part(elbow, limb(0.14, 0.1, 0.46), skin);
    part(elbow, limb(0.14, 0.12, 0.22), leather, 0, -0.18);
    for (const y of [-0.17, -0.4]) part(elbow, flatRing(y < -0.3 ? 0.12 : 0.14, 0.022), C.gold, 0, y, 0, 0);
    part(elbow, egg(0.14, 0.14, 0.13), skin, 0, -0.54);
    part(elbow, egg(0.06, 0.09, 0.05), skin, 0.11, -0.52, -side * 0.04, 0.012);
    return { shoulder, elbow, hand: joint(elbow, 0, -0.52) };
  };
  const axeArm = arm(1), other = arm(-1);
  const axe = joint(axeArm.hand);
  part(axe, limb(0.05, 0.055, 1.5), leather, 0, 0.3);
  for (const y of [0.22, -0.2, -0.72]) part(axe, flatRing(0.056, 0.022), wrap, 0, y, 0, 0);
  part(axe, turned([[0.001, -0.2], [0.075, -0.16], [0.075, 0.16], [0.001, 0.2]], 0), C.gold, 0, -1.05);
  part(axe, turned([[0.05, 0], [0.001, 0.2]], 0), iron, 0, -0.86, 0, 0.012).rotation.x = Math.PI;
  for (const turnRound of [0, Math.PI]) {
    part(axe, plate((s) => {
      s.moveTo(0.05, 0.09);
      s.quadraticCurveTo(0.22, 0.12, 0.34, 0.34);
      s.quadraticCurveTo(0.56, 0, 0.34, -0.34);
      s.quadraticCurveTo(0.22, -0.12, 0.05, -0.09);
    }, 0.05).rotateY(turnRound), iron, 0, -1.05, 0, 0.018);
  }
  // The bow across his back.
  part(chest, stroke([[-0.5, 1.22, -0.62], [-0.64, 1.0, -0.56], [-0.62, 0.5, -0.1], [-0.6, 0.02, 0.38], [-0.46, -0.16, 0.5]], [0.012, 0.045, 0.06, 0.045, 0.012]), leather, 0, 0, 0, 0.014);
  part(chest, stroke([[-0.5, 1.22, -0.62], [-0.49, 0.53, -0.06], [-0.46, -0.16, 0.5]], [0.008, 0.008, 0.008]), C.white, 0, 0, 0, 0);
  root.scale.setScalar(1.35);
  if (shadows) shadow(root, 0.75, 0.6);
  bake(root);

  function update(dt, time, { intent = null, doing = null, progress = 0, hit = 0, down = false, walk = null, speaking = false }) {
    alive(time, speaking);
    const ease = 1 - Math.exp(-dt * 10);
    const act = doing ?? intent;
    const struck = doing && progress > 0.47; // the axe is down when the blow lands
    let reach = 0.45, bent = 1.1, twist = 0, lean = 0;
    if (act === 'sweep') { reach = 1.45; bent = 0.3; twist = struck ? 0.7 : -0.55; }
    if (act === 'overhead') { reach = struck ? 0.9 : 3.0; bent = struck ? 0.2 : 0.3; lean = struck ? -0.4 : 0.1; }
    if (act === 'lean') { reach = 0.75; bent = 0.35; lean = -0.35; }
    if (down) { reach = 0.6; bent = 0.3; lean = -0.45; }
    const quick = struck ? Math.min(1, ease * 2.4) : ease;
    turnTo(axeArm.shoulder, 'z', reach, quick);
    turnTo(axeArm.elbow, 'z', bent, ease);
    turnTo(other.shoulder, 'z', act === 'overhead' && !struck ? 2.7 : act === 'lean' || down ? 0.7 : 0.25, ease);
    turnTo(other.elbow, 'z', act === 'lean' || down ? 0.4 : 0.5, ease);
    turnTo(chest, 'y', twist, quick);
    turnTo(chest, 'z', lean, ease);
    legs.forEach((l) => {
      const step = walk === null ? null : Math.sin(walk) * l.side;
      turnTo(l.hip, 'z', down ? (l.side > 0 ? 1.4 : -0.3) : step === null ? l.side * 0.14 : step * 0.55, ease);
      turnTo(l.knee, 'z', down ? -1.5 : step === null ? -0.05 : -0.1 - Math.max(0, Math.cos(walk) * l.side) * 0.8, ease);
    });
    body.position.y += ((down ? -0.42 : 0) - body.position.y) * ease;
    chest.scale.y = 1 + Math.sin(time * (act === 'lean' || down ? 4.5 : 1.8)) * 0.012;
    body.position.x = Math.sin(time * 40) * 0.07 * hit;
  }

  return { root, update };
}

// Kadira: a thin man in dark cloth and feathers, behind the drum that raises the dead.
export function createKadira3D() {
  const root = new THREE.Group();
  const man = joint(root, -0.35);
  const skin = 0x8f7c60, robe = 0x3a2b48, trim = 0x8c4a85, bone = 0xe6ddc4, wood = 0x8a522c, hide = 0xd8bf8e, ember = 0xb4f59a;
  const glow = new THREE.MeshBasicMaterial({ color: ember });
  // The robe falls in folds to a torn hem.
  part(man, bend(turned([[0.001, 0.02], [0.68, 0.03], [0.55, 0.4], [0.36, 0.95], [0.24, 1.45], [0.2, 1.6], [0.001, 1.62]], 3), (p) => {
    const down = Math.max(0, 1 - p.y / 1.5), a = Math.atan2(p.z, p.x), fold = 1 + Math.sin(a * 11) * 0.11 * down;
    p.x *= fold;
    p.z *= fold;
    if (p.y < 0.2) p.y += Math.max(0, Math.sin(a * 11 + 1.6)) * 0.09;
  }), robe);
  part(man, turned([[0.001, 1.45], [0.22, 1.5], [0.24, 1.72], [0.31, 1.9], [0.2, 2.05], [0.001, 2.08]]).scale(0.9, 1, 1.1), robe);
  part(man, stroke([[0.08, 2.0, 0.27], [0.3, 1.7, 0.08], [0.31, 1.42, -0.12], [0.36, 1.05, -0.2], [0.5, 0.62, -0.22]], [0.07, 0.07, 0.07, 0.07, 0.03], 1.4), trim, 0, 0, 0, 0.014);
  part(man, flatRing(0.245, 0.045), C.leather, 0, 1.48, 0, 0.012);
  for (const z of [-0.14, 0.06, 0.2]) {
    part(man, stroke([[0.25, 1.46, z], [0.31, 1.24, z]], [0.01, 0.01]), C.leather, 0, 0, 0, 0);
    part(man, egg(0.055, 0.07, 0.055), bone, 0.32, 1.19, z, 0.012);
  }
  // A collar of crow feathers and a string of teeth.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
    part(man, stroke([[x * 0.16, 2.04, z * 0.18], [x * 0.33, 1.96, z * 0.38], [x * 0.4, 1.74, z * 0.47]], [0.05, 0.085, 0.004], 0.6), i % 2 ? trim : robe, 0, 0, 0, 0.012);
  }
  for (let i = -3; i <= 3; i++) part(man, turned([[0.001, -0.09], [0.028, 0], [0.001, 0.02]], 0), bone, 0.3 - Math.abs(i) * 0.02, 1.86 + Math.abs(i) * 0.025, i * 0.065, 0.008);

  const head = joint(man, 0.05, 2.3);
  part(head, limb(0.07, 0.07, 0.2), skin, -0.02, -0.08);
  part(head, egg(0.21, 0.24, 0.2), skin);
  // A bone mask over the upper face, with eyes that burn.
  part(head, new THREE.SphereGeometry(0.232, 32, 16, Math.PI * 0.62, Math.PI * 0.76, Math.PI * 0.2, Math.PI * 0.38), bone, 0, 0.005, 0, 0.012, THREE.DoubleSide);
  for (const side of [-1, 1]) {
    part(head, egg(0.03, 0.06, 0.065), C.ink, 0.208, 0.035, side * 0.085, 0).rotation.x = side * 0.35;
    const spark = new THREE.Mesh(ball(0.03), glow);
    spark.position.set(0.235, 0.028, side * 0.083);
    head.add(spark);
    part(head, stroke([[-0.02, 0.17, side * 0.13], [-0.04, 0.34, side * 0.3], [0.05, 0.55, side * 0.36], [0.2, 0.66, side * 0.27]], [0.07, 0.055, 0.035, 0.004]), bone, 0, 0, 0, 0.016);
  }
  part(head, stroke([[0.2, -0.11, -0.08], [0.23, -0.13, 0], [0.2, -0.11, 0.08]], [0.004, 0.016, 0.004]), C.ink, 0, 0, 0, 0);
  part(head, stroke([[0.13, -0.17, 0], [0.19, -0.3, 0], [0.17, -0.42, 0]], [0.06, 0.04, 0.004]), C.hair, 0, 0, 0, 0.012);
  part(head, egg(0.21, 0.2, 0.215), C.hair, -0.06, 0.04);
  for (let i = -2; i <= 2; i++) {
    const z = i * 0.09;
    part(head, stroke([[-0.12, 0.16, z], [-0.32, 0.4 - Math.abs(i) * 0.05, z * 1.7], [-0.52, 0.48 - Math.abs(i) * 0.09, z * 2.3]], [0.03, 0.085, 0.004], 0.55), i % 2 ? robe : trim, 0, 0, 0, 0.012);
  }

  const arm = (side) => {
    const shoulder = joint(man, 0, 1.92, side * 0.3);
    part(shoulder, limb(0.09, 0.115, 0.4), robe);
    part(shoulder, flatRing(0.108, 0.022), trim, 0, -0.4, 0, 0.01);
    const elbow = joint(shoulder, 0, -0.42);
    part(elbow, limb(0.055, 0.042, 0.4), skin);
    part(elbow, flatRing(0.05, 0.022), bone, 0, -0.31, 0, 0.01);
    part(elbow, egg(0.065, 0.075, 0.055), skin, 0, -0.45);
    part(elbow, limb(0.028, 0.028, 0.44), bone, 0, -0.38, 0, 0.012);
    part(elbow, ball(0.062), bone, 0, -0.86, 0, 0.012);
    return { shoulder, elbow };
  };
  const right = arm(1), left = arm(-1);
  // The drum is two halves, so that one blow can part them.
  const shell = [[0.001, 0.4], [0.4, 0.4], [0.5, 0.56], [0.57, 0.95], [0.55, 1.3], [0.001, 1.3]];
  const section = () => {
    const shape = new THREE.Shape();
    shape.moveTo(0, shell[0][1]);
    for (const [r, y] of shell) shape.lineTo(r, y);
    for (const [r, y] of [...shell].reverse()) shape.lineTo(-r, y);
    return new THREE.ShapeGeometry(shape);
  };
  const halves = [-1, 1].map((side) => {
    const half = joint(root, 0.55, 0, 0);
    const from = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    const slice = (points) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 24, from, Math.PI);
    part(half, slice(shell), wood, 0, 0, 0, 0.022, THREE.DoubleSide);
    part(half, section(), C.leather, 0, 0, 0, 0, THREE.DoubleSide);
    part(half, slice([[0.001, 1.3], [0.56, 1.3], [0.575, 1.34], [0.54, 1.37], [0.001, 1.37]]), hide, 0, 0, 0, 0.018);
    for (const [r, y] of [[0.57, 1.27], [0.47, 0.52]]) part(half, ring(r, 0.04, Math.PI).rotateX(side * Math.PI / 2), C.leather, 0, y, 0, 0.012);
    // Cord laced between the two rims.
    const lacing = [];
    for (let i = 0; i <= 8; i++) {
      const a = from + (i / 8) * Math.PI, high = i % 2 === 0, r = high ? 0.585 : 0.5;
      lacing.push(v(Math.sin(a) * r, high ? 1.24 : 0.55, Math.cos(a) * r));
    }
    for (let i = 0; i < 8; i++) {
      const a = lacing[i], b = lacing[i + 1];
      // Bowed out half way, so that the cord lies on the belly of the drum.
      const middle = a.clone().add(b).multiplyScalar(0.5);
      const out = 0.585 / (Math.hypot(middle.x, middle.z) || 1);
      middle.x *= out;
      middle.z *= out;
      part(half, stroke([a.toArray(), middle.toArray(), b.toArray()], [0.018, 0.018, 0.018]), hide, 0, 0, 0, 0);
    }
    part(half, stroke([[0, 0.45, side * 0.3], [0, 0.25, side * 0.34], [0, 0.03, side * 0.42]], [0.075, 0.055, 0.06]), wood, 0, 0, 0, 0.016);
    return { half, side };
  });
  root.scale.setScalar(1.2);
  shadow(man, 0.75, 0.7);
  shadow(root, 0.65, 0.65, 0.55); // under the drum
  bake(root);
  let gone = 0;

  function update(dt, time, { intent = null, doing = null, hit = 0, reared = false, down = false }) {
    const ease = 1 - Math.exp(-dt * 12);
    gone = down ? gone + dt : 0;
    const act = doing ?? intent;
    const still = reared || down;
    const rate = act === 'drumroll' ? 26 : act === 'surge' ? 15 : 6;
    [right, left].forEach((a, i) => {
      const beat = Math.max(0, Math.sin(time * rate + i * Math.PI));
      let reach = still ? 0.2 : 0.75 + beat * (act === 'surge' ? 1.5 : 0.7), bent = still ? 0.2 : 0.7;
      if (act === 'claw' && doing) { reach = 1.9; bent = 0.1; }
      // Shot in the drumming arm, he holds it to his chest.
      if (reared && i === 0) { reach = 0.9; bent = 2.1; }
      turnTo(a.shoulder, 'z', reach, ease);
      turnTo(a.elbow, 'z', bent, ease);
    });
    man.position.y = still ? 0 : Math.abs(Math.sin(time * rate * 0.5)) * 0.05;
    man.position.x = -0.35 + Math.sin(time * 40) * 0.07 * hit - Math.max(0, gone - 0.3) * 1.2;
    man.scale.setScalar(Math.max(0.001, 1 - Math.max(0, gone - 0.6) / 1.2));
    for (const { half, side } of halves) {
      turnTo(half, 'x', down ? side * 0.9 : 0, ease);
      half.position.z += ((down ? side * 0.55 : 0) - half.position.z) * ease;
      half.position.y += ((down ? -0.32 : 0) - half.position.y) * ease;
    }
  }

  return { root, update };
}

