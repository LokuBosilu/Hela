// The small things that keep a still picture alive: birds, drifting motes, and haze or smoke.
// Each kind is one draw however many there are (haze is a handful of soft sprites).
import * as THREE from 'three';

const WIDE = 28; // the stretch of road the things wrap around, centred on the camera

// Motes drift with a steady wind and a wobble of their own, and come round again.
const PLACES = {
  tank: {
    birds: { colour: 0x3c4a55, count: 7 },
    motes: { colour: 0xfff1b8, count: 45, size: 0.028, drift: [0.25, 0.06], wobble: 0.25, low: -1, high: 3.5, glow: false },
    haze: null,
  },
  forge: {
    birds: null,
    motes: { colour: 0xffa03c, count: 90, size: 0.026, drift: [0.35, 0.55], wobble: 0.35, low: 0, high: 5, glow: true },
    haze: { colour: 0x6a5a68, count: 7, size: 4.5, opacity: 0.2, height: 2.4, depth: -7, speed: 0.45 },
  },
  tower: {
    birds: null,
    motes: { colour: 0xbfffc8, count: 90, size: 0.022, drift: [0.12, 0.05], wobble: 0.5, low: 0, high: 17, glow: true },
    haze: { colour: 0x8fa4c8, count: 8, size: 5.5, opacity: 0.16, height: 0.6, depth: -9, speed: 0.25 },
  },
  granary: {
    birds: null,
    motes: { colour: 0xffb060, count: 90, size: 0.028, drift: [0.15, 0.45], wobble: 0.6, low: 0, high: 7, glow: true },
    haze: { colour: 0xb08a80, count: 10, size: 5.5, opacity: 0.2, height: 1, depth: -8, speed: 0.3 },
  },
  storm: {
    birds: null,
    motes: { colour: 0xd8ecff, count: 110, size: 0.025, drift: [-1.4, 0.2], wobble: 0.4, low: -1, high: 4, glow: false },
    haze: { colour: 0x8aa0b8, count: 10, size: 5.5, opacity: 0.16, height: -1, depth: -8, speed: 0.7 },
  },
  dream: {
    birds: null,
    motes: { colour: 0xd8b0ff, count: 110, size: 0.03, drift: [-0.06, 0.12], wobble: 0.5, low: -3, high: 6, glow: true },
    haze: { colour: 0x9a80c0, count: 12, size: 5.5, opacity: 0.2, height: -1.6, depth: -6, speed: 0.2 },
  },
  wells: {
    birds: null,
    motes: { colour: 0xbfe8d8, count: 110, size: 0.03, drift: [-0.1, -0.5], wobble: 0.3, low: 0, high: 30, glow: true },
    haze: { colour: 0x9ab4c4, count: 10, size: 5.5, opacity: 0.18, height: 0.8, depth: -8, speed: 0.2 },
  },
  pass: {
    birds: { colour: 0x2b2f38, count: 5 },
    motes: { colour: 0xd9cdb4, count: 70, size: 0.022, drift: [1.6, 0.02], wobble: 0.2, low: 0, high: 3.5, glow: false },
    haze: { colour: 0xe4eef2, count: 8, size: 5, opacity: 0.2, height: 0.6, depth: -12, speed: 0.3 },
  },
};

// The night over Lankapura, and the morning after.
const sparks = (colour, count, glow = true) => ({ colour, count, size: 0.022, drift: [0.2, 0.18], wobble: 0.4, low: 0, high: 6, glow });
Object.assign(PLACES, {
  tunnels: { birds: null, motes: sparks(0x9ae0d8, 45), haze: { colour: 0x4a6a70, count: 7, size: 4.5, opacity: 0.16, height: 0.2, depth: -2, speed: 0.2 } },
  harbour: { birds: null, motes: sparks(0xcfe4ff, 60, false), haze: { colour: 0x8aa0b8, count: 9, size: 5.5, opacity: 0.14, height: -0.4, depth: -9, speed: 0.4 } },
  walls: { birds: null, motes: sparks(0xffb050, 60), haze: null },
  gate: { birds: null, motes: sparks(0xffa03c, 80), haze: { colour: 0x8a7080, count: 8, size: 5, opacity: 0.18, height: 1.5, depth: -7, speed: 0.35 } },
  square: { birds: null, motes: sparks(0xffb860, 50), haze: null },
  steps: { birds: null, motes: sparks(0xffa03c, 80), haze: { colour: 0x6a5a68, count: 8, size: 5, opacity: 0.2, height: 2, depth: -8, speed: 0.4 } },
  throne: { birds: null, motes: sparks(0xc8d8ff, 70), haze: null },
  crowning: { birds: { colour: 0x3c4a55, count: 9 }, motes: sparks(0xfff1b8, 60, false), haze: null },
});

const wrap = (x) => ((((x + WIDE / 2) % WIDE) + WIDE) % WIDE) - WIDE / 2;

// Two swept wings, meeting at the body.
function wings() {
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.24, 0.1, 0, -0.07, -0.03, 0, 0, 0, 0, 0.07, -0.03, 0, 0.24, 0.1, 0], 3));
  return shape;
}

export function createLife(scene, place, map) {
  const { birds, motes, haze } = PLACES[place];
  const random = Math.random, dummy = new THREE.Object3D(), group = new THREE.Group();
  scene.add(group);

  const flock = (geometry, material, count) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };
  const flyers = birds && flock(wings(), new THREE.MeshBasicMaterial({ color: birds.colour, side: THREE.DoubleSide, fog: false, transparent: true, opacity: 0.75 }), birds.count);
  const fliers = Array.from({ length: birds?.count ?? 0 }, () => ({ x: random() * WIDE, y: 2.7 + random() * 1.1, speed: 0.6 + random() * 0.5, beat: random() * 6, size: 0.55 + random() * 0.45 }));

  const specks = flock(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({
    color: motes.colour, transparent: true, opacity: 0.8, depthWrite: false, fog: false, blending: motes.glow ? THREE.AdditiveBlending : THREE.NormalBlending,
  }), motes.count);
  const drifting = Array.from({ length: motes.count }, () => ({
    x: random() * WIDE, y: random(), z: -5 + random() * 6, speed: 0.6 + random() * 0.8, phase: random() * 6, size: 0.6 + random() * 0.8,
  }));

  const clouds = Array.from({ length: haze?.count ?? 0 }, (_, i) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: haze.colour, transparent: true, opacity: haze.opacity, depthWrite: false }));
    sprite.scale.set(haze.size * (0.8 + random() * 0.6), haze.size * 0.45, 1);
    group.add(sprite);
    return { sprite, x: (i / haze.count) * WIDE, y: haze.height + random(), z: haze.depth - random() * 4, speed: haze.speed * (0.6 + random() * 0.8) };
  });

  const put = (mesh, i, x, y, z, sx, sy = sx) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(sx, sy, sx);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  };

  return {
    // `time` stands still for people who ask for less motion, and so does everything here.
    update(time, focus, fight) {
      group.visible = !fight; // over a hero's shoulder these would fly past the lens
      if (fight) return;
      fliers.forEach((b, i) => {
        const x = focus + wrap(b.x + time * b.speed - focus);
        put(flyers, i, x, b.y + Math.sin(time * 0.7 + b.beat) * 0.15, -16, b.size, b.size * Math.sin(time * 6 + b.beat));
      });
      if (flyers) flyers.instanceMatrix.needsUpdate = true;
      const tall = motes.high - motes.low;
      drifting.forEach((m, i) => {
        const x = focus + wrap(m.x + time * motes.drift[0] * m.speed + Math.sin(time * 0.9 + m.phase) * motes.wobble - focus);
        const y = motes.low + ((((m.y * tall + time * motes.drift[1] * m.speed) % tall) + tall) % tall);
        put(specks, i, x, y + Math.sin(time * 1.7 + m.phase) * 0.08, m.z, motes.size * m.size);
      });
      specks.instanceMatrix.needsUpdate = true;
      for (const c of clouds) c.sprite.position.set(focus + wrap(c.x + time * c.speed - focus), c.y, c.z);
    },
  };
}
