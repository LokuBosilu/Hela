// Sparks, dust, embers and wisps: a fixed pool of soft dots that fly, fade and are used again.
import * as THREE from 'three';

// count and speed shape a burst; rise pulls up (or down); grow is how much a dot swells as it fades.
export const KINDS = {
  hit: { colour: 0xffc04a, count: 18, speed: 4.5, life: 0.45, size: 0.3, rise: -9, grow: 0, glow: true },
  block: { colour: 0xbfe2ff, count: 16, speed: 3.8, life: 0.4, size: 0.28, rise: -6, grow: 0, glow: true },
  hurt: { colour: 0xff5a45, count: 12, speed: 3, life: 0.5, size: 0.3, rise: -5, grow: 0, glow: true },
  step: { colour: 0xc7b59a, count: 2, speed: 0.5, life: 0.45, size: 0.22, rise: 0.3, grow: 1.6, glow: false },
  dust: { colour: 0xc7b59a, count: 9, speed: 1.3, life: 0.8, size: 0.55, rise: 0.4, grow: 1.4, glow: false },
  ember: { colour: 0xff8a2c, count: 1, speed: 0.35, life: 1.8, size: 0.16, rise: 0.7, grow: -0.5, glow: true },
  wisp: { colour: 0x9fe08a, count: 1, speed: 0.25, life: 1.6, size: 0.24, rise: 0.8, grow: -0.3, glow: true },
};

export function createEffects(scene, map, cap = 220, random = Math.random) {
  const pool = Array.from({ length: cap }, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    sprite.visible = false;
    scene.add(sprite);
    return { sprite, age: 0, life: 0, v: new THREE.Vector3(), kind: null };
  });
  let next = 0;

  // Flat shapes that swell and fade: the sweep of a blade, and a ring on the ground.
  const flat = (geometry, count) => Array.from({ length: count }, () => {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, age: 0, life: 0, size: 1, turn: 0, next: 0 };
  });
  const blades = flat(new THREE.RingGeometry(0.52, 0.72, 32, 1, -0.5, Math.PI * 1.15), 3);
  const waves = flat(new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), 3);
  const marks = [...blades, ...waves];
  const mark = (list, colour, life, size) => {
    const oldest = list.reduce((a, b) => (b.mesh.visible ? (a.mesh.visible && b.age > a.age ? b : a) : b));
    Object.assign(oldest, { age: 0, life, size });
    oldest.mesh.material.color.set(colour);
    oldest.mesh.visible = true;
    return oldest;
  };

  // With the pool full, the oldest dot is taken.
  function spawn(kind, x, y, z) {
    const dot = pool[next];
    next = (next + 1) % cap;
    const around = random() * Math.PI * 2, up = random() * 2 - 0.6, fast = kind.speed * (0.4 + random() * 0.6);
    dot.v.set(Math.cos(around) * fast, up * fast, Math.sin(around) * fast);
    Object.assign(dot, { kind, age: 0, life: kind.life * (0.7 + random() * 0.6) });
    dot.sprite.position.set(x, y, z);
    dot.sprite.scale.setScalar(kind.size);
    dot.sprite.material.color.set(kind.colour);
    dot.sprite.material.blending = kind.glow ? THREE.AdditiveBlending : THREE.NormalBlending;
    dot.sprite.material.opacity = kind.glow ? 1 : 0.55;
    dot.sprite.visible = true;
  }

  return {
    // The sweep of a blade at a point, turned to face whoever is looking.
    slash(x, y, z, facing, colour = 0xfff1d0, size = 1.3) {
      const blade = mark(blades, colour, 0.28, size);
      blade.mesh.position.set(x, y, z);
      blade.mesh.quaternion.copy(facing);
      blade.turn = 0.6 + random() * 0.8;
      blade.mesh.rotateZ(blade.turn);
    },
    wave(x, z, size = 3, colour = 0xffd9a0) {
      mark(waves, colour, 0.5, size).mesh.position.set(x, 0.06, z);
    },
    burst(name, x, y, z, count = KINDS[name].count) {
      for (let i = 0; i < count; i++) spawn(KINDS[name], x, y, z);
    },
    // A steady stream of `rate` a second, for fires and the like.
    stream(name, x, y, z, rate, dt) {
      if (random() < rate * dt) spawn(KINDS[name], x + (random() - 0.5) * 0.5, y, z);
    },
    update(dt) {
      for (const m of marks) {
        if (!m.mesh.visible) continue;
        m.age += dt;
        const gone = m.age / m.life;
        if (gone >= 1) { m.mesh.visible = false; continue; }
        const blade = blades.includes(m);
        m.mesh.scale.setScalar(m.size * (blade ? 0.8 + gone * 0.45 : 0.15 + 0.85 * Math.sqrt(gone)));
        if (blade) m.mesh.rotateZ(-dt * 7);
        m.mesh.material.opacity = (blade ? 0.9 : 0.6) * (1 - gone);
      }
      for (const dot of pool) {
        if (!dot.kind) continue;
        dot.age += dt;
        if (dot.age >= dot.life) {
          dot.kind = null;
          dot.sprite.visible = false;
          continue;
        }
        const gone = dot.age / dot.life;
        dot.v.y += dot.kind.rise * dt;
        dot.sprite.position.addScaledVector(dot.v, dt);
        dot.sprite.scale.setScalar(dot.kind.size * (1 + dot.kind.grow * gone));
        dot.sprite.material.opacity = (dot.kind.glow ? 1 : 0.55) * (1 - gone);
      }
    },
    clear() {
      for (const m of marks) m.mesh.visible = false;
      for (const dot of pool) {
        dot.kind = null;
        dot.sprite.visible = false;
      }
    },
    live: () => pool.filter((dot) => dot.kind).length,
  };
}

// A halo of light to hang on a lamp, a flame or the sun.
export function halo(map, colour, size, opacity = 0.7) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: colour, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  sprite.scale.setScalar(size);
  return sprite;
}
