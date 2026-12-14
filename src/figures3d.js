// The people: the company, those met on the road, and the risen dead. One jointed body, dressed from a
// table. A figure faces +x, feet at y = 0, and stands about 1.3 high.
import * as THREE from 'three';
import { INK, WHITE, part, joint, bake, egg, ball, block, flatRing, ring, turned, limb, stroke, bend, shaggy, plate, eye, lively } from './toon.js';
import { createGiriba3D } from './boss3d.js';

const R = 0.011; // the ink line on a figure this size
const GOLD = 0xeab445, RUBY = 0xc8173c, BRONZE = 0xc08c52, STEEL = 0x97a1b2;

const villager = (skin, cloth, apron, hair, old = false) => ({
  skin, top: cloth, kilt: cloth, legs: cloth, boot: 0x5a331f, hair, apron, old, style: old ? 'old' : 'short', weapon: 'staff',
});
export const LOOKS = {
  ravana: { skin: 0xb0704a, top: 0xb0704a, kilt: 0x9c2636, legs: 0xb0704a, boot: 0x8a5a36, hair: 0x241a24, style: 'long', trim: GOLD, weapon: 'sabre' },
  makara: { skin: 0x82533a, top: BRONZE, kilt: 0x34508a, legs: 0x82533a, boot: BRONZE, hair: 0x1c1a22, style: 'curls', trim: 0xb9924a, weapon: 'sword' },
  darani: { skin: 0xb87a50, top: 0x44774d, kilt: 0x44774d, legs: 0x33353c, boot: 0x7d4a2d, hair: 0x211a22, style: 'braid', trim: 0xc4a35a, weapon: 'bow' },
  goatherd: villager(0x9f6340, 0x74724a, 0xa5763c, 0x221a1e),
  widow: villager(0xa06a48, 0x63507a, 0x9a9693, 0x9a958e),
  drumboy: villager(0xb0704a, 0x8a4636, 0xc4a35a, 0x1f1a20),
  keeper: villager(0x90603e, 0x46636f, 0xb98d45, 0xdcd7cd, true),
  girl: villager(0xb0704a, 0x477880, 0xc47a3a, 0x221a1e),
  burner: villager(0x90603e, 0x5f4e44, 0x7a5a3a, 0xc0b9af, true),
  // Clan men gone the colour of old stone.
  dead: { ...villager(0x97b0ac, 0x546a70, 0x738688, 0xcfdedb, true), dead: true },
  // Kambili off his horse.
  kambili: { skin: 0xa9693f, top: 0x6b3f28, kilt: 0x6b3f28, legs: 0xa9693f, boot: 0x5a331f, hair: 0x221d22, style: 'topknot', weapon: 'staff', beard: true },
  chara: { skin: 0x9a5a3a, top: 0x5a5d68, kilt: 0x50536a, legs: 0x9a5a3a, boot: 0xc8a06a, hair: 0x1c1a22, style: 'messy', weapon: 'dagger' },
  peshali: { skin: 0xb87a50, top: 0xefe3c8, kilt: 0xe0a636, legs: 0xb87a50, boot: 0x7d4a2d, hair: 0x1c1a22, style: 'bun', weapon: 'lotus' },
  vishwajith: { skin: 0xa9704a, top: 0xf3ede0, kilt: 0xf3ede0, legs: 0xa9704a, boot: 0xa9704a, hair: 0x55535a, style: 'topknot', weapon: 'seerstaff', robe: 0xf3ede0, edge: GOLD, beard: true },
  kalanath: { skin: 0x7d5a40, top: 0x3a2b48, kilt: 0x3a2b48, legs: 0x3a2b48, boot: 0x2a1c16, hair: 0x3a3238, style: 'long', weapon: 'dagger', robe: 0x3a2b48, edge: 0x8c4a85, beard: true },
  // The free Naga: sea green and silver, after your Mega.png.
  mega: { skin: 0xae7250, top: 0xae7250, kilt: 0x2f8577, legs: 0x2f8577, boot: STEEL, hair: 0x1c1a22, style: 'long', weapon: 'trident' },
  sailor: villager(0x9a6242, 0x356a6c, 0x26415c, 0x1c1a22),
  // Lankapura. No pictures of these, so the colours are chosen to tell them apart.
  durjaya: { skin: 0x9a6a4c, top: 0x1f4650, kilt: 0x1f4650, legs: 0x39454f, boot: STEEL, hair: 0x8a8a90, style: 'helmet', weapon: 'spear' },
  viraja: { skin: 0xbe8a68, top: 0x8a2a32, kilt: 0x8a2a32, legs: 0x4a3038, boot: BRONZE, hair: 0x2a1a1a, style: 'helmet', weapon: 'sabre' },
  somadatta: { skin: 0xc09070, top: 0xe8d8b0, kilt: 0xe8d8b0, legs: 0xe8d8b0, boot: 0x5a331f, hair: 0xd8d4cc, style: 'topknot', weapon: 'staff', robe: 0xe8d8b0, edge: 0x8a2a32, beard: true },
  kubera: { skin: 0xb07850, top: 0x5a4484, kilt: 0x5a4484, legs: 0x5a4484, boot: 0x7d4a2d, hair: 0x241a24, apron: GOLD, style: 'short', weapon: 'staff', robe: 0x5a4484, edge: GOLD },
  kaikasi: { skin: 0xb87a50, top: 0x8e2230, kilt: 0x8e2230, legs: 0x8e2230, boot: 0x7d4a2d, hair: 0x8a8288, style: 'bun', weapon: 'staff', robe: 0x8e2230, edge: GOLD },
  farmer: villager(0x9a6242, 0x6a5a3a, 0xa5763c, 0x221a1e),
  soldier: { skin: 0xbe8a68, top: 0x4c6084, kilt: 0x4c6084, legs: 0x5d6678, boot: STEEL, hair: 0x2a2224, style: 'helmet', weapon: 'spear' },
};

// ---- what is worn and carried -----------------------------------------------------
function hair(head, look) {
  const c = look.hair;
  // A cap over the top and back of the skull, leaving the face clear.
  const cap = (r) => part(head, new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55).rotateZ(0.5), c, -0.005, 0.228, 0, R, THREE.DoubleSide);
  if (look.style === 'curls') {
    part(head, shaggy(0.16, 6).scale(1.08, 0.82, 1.12), c, -0.04, 0.33, 0, R);
    part(head, shaggy(0.12, 5), c, -0.11, 0.24, 0, R);
    return;
  }
  cap(0.193);
  if (look.style === 'bun') {
    part(head, egg(0.115, 0.1, 0.12), c, -0.15, 0.16, 0, R);
    // White flowers tucked beside it.
    for (const [x, y] of [[-0.08, 0.3], [-0.1, 0.23], [-0.11, 0.155], [-0.14, 0.09]]) {
      part(head, ball(0.034), 0xfbf6e8, x, y, 0.17, 0.006);
      part(head, ball(0.012), GOLD, x + 0.008, y, 0.2, 0);
    }
    return null;
  }
  if (look.style === 'topknot') {
    part(head, egg(0.085, 0.09, 0.085), c, -0.05, 0.44, 0, R);
    part(head, stroke([[-0.14, 0.27, 0], [-0.19, 0.08, 0], [-0.17, -0.06, 0]], [0.1, 0.085, 0.01], 1.2), c, 0, 0, 0, R);
    return null;
  }
  if (look.style === 'messy') {
    part(head, shaggy(0.14, 7).scale(1.15, 0.75, 1.15), c, -0.03, 0.36, 0, R);
    part(head, shaggy(0.1, 5), c, -0.13, 0.25, 0, R);
    for (const z of [-0.09, 0.02, 0.1]) part(head, stroke([[0.02, 0.4, z], [0.15, 0.4, z * 1.2], [0.19, 0.31, z * 1.3]], [0.04, 0.035, 0.004]), c, 0, 0, 0, 0.007);
  }
  const mane = joint(head, -0.1, 0.3);
  if (look.style === 'long') {
    for (const [z, x, end] of [[0, -0.2, -0.2], [0.11, -0.17, -0.15], [-0.11, -0.17, -0.15]]) {
      part(mane, stroke([[-0.12, 0.33, z * 0.6], [-0.2, 0.18, z], [x, 0.0, z * 1.2], [end - 0.06, -0.16, z]], [0.07, 0.085, 0.07, 0.004], 0.9), c, 0.1, -0.3, 0, R);
    }
  }
  if (look.style === 'braid') {
    part(head, egg(0.09, 0.09, 0.1), c, -0.15, 0.17, 0, R);
    const beads = [[-0.13, 0.11, 0.11], [-0.07, 0.04, 0.16], [0.0, -0.02, 0.17], [0.07, -0.09, 0.165], [0.11, -0.17, 0.155]];
    beads.forEach(([x, y, z], i) => part(mane, egg(0.052 - i * 0.004, 0.055, 0.052 - i * 0.004), c, x + 0.1, y - 0.3, z, R));
    part(mane, stroke([[0.12, -0.22, 0.155], [0.14, -0.3, 0.155]], [0.028, 0.004]), c, 0.1, -0.3, 0, R);
  }
  if (look.style === 'short') part(head, flatRing(0.186, 0.028).rotateZ(0.22), look.apron, -0.005, 0.3, 0, R);
  return mane;
}

function face(head, look) {
  part(head, egg(0.18, 0.185, 0.17), look.skin, 0, 0.22, 0, R);
  part(head, egg(0.038, 0.032, 0.032), look.skin, 0.178, 0.19, 0, 0.007);
  for (const side of [-1, 1]) {
    part(head, egg(0.03, 0.045, 0.022), look.skin, -0.01, 0.21, side * 0.17, 0.007);
    if (look.dead) {
      part(head, egg(0.02, 0.028, 0.028), 0xd8fff0, 0.162, 0.232, side * 0.062, 0);
      part(head, stroke([[0.16, 0.282, side * 0.02], [0.165, 0.268, side * 0.105]], [0.011, 0.007]), 0x546a70, 0, 0, 0, 0);
    } else eye(head, 0.152, 0.232, side * 0.063, side, 0.033, look.old ? 0x8f8a84 : look.hair);
  }
  if (look.beard || (look.old && look.apron !== undefined)) {
    part(head, bend(egg(0.11, 0.12, 0.14).translate(0.075, 0.09, 0), (p) => { if (p.y < 0.06) p.x += (0.06 - p.y) * 0.5; }), look.hair, 0, 0, 0, R);
    part(head, stroke([[0.17, 0.145, -0.07], [0.195, 0.165, 0], [0.17, 0.145, 0.07]], [0.004, 0.024, 0.004]), look.hair, 0, 0, 0, 0);
  } else {
    part(head, stroke([[0.152, 0.13, -0.045], [0.17, 0.118, 0], [0.152, 0.13, 0.045]], [0.004, 0.011, 0.004]), 0x8c4438, 0, 0, 0, 0);
  }
}

function crown(head) {
  part(head, turned([[0.155, 0.35], [0.168, 0.41]], 0), GOLD, 0, 0, 0, R, THREE.DoubleSide);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), tall = i === 0 ? 0.53 : 0.49;
    part(head, stroke([[x * 0.163, 0.4, z * 0.163], [x * 0.185, tall, z * 0.185]], [0.034, 0.004], 1), GOLD, 0, 0, 0, R);
    part(head, ball(0.012), GOLD, x * 0.185, tall, z * 0.185, 0.006);
  }
  part(head, egg(0.02, 0.03, 0.024), RUBY, 0.17, 0.39, 0, 0.006);
  part(head, stroke([[0.172, 0.33, 0], [0.178, 0.285, 0]], [0.008, 0.008]), RUBY, 0, 0, 0, 0);
}

function headgear(head, name, look) {
  if (name === 'ravana') {
    crown(head);
    for (const side of [-1, 1]) part(head, ring(0.028, 0.008), GOLD, 0, 0.14, side * 0.185, 0.006);
  }
  if (name === 'peshali') {
    part(head, ball(0.014), RUBY, 0.178, 0.29, 0, 0);
    for (const side of [-1, 1]) part(head, ball(0.03), GOLD, -0.005, 0.15, side * 0.185, 0.006);
  }
  if (name === 'darani') {
    part(head, flatRing(0.19, 0.016).rotateZ(0.2), 0xc9944a, -0.008, 0.305, 0, 0.007);
    part(head, ball(0.022), GOLD, 0.182, 0.343, 0, 0.006);
    for (const side of [-1, 1]) part(head, ball(0.022), GOLD, -0.005, 0.155, side * 0.182, 0.006);
  }
  if (name === 'mega') {
    const SILVER = 0xd9dfe8;
    part(head, flatRing(0.19, 0.03).rotateZ(0.18), SILVER, -0.008, 0.318, 0, 0.007);
    // The cobra rearing at his brow.
    part(head, egg(0.022, 0.06, 0.055), SILVER, 0.175, 0.41, 0, 0.007);
    part(head, ball(0.026), SILVER, 0.19, 0.455, 0, 0.006);
    for (const side of [-1, 1]) part(head, egg(0.022, 0.042, 0.02), SILVER, -0.005, 0.14, side * 0.183, 0.006);
  }
  if (look.style === 'helmet') {
    part(head, new THREE.SphereGeometry(0.205, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.47), STEEL, 0, 0.245, 0, R, THREE.DoubleSide);
    part(head, flatRing(0.203, 0.022), 0x5d6678, 0, 0.265, 0, 0.007);
    part(head, stroke([[0, 0.43, 0], [-0.05, 0.56, 0], [-0.18, 0.55, 0], [-0.27, 0.42, 0]], [0.025, 0.06, 0.045, 0.003], 0.7), 0xd3782c, 0, 0, 0, R);
  }
}

// Weapons hang from the hand along -y, except the bow and staff, which are held at their middle.
function weapon(hand, kind) {
  const held = joint(hand);
  const hilt = (metal) => {
    part(held, block(0.11, 0.026, 0.05), metal, 0, -0.04, 0, 0.007);
    part(held, limb(0.016, 0.016, 0.07), 0x4a2016, 0, 0.04, 0, 0.007);
    part(held, ball(0.026), metal, 0, 0.055, 0, 0.007);
  };
  if (kind === 'trident') {
    const SILVER = 0xd9dfe8;
    part(held, stroke([[0, -0.36, 0], [0, 0.72, 0]], [0.02, 0.02]), SILVER, 0, 0, 0, 0.008);
    part(held, block(0.26, 0.04, 0.04, 0.012), SILVER, 0, 0.72, 0, 0.007);
    for (const [x, tall] of [[-0.115, 0.18], [0, 0.3], [0.115, 0.18]]) part(held, turned([[0.001, 0], [0.028, 0.03], [0.001, tall]], 0), SILVER, x, 0.72, 0, 0.007);
  } else if (kind === 'sabre') {
    part(held, plate((s) => {
      s.moveTo(-0.024, -0.05);
      s.quadraticCurveTo(-0.02, -0.32, 0.16, -0.5);
      s.quadraticCurveTo(0.1, -0.28, 0.03, -0.05);
    }, 0.014), 0xdfe6f0, 0, 0, 0, 0.009);
    hilt(GOLD);
  } else if (kind === 'sword') {
    part(held, plate((s) => {
      s.moveTo(-0.033, -0.05);
      s.lineTo(-0.028, -0.4);
      s.lineTo(0, -0.48);
      s.lineTo(0.028, -0.4);
      s.lineTo(0.033, -0.05);
    }, 0.016), 0xd3dae4, 0, 0, 0, 0.009);
    hilt(0x8a6236);
  } else if (kind === 'dagger') {
    part(held, plate((s) => {
      s.moveTo(-0.024, -0.05);
      s.quadraticCurveTo(-0.03, -0.2, 0.07, -0.29);
      s.quadraticCurveTo(0.05, -0.16, 0.026, -0.05);
    }, 0.012), 0xc8d0dc, 0, 0, 0, 0.008);
    hilt(0x8a8a94);
  } else if (kind === 'lotus') {
    part(held, stroke([[0, -0.38, 0], [0, 0.5, 0]], [0.02, 0.022]), 0x6a4428, 0, 0, 0, 0.008);
    part(held, turned([[0.001, 0.48], [0.07, 0.53], [0.075, 0.58], [0.001, 0.69]], 0), 0x8a5a34, 0, 0, 0, 0.009);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
      part(held, stroke([[x * 0.04, 0.5, z * 0.04], [x * 0.1, 0.58, z * 0.1], [x * 0.08, 0.65, z * 0.08]], [0.026, 0.03, 0.004]), 0x9a6a40, 0, 0, 0, 0.006);
    }
  } else if (kind === 'seerstaff') {
    // As tall as he is, with a golden wheel and a blue crystal.
    part(held, stroke([[0, -0.36, 0], [0, 0.72, 0]], [0.022, 0.022]), 0x6a4428, 0, 0, 0, 0.008);
    part(held, ring(0.11, 0.018), GOLD, 0, 0.85, 0, 0.007);
    part(held, ring(0.062, 0.012), GOLD, 0, 0.85, 0, 0.005);
    part(held, ball(0.044), 0x9fe0ff, 0, 0.85, 0, 0.006);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      part(held, ball(0.02), GOLD, Math.sin(a) * 0.14, 0.85 + Math.cos(a) * 0.14, 0, 0.005);
    }
  } else if (kind === 'bow') {
    part(held, stroke([[-0.05, 0.5, 0], [0.08, 0.36, 0], [0.1, 0.18, 0], [0.02, 0, 0], [0.1, -0.18, 0], [0.08, -0.36, 0], [-0.05, -0.5, 0]], [0.008, 0.022, 0.026, 0.024, 0.026, 0.022, 0.008]), 0x955a34, 0, 0, 0, 0.009);
    part(held, stroke([[-0.05, 0.5, 0], [-0.052, 0, 0], [-0.05, -0.5, 0]], [0.004, 0.004, 0.004]), 0xf0e4cc, 0, 0, 0, 0);
    part(held, limb(0.028, 0.028, 0.08), 0x4a2a18, 0.02, 0.04, 0, 0.007);
    held.scale.y = 0.8; // clear of the ground
  } else if (kind === 'spear') {
    part(held, stroke([[0, -0.34, 0], [0, 0.62, 0]], [0.018, 0.018]), 0x6a4428, 0, 0, 0, 0.008);
    part(held, turned([[0.001, 0.6], [0.045, 0.67], [0.001, 0.8]], 0), 0xd9dfe8, 0, 0, 0, 0.009);
    part(held, ball(0.038), 0xd3782c, 0, 0.6, 0, 0.007);
  } else {
    part(held, stroke([[0, -0.35, 0], [0.01, 0, 0], [0, 0.22, 0], [0.05, 0.27, 0], [0.08, 0.23, 0]], [0.018, 0.022, 0.022, 0.02, 0.016]), 0x6a4428, 0, 0, 0, 0.008);
  }
  return held;
}

// Makara's round bronze shield, carved with the sea beast.
function shield(parent) {
  const held = joint(parent, 0.18, 0.6, -0.15);
  part(held, turned([[0.001, 0.055], [0.09, 0.047], [0.17, 0.022], [0.19, 0], [0.001, -0.01]], 0).rotateZ(-Math.PI / 2), BRONZE, 0, 0, 0, R);
  part(held, ring(0.19, 0.022).rotateY(Math.PI / 2), 0x80592c, 0.004, 0, 0, R);
  const coil = [];
  for (let a = 0; a <= 3.2 * Math.PI; a += 0.5) {
    const r = 0.02 + a * 0.012;
    coil.push([0.058 - r * r * 2, Math.sin(a) * r, Math.cos(a) * r]);
  }
  part(held, stroke(coil, [0.008, 0.015, 0.02]), 0xe2b36c, 0, 0, 0, 0);
  for (let i = 0; i < 10; i++) part(held, ball(0.012), 0xe2b36c, 0.018, Math.sin(i * 0.628) * 0.158, Math.cos(i * 0.628) * 0.158, 0);
  held.rotation.y = 0.6;
  return held;
}

function quiver(body) {
  const q = joint(body, -0.14, 0.66, -0.04);
  q.rotation.z = 0.45;
  part(q, turned([[0.001, -0.18], [0.055, -0.17], [0.07, 0.17], [0.001, 0.17]], 0), 0x7d4a2d, 0, 0, 0, R);
  part(q, flatRing(0.07, 0.014), 0xc4a35a, 0, 0.16, 0, 0.006);
  for (const [x, z] of [[-0.03, -0.02], [0.02, 0.03], [0.03, -0.03], [-0.01, 0.01]]) {
    part(q, stroke([[x, 0.1, z], [x * 1.5, 0.3, z * 1.5]], [0.008, 0.008]), 0x8a5a34, 0, 0, 0, 0);
    part(q, egg(0.018, 0.045, 0.018), 0xc22c32, x * 1.55, 0.31, z * 1.55, 0.007);
  }
}

// ---- the body ---------------------------------------------------------------------
function build(name) {
  const look = LOOKS[name];
  const root = new THREE.Group();
  const turner = joint(root);
  const body = joint(turner);

  const leg = (side) => {
    const hip = joint(turner, 0, 0.46, side * 0.082);
    part(hip, limb(0.07, 0.052, 0.21), look.legs, 0, 0, 0, R);
    const knee = joint(hip, 0, -0.22);
    part(knee, limb(0.053, 0.04, 0.2), name === 'ravana' || name === 'makara' || name === 'darani' ? look.skin : look.legs, 0, 0, 0, R);
    part(knee, limb(0.056, 0.048, 0.1), look.boot, 0, -0.1, 0, R);
    part(knee, block(0.17, 0.065, 0.1), look.boot, 0.035, -0.21, 0, R);
    if (name === 'makara') part(knee, egg(0.06, 0.065, 0.062), BRONZE, 0.012, 0.0, 0, R);
    return { hip, knee };
  };
  const near = leg(1), far = leg(-1);

  // Hips: a kilt or skirt with a ragged, trimmed hem.
  const hem = (p) => { if (p.y < 0.4 && Math.hypot(p.x, p.z) > 0.08) p.y -= 0.035 * Math.abs(Math.sin(Math.atan2(p.z, p.x) * 4)); };
  part(body, bend(turned([[0.001, 0.36], [0.172, 0.34], [0.145, 0.45], [0.112, 0.52], [0.001, 0.53]], 0), hem), look.kilt, 0, 0, 0, R);
  part(body, turned([[0.001, 0.47], [0.112, 0.49], [0.1, 0.57], [0.138, 0.68], [0.14, 0.74], [0.085, 0.815], [0.001, 0.83]]).scale(0.92, 1, 1.16), look.top, 0, 0, 0, R);
  part(body, flatRing(0.118, 0.026).scale(0.95, 1, 1.15), look.trim === undefined ? 0x4a2c1c : 0x63391f, 0, 0.52, 0, 0.007);
  if (look.apron !== undefined) part(body, bend(block(0.03, 0.3, 0.19, 0.012).translate(0, 0.5, 0), (p) => { p.x += 0.14 + (0.5 - p.y) * 0.22 - p.z * p.z * 1.5; }), look.apron, 0, 0, 0, R);
  if (look.style === 'helmet') {
    part(body, turned([[0.12, 0.55], [0.148, 0.66], [0.152, 0.73], [0.1, 0.81]]).scale(0.95, 1, 1.18), STEEL, 0, 0, 0, R);
  }
  if (name === 'ravana') {
    part(body, egg(0.02, 0.055, 0.055), GOLD, 0.125, 0.52, 0, 0.007);
    part(body, stroke([[0.02, 0.8, -0.12], [0.135, 0.68, -0.02], [0.1, 0.56, 0.11]], [0.011, 0.011, 0.011]), 0xf4ecdc, 0, 0, 0, 0.005);
    part(body, egg(0.02, 0.038, 0.038), GOLD, 0.14, 0.72, 0.035, 0.007);
    part(body, egg(0.085, 0.045, 0.085), 0x7d5236, 0, 0.775, 0.15, R);
    part(body, flatRing(0.165, 0.012), GOLD, 0, 0.385, 0, 0.005);
    // A sash that hangs in front, tipped with gold.
    part(body, stroke([[0.12, 0.5, 0.05], [0.17, 0.4, 0.06], [0.18, 0.28, 0.065]], [0.02, 0.042, 0.036], 0.45), 0xf4ecdc, 0, 0, 0, 0.006);
    part(body, egg(0.014, 0.022, 0.038), GOLD, 0.182, 0.27, 0.065, 0.005);
  }
  if (name === 'makara') {
    for (let i = -2; i <= 2; i++) part(body, ball(0.014), 0xf0d9a8, Math.cos(i * 0.42) * 0.133, 0.52, Math.sin(i * 0.42) * 0.158, 0.004);
    part(body, stroke([[-0.04, 0.82, 0.13], [0.13, 0.7, 0.05], [0.11, 0.54, -0.12]], [0.022, 0.022, 0.022]), 0x4b3022, 0, 0, 0, 0.007);
    for (const side of [-1, 1]) for (const [y, r] of [[0.795, 0.082], [0.762, 0.092]]) part(body, egg(r, 0.03, r), BRONZE, 0, y, side * 0.16, R);
    part(body, flatRing(0.163, 0.012), 0xb9924a, 0, 0.385, 0, 0.005);
  }
  if (name === 'darani') {
    part(body, turned([[0.12, 0.54], [0.118, 0.6], [0.145, 0.66]], 0).scale(0.95, 1, 1.17), 0x7d4a2d, 0, 0, 0, 0.007, THREE.DoubleSide);
    part(body, stroke([[0.04, 0.81, -0.1], [0.13, 0.72, 0], [0.05, 0.81, 0.1]], [0.012, 0.012, 0.012]), 0xc4a35a, 0, 0, 0, 0.005);
    part(body, flatRing(0.163, 0.01), 0xc4a35a, 0, 0.385, 0, 0.005);
    part(body, egg(0.02, 0.05, 0.026), 0x8fbf6a, 0.145, 0.7, 0.07, 0.006).rotation.x = 0.7;
    part(body, ball(0.014), GOLD, 0.16, 0.68, 0.06, 0.004);
    quiver(body);
  }

  if (name === 'mega') {
    const VEST = 0x2f8577, SILVER = 0xd9dfe8;
    // An open scaled vest, pearls, a blue sash and a short curved blade in it.
    for (const side of [-1, 1]) part(body, egg(0.085, 0.15, 0.075), VEST, 0.045, 0.66, side * 0.12, R);
    for (let i = -4; i <= 4; i++) part(body, ball(0.022), 0xf0f2f6, 0.07 + 0.07 * Math.cos(i * 0.36), 0.775 - 0.085 * Math.cos(i * 0.36), i * 0.031, 0.005);
    part(body, flatRing(0.13, 0.045).scale(0.95, 1, 1.15), 0x2c4478, 0, 0.52, 0, 0.007);
    part(body, flatRing(0.168, 0.014), SILVER, 0, 0.375, 0, 0.005);
    part(body, stroke([[0.15, 0.55, -0.09], [0.19, 0.46, -0.02], [0.2, 0.4, 0.08]], [0.02, 0.028, 0.004]), SILVER, 0, 0, 0, 0.006);
    part(body, limb(0.018, 0.018, 0.09), 0x6b472d, 0.14, 0.62, -0.11, 0.006);
  }

  if (name === 'peshali') {
    const LEAF = 0x6f8f3c;
    // A long yellow cloth to the ankles, bordered in leaf green.
    part(body, turned([[0.001, 0.11], [0.15, 0.12], [0.13, 0.3], [0.15, 0.45], [0.112, 0.52], [0.001, 0.53]], 0).scale(0.95, 1, 1.12), look.kilt, 0, 0, 0, R);
    part(body, flatRing(0.148, 0.024).scale(0.95, 1, 1.12), LEAF, 0, 0.14, 0, 0.006);
    part(body, turned([[0.158, 0.4], [0.125, 0.51]], 0).scale(0.95, 1, 1.13), LEAF, 0, 0, 0, 0.007, THREE.DoubleSide);
    part(body, stroke([[0.13, 0.48, 0.02], [0.16, 0.32, 0.03], [0.155, 0.17, 0.03]], [0.02, 0.035, 0.038], 0.4), LEAF, 0, 0, 0, 0.006);
    // Clay medicine jars on her belt, and beads at her throat.
    for (const a of [-1.2, -0.65, 0.65, 1.2]) {
      const x = Math.cos(a) * 0.14, z = Math.sin(a) * 0.17;
      part(body, egg(0.038, 0.048, 0.038), 0x9a5636, x, 0.47, z, 0.007);
      part(body, ball(0.015), 0x6b3a24, x, 0.525, z, 0.005);
    }
    for (let i = -3; i <= 3; i++) part(body, ball(0.015), i ? 0x6a3f2a : GOLD, 0.075 + 0.05 * Math.cos(i * 0.45), 0.77 - 0.045 * Math.cos(i * 0.5), i * 0.03, 0.004);
  }

  if (look.robe !== undefined) {
    part(body, turned([[0.001, 0.07], [0.155, 0.08], [0.125, 0.3], [0.148, 0.45], [0.112, 0.52], [0.001, 0.53]], 0).scale(0.95, 1, 1.14), look.robe, 0, 0, 0, R);
    part(body, flatRing(0.153, 0.022).scale(0.95, 1, 1.14), look.edge, 0, 0.1, 0, 0.006);
    part(body, stroke([[0.13, 0.5, 0.03], [0.165, 0.3, 0.035], [0.165, 0.12, 0.035]], [0.026, 0.026, 0.026], 0.4), look.edge, 0, 0, 0, 0.006);
    // Dark prayer beads.
    for (let i = -4; i <= 4; i++) part(body, ball(0.024), 0x221c22, 0.06 + 0.07 * Math.cos(i * 0.36), 0.775 - 0.09 * Math.cos(i * 0.36), i * 0.032, 0.005);
  }

  if (name === 'chara') {
    part(body, flatRing(0.125, 0.04).scale(0.95, 1, 1.15), 0x7d5a9e, 0, 0.53, 0, 0.007);
    part(body, stroke([[0.11, 0.52, 0.04], [0.17, 0.38, 0.05], [0.17, 0.27, 0.05]], [0.022, 0.045, 0.03], 0.45), 0x7d5a9e, 0, 0, 0, 0.006);
    part(body, egg(0.05, 0.06, 0.04), 0x6b472d, -0.02, 0.48, 0.17, 0.008);
    part(body, stroke([[-0.02, 0.8, -0.12], [0.135, 0.68, 0], [0.09, 0.56, 0.11]], [0.014, 0.014, 0.014]), 0x6b472d, 0, 0, 0, 0.005);
  }

  let cape = null;
  if (name === 'chara') {
    cape = joint(body, -0.11, 0.78);
    part(cape, bend(block(0.024, 0.46, 0.3, 0.01).translate(0, -0.22, 0), (p) => {
      const down = Math.min(1, Math.max(0, -p.y / 0.45));
      p.x += p.z * p.z * 1.8 - down * down * 0.08;
      p.z *= 1 + down * 0.4;
    }), 0x6c7078, 0, 0, 0, R);
    part(cape, ball(0.024), 0xc8d0dc, 0.02, -0.01, 0.14, 0.006);
  }
  if (name === 'ravana') {
    cape = joint(body, -0.11, 0.78);
    part(cape, bend(block(0.024, 0.56, 0.32, 0.01).translate(0, -0.27, 0), (p) => {
      const down = Math.min(1, Math.max(0, -p.y / 0.55));
      p.x += p.z * p.z * 1.8 + Math.sin(p.z * 38) * 0.018 * down - down * down * 0.1;
      p.z *= 1 + down * 0.45;
    }), 0x7a1d38, 0, 0, 0, R);
    for (const side of [-1, 1]) part(cape, ball(0.026), GOLD, 0.02, -0.01, side * 0.15, 0.006);
  }

  const head = joint(body, 0.008, 0.83);
  part(head, limb(0.045, 0.045, 0.05), look.skin, -0.005, 0.06, 0, R);
  face(head, look);
  const mane = hair(head, look);
  headgear(head, name, look);
  const seed = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 7;
  const bearded = look.beard || (look.old && look.apron !== undefined);
  const alive = look.dead ? null : lively(head, look.skin, { x: 0.152, y: 0.232, z: 0.063, size: 0.033 }, { x: bearded ? 0.2 : 0.164, y: bearded ? 0.13 : 0.122, size: 0.034 }, seed);

  const bare = name === 'ravana' || name === 'makara' || name === 'darani' || name === 'chara' || name === 'mega';
  const arm = (side) => {
    const shoulder = joint(body, 0, 0.745, side * 0.17);
    part(shoulder, limb(0.056, 0.042, 0.18), bare ? look.skin : look.top, 0, 0, 0, R);
    if (name === 'ravana') part(shoulder, flatRing(0.05, 0.013), GOLD, 0, -0.09, 0, 0.005);
    const elbow = joint(shoulder, 0, -0.19);
    part(elbow, limb(0.045, 0.034, 0.17), look.skin, 0, 0, 0, R);
    if (bare) part(elbow, limb(0.047, 0.04, 0.08), name === 'ravana' ? GOLD : name === 'chara' ? 0x8c9098 : name === 'mega' ? 0xd9dfe8 : 0x5a3a24, 0, -0.08, 0, 0.007);
    part(elbow, egg(0.048, 0.052, 0.044), look.skin, 0, -0.205, 0, R);
    return { shoulder, elbow, hand: joint(elbow, 0, -0.205) };
  };
  const right = arm(1), left = arm(-1);
  const held = weapon(right.hand, look.weapon);
  const other = look.weapon === 'dagger' ? weapon(left.hand, 'dagger') : null;
  const guard = name === 'makara' ? shield(body) : null;
  bake(root);

  let phase = 0, heading = null, aloft = false, squash = 0;
  const turn = (object, angle, ease) => { object.rotation.z += (angle - object.rotation.z) * ease; };
  const aiming = look.weapon === 'bow';

  // pose: { moved, airborne, pushing, action (0 to 1, or 0), facing, heading }
  function update(dt, time, { moved = 0, airborne = false, pushing = false, action = 0, facing = 1, heading: to, speaking = false, hurt = 0, crouch = false, parry = false, brace = false, climbing = null, unarmed = false }) {
    const walking = moved > 0.002 && !airborne;
    // Stretched on the way up and down, squashed for a moment on landing.
    if (aloft && !airborne) squash = 1;
    aloft = airborne;
    squash *= Math.exp(-dt * 11);
    const tall = 1 + (airborne ? 0.05 : 0) - squash * 0.15;
    turner.scale.set(1 / Math.sqrt(tall), tall, 1 / Math.sqrt(tall));
    alive?.(time, speaking);
    phase += moved * 4.6;
    const ease = 1 - Math.exp(-dt * 18);
    // Side on, turned a little to the camera; turning round goes by way of facing it.
    const goal = to ?? (facing >= 0 ? -0.45 : Math.PI + 0.45);
    if (heading === null) heading = goal;
    heading += Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading)) * (1 - Math.exp(-dt * 12));
    turner.rotation.y = heading;
    turner.position.y += ((crouch ? -0.13 : 0) - turner.position.y) * ease;

    const s = Math.sin(phase), c = Math.cos(phase);
    let legNear = [0.06, -0.06], legFar = [-0.06, -0.04], a1 = [0.12, 0.3], a2 = [-0.1, 0.25], lean = 0;
    let trail = -0.06 + Math.sin(time * 1.7 + seed) * 0.05, twist = walking ? Math.sin(phase) * 0.12 : 0;
    // Where the weapon points, measured from hanging straight down.
    let point = aiming ? -0.15 : ['staff', 'spear', 'lotus', 'seerstaff'].includes(look.weapon) ? 0 : 0.6;
    if (walking) {
      legNear = [s * 0.6, -0.12 - Math.max(0, c) * 0.85];
      legFar = [-s * 0.6, -0.12 - Math.max(0, -c) * 0.85];
      a1 = [-s * 0.4 + 0.1, 0.35];
      a2 = [s * 0.5, 0.4];
      lean = -0.14;
      trail = -0.5 + Math.sin(phase * 2) * 0.12;
    }
    if (airborne) {
      legNear = [0.95, -1.35];
      legFar = [-0.35, -0.75];
      a1 = aiming ? [-0.5, 0.45] : [0.75, 0.7];
      a2 = [-0.9, 0.5];
      trail = -0.8;
    }
    if (pushing) {
      a1 = [1.25, 0.25];
      a2 = [1.35, 0.15];
      lean = -0.22;
      point = -0.9;
    }
    if (guard && !pushing) a2 = [0.45 + (walking ? s * 0.1 : 0), 1.0];
    if (brace) { a2 = [1.45, 0.45]; lean = -0.2; legNear = [0.5, -0.5]; legFar = [-0.45, -0.15]; }
    if (parry) { a1 = [1.9, 0.5]; point = 2.9; lean = 0.08; legNear = [0.35, -0.35]; legFar = [-0.4, -0.15]; }
    if (crouch) { a1 = [1.2, 1.0]; a2 = [0.9, 1.1]; point = 2.2; lean = -0.45; legNear = [0.95, -1.6]; legFar = [0.45, -1.6]; }
    if (climbing !== null) {
      const reach = Math.sin(climbing * 6);
      a1 = [2.7 + reach * 0.35, 0.3]; a2 = [2.7 - reach * 0.35, 0.3]; lean = 0;
      legNear = [0.6 + reach * 0.4, -1]; legFar = [0.6 - reach * 0.4, -1];
    }
    held.visible = climbing === null && !unarmed; // put away to climb, or given up
    if (other) { other.visible = climbing === null; other.rotation.z = 0.9 - left.shoulder.rotation.z - left.elbow.rotation.z - body.rotation.z; }
    if (hurt) { a1 = [0.2 + hurt * 0.9, 0.5]; a2 = [-0.2 - hurt * 0.8, 0.6]; lean = hurt * 0.5; }
    if (action) {
      if (aiming) {
        a1 = [1.55, 0.05]; // bow arm out
        a2 = [1.15 - action * 0.9, 1.9 * action]; // string hand drawn back
        point = 0;
      } else {
        // Raised while the blow gathers, then brought down and through.
        const up = Math.min(1, Math.max(0, (action - 0.6) / 0.4));
        a1 = [0.7 + up * 2.0, 0.35];
        point = a1[0] + a1[1] + 0.45;
        lean = -0.24 + up * 0.36; // leans back to gather, then throws the weight in
        twist = up * -0.5 + (1 - up) * 0.4;
      }
    }

    body.position.y = walking ? Math.abs(c) * 0.035 - 0.012 : airborne ? 0 : Math.sin(time * 2.2) * 0.008;
    body.rotation.z += (lean - body.rotation.z) * ease;
    body.rotation.y += (twist - body.rotation.y) * ease;
    body.scale.x = body.scale.z = 1 + (walking ? 0 : Math.max(0, Math.sin(time * 2.2 + seed)) * 0.018); // breathing
    if (mane) turn(mane, trail * 0.3, ease);
    turn(near.hip, legNear[0], ease); turn(near.knee, legNear[1], ease);
    turn(far.hip, legFar[0], ease); turn(far.knee, legFar[1], ease);
    turn(right.shoulder, a1[0], action ? Math.min(1, ease * 1.6) : ease); turn(right.elbow, a1[1], ease);
    turn(left.shoulder, a2[0], ease); turn(left.elbow, a2[1], ease);
    held.rotation.z = point - right.shoulder.rotation.z - right.elbow.rotation.z - body.rotation.z;
    if (cape) turn(cape, trail, ease);
    if (guard) guard.position.x = 0.18 + action * 0.08;
    head.rotation.z = Math.sin(time * 1.3 + seed) * 0.025 - body.rotation.z * 0.6;
    // Standing about, they look round now and then.
    head.rotation.y = walking || action || speaking ? 0 : Math.sin(time * 0.5 + seed * 2) ** 5 * 0.45;
  }

  return { root, update };
}

// Kalanath is a man like any other, fought larger. He answers to the same words as the other foes.
export function createShaman() {
  const man = build('kalanath');
  const root = new THREE.Group();
  const tall = joint(root);
  tall.add(man.root);
  tall.scale.setScalar(1.6);
  let fallen = 0;
  function update(dt, time, { intent = null, doing = null, progress = 0, hit = 0, reared = false, down = false } = {}) {
    const casting = doing === 'whisper' || doing === 'nightmare' || doing === 'smoke';
    const raised = casting ? 0.6 + Math.sin(progress * Math.PI) * 0.4 : intent === 'nightmare' ? 1 : intent === 'whisper' ? 0.45 : 0;
    man.update(dt, time, { heading: 0, action: raised, hurt: hit, brace: reared, crouch: down });
    fallen += ((down ? 1 : 0) - fallen) * (1 - Math.exp(-dt * 4));
    tall.rotation.z = fallen * 1.45; // over on his back
    tall.position.y = fallen * 0.18;
  }
  return { root, update };
}

// A general on foot, stood a head over the rest and fought like the other bosses.
export function createGeneral(name) {
  const man = build(name);
  const root = new THREE.Group();
  const tall = joint(root);
  tall.add(man.root);
  tall.scale.setScalar(1.45);
  let fallen = 0, phase = 0;
  function update(dt, time, { intent = null, doing = null, progress = 0, hit = 0, reared = false, down = false, walk = null } = {}) {
    const moved = walk === null ? 0 : Math.abs(walk - phase) / 5;
    if (walk !== null) phase = walk;
    const striking = doing === 'spear' || doing === 'lunge' || doing === 'cleave';
    const calling = doing === 'volley' || doing === 'order' || doing === 'horn';
    const action = striking ? Math.max(0.01, 1 - progress) : calling ? 0.5 + Math.sin(progress * Math.PI) * 0.5 : intent ? 0.7 : 0;
    man.update(dt, time, { heading: 0, moved, action: down ? 0 : action, hurt: hit, brace: reared, crouch: down });
    fallen += ((down ? 1 : 0) - fallen) * (1 - Math.exp(-dt * 4));
    tall.rotation.z = fallen * 1.45; // over on his back
    tall.position.y = fallen * 0.18;
  }
  return { root, update };
}

// Giriba off the arena floor is the figure he is fought as, made man-sized.
function giriba() {
  const boss = createGiriba3D({ shadows: false });
  const root = new THREE.Group();
  const turner = joint(root);
  turner.add(boss.root);
  boss.root.scale.setScalar(0.46);
  let phase = 0, heading = null;
  function update(dt, time, { moved = 0, action = 0, facing = 1, heading: to, speaking = false }) {
    phase += moved * 4;
    const goal = to ?? (facing >= 0 ? -0.45 : Math.PI + 0.45);
    if (heading === null) heading = goal;
    heading += Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading)) * (1 - Math.exp(-dt * 10));
    turner.rotation.y = heading;
    boss.update(dt, time, { doing: action ? 'overhead' : null, progress: 1 - action, walk: moved > 0.002 ? phase : null, speaking });
  }
  return { root, update };
}

export const NAMES = [...Object.keys(LOOKS), 'giriba'];
export const createFigure = (name) => (name === 'giriba' ? giriba() : build(name));
