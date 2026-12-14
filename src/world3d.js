// The world in the same cartoon hand as the figures: ground, walls and timber with rounded edges,
// smooth hills, round-crowned trees, moving water and a painted sky.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { part, joint, ball, bake, egg, block, turned, stroke, bend, ring } from './toon.js';

// Its own random numbers, so that the world is the same on every visit.
let seed = 29;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const between = (a, b) => a + random() * (b - a);
const choose = (list) => list[Math.floor(random() * list.length)];

// There are thousands of these, so they are built coarse.
const pebble = (x, y, z) => new THREE.SphereGeometry(1, 8, 5).scale(x, y, z);
const brick = (w, h, d, round) => new RoundedBoxGeometry(w, h, d, 1, Math.min(round, w / 2, h / 2, d / 2));
const clump = (x, y, z) => new THREE.SphereGeometry(1, 13, 9).scale(x, y, z);
// Things far off or flat on the ground throw no shadow worth drawing.
const shadeless = (group) => { group.traverse((o) => { o.castShadow = false; }); return group; };

// Merges the pieces and lets them catch the sun's shadows.
export function solid(group) {
  bake(group, false);
  group.traverse((o) => { if (o.isMesh && !o.userData.ink) o.receiveShadow = true; });
  return group;
}
export const made = (build) => {
  const group = new THREE.Group();
  build(group);
  return solid(group);
};

// ---- ground and walls ---------------------------------------------------------
// Each is centred on its own middle, like the box it replaces.
export function earth(w, h, d, { body = 0x9a6644, stones = [0xb58a68, 0x7d573f, 0xa87c5a], cap = 0x8fae45 } = {}) {
  return made((g) => {
    part(g, block(w, h, d, 0.08), body, 0, 0, 0, 0.03);
    for (let i = 0; i < w * h * 1.6; i++) {
      const r = between(0.07, 0.17);
      part(g, pebble(r, r * between(0.55, 0.8), 0.04), choose(stones), between(-w / 2 + 0.2, w / 2 - 0.2), between(-h / 2 + 0.15, h / 2 - 0.3), d / 2, 0);
    }
    const darker = (by) => new THREE.Color(body).multiplyScalar(by).getHex();
    if (h > 1.2 && w > 1) for (const [at, shade] of [[0.12, 0.82], [-0.2, 0.66]]) {
      // Each layer lies in gently uneven lengths.
      for (let x = -w / 2; x < w / 2; x += 2.4) {
        const long = Math.min(2.4, w / 2 - x), top = h * at + between(-0.08, 0.08);
        part(g, brick(long, top + h / 2, 0.03, 0.015), darker(shade), x + long / 2, (top - h / 2) / 2, d / 2 + 0.006 + (0.5 - at) * 0.02, 0);
      }
    }
    if (h > 1) for (let x = -w / 2 + between(0.5, 1.5); x < w / 2 - 0.4; x += between(1.6, 3.4)) {
      const big = between(0.14, 0.26);
      part(g, pebble(big * 1.3, big * 0.8, 0.09), choose(stones), x, between(-h / 2 + 0.4, h / 2 - 0.7), d / 2 + 0.02, 0.022);
      if (cap === null) continue;
      const root = x + between(0.4, 1), low = between(0.35, 0.8);
      if (root < w / 2 - 0.2) part(g, stroke([[root, h / 2 - 0.15, d / 2 + 0.03], [root + between(-0.15, 0.15), h / 2 - 0.15 - low * 0.6, d / 2 + 0.04], [root + between(-0.3, 0.3), h / 2 - 0.15 - low, d / 2 + 0.02]], [0.035, 0.022, 0.006]), darker(0.55), 0, 0, 0, 0);
    }
    if (cap === null) return;
    part(g, block(w + 0.06, 0.17, d + 0.06, 0.07), cap, 0, h / 2 - 0.07, 0, 0.025);
    // The turf hangs over the front edge in scallops.
    for (let x = -w / 2 + 0.14; x < w / 2 - 0.08; x += 0.24) part(g, pebble(0.14, between(0.08, 0.15), 0.06), cap, x, h / 2 - 0.15, d / 2 + 0.01, 0);
  });
}

export function bricks(w, h, d, { mortar = 0x6d6358, stones = [0xb8aa92, 0xa89a84, 0xc2b398, 0x9d917e], moss = 0x7b9a48 } = {}) {
  return made((g) => {
    part(g, block(w - 0.04, h - 0.04, d - 0.04, 0.05), mortar, 0, 0, 0, 0.03);
    const rows = Math.max(1, Math.round(h / 0.45)), rise = h / rows, long = 0.8;
    for (let row = 0; row < rows; row++) {
      const y = -h / 2 + rise * (row + 0.5);
      for (let x = -w / 2 - (row % 2 ? long / 2 : 0); x < w / 2; x += long) {
        const from = Math.max(-w / 2, x), to = Math.min(w / 2, x + long);
        if (to - from < 0.15) continue;
        const colour = choose(stones);
        for (const z of [d / 2 - 0.02, -d / 2 + 0.02]) part(g, brick(to - from - 0.05, rise - 0.06, 0.14, 0.06), colour, (from + to) / 2, y, z, 0.012);
      }
    }
    part(g, block(w + 0.06, 0.14, d + 0.06, 0.06), stones[2], 0, h / 2 - 0.05, 0, 0.022);
    if (moss !== null) for (let i = 0; i < w * 2; i++) part(g, pebble(between(0.08, 0.17), 0.05, 0.07), moss, between(-w / 2 + 0.15, w / 2 - 0.15), h / 2 + 0.02, d / 2, 0);
  });
}

export function planks(w, h, d, { woods = [0x9a6238, 0x8a5430, 0xaa7042], iron = 0x4a4644 } = {}) {
  return made((g) => {
    const count = Math.max(1, Math.round(w / 0.42)), wide = w / count;
    for (let i = 0; i < count; i++) part(g, block(wide - 0.025, h - between(0, 0.04), d, 0.06), choose(woods), -w / 2 + wide * (i + 0.5), 0, 0, 0.022);
    for (const y of h > 0.7 ? [-h / 2 + 0.22, h / 2 - 0.22] : [0]) {
      part(g, block(w + 0.02, 0.11, 0.06, 0.025), iron, 0, y, d / 2 + 0.01, 0.01);
      for (let i = 0; i < count; i++) part(g, pebble(0.035, 0.035, 0.03), 0xa7a29c, -w / 2 + wide * (i + 0.5), y, d / 2 + 0.05, 0);
    }
  });
}

export function carved(w, h, d, { stone = 0xc9933f, line = 0x7d531f } = {}) {
  return made((g) => {
    part(g, block(w, h, d, 0.12), stone, 0, 0, 0, 0.03);
    const coil = [], most = Math.min(w, h) * 0.34;
    for (let a = 0; a <= Math.PI * 5; a += 0.45) {
      const r = 0.05 + (a / (Math.PI * 5)) * most;
      coil.push([Math.cos(a) * r, Math.sin(a) * r, d / 2 + 0.012]);
    }
    part(g, stroke(coil, [0.03, 0.035, 0.035]), line, 0, 0, 0, 0);
    for (const [x, y, long, tall] of [[0, 0.4, 0.84, 0.035], [0, -0.4, 0.84, 0.035], [-0.4, 0, 0.035, 0.84], [0.4, 0, 0.035, 0.84]]) {
      part(g, block(w * long, h * tall, 0.04, 0.012), line, w * x, h * y, d / 2 + 0.005, 0);
    }
  });
}

// ---- far things ---------------------------------------------------------------
// A row of smooth hills, one draw for the lot.
export function hills(x0, x1, z, base, height, colour, gap = height * 1.5) {
  return shadeless(made((g) => {
    for (let x = x0; x < x1; x += gap * between(0.7, 1.15)) {
      part(g, egg(gap * between(0.75, 1.1), height * between(0.7, 1.25), gap * 0.45), colour, x, base, z + between(-1, 1), 0);
    }
  }));
}

// A sky painted once: a gradient, a sun and soft clouds.
export function sky({ stops, sun = null, clouds = null, stars = 0 }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const g = canvas.getContext('2d');
  const fade = g.createLinearGradient(0, 0, 0, canvas.height);
  for (const [at, colour] of stops) fade.addColorStop(at, colour);
  g.fillStyle = fade;
  g.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < stars; i++) {
    g.fillStyle = `rgba(255,244,224,${between(0.35, 0.95)})`;
    g.beginPath();
    g.arc(between(0, canvas.width), between(0, canvas.height * 0.55), between(0.7, 1.8), 0, Math.PI * 2);
    g.fill();
  }
  if (sun) {
    const [u, w, size, colour, halo] = sun, x = u * canvas.width, y = w * canvas.height;
    const round = g.createRadialGradient(x, y, size * 0.8, x, y, size * 4.5);
    round.addColorStop(0, halo);
    round.addColorStop(1, 'rgba(255,230,180,0)');
    g.fillStyle = round;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = colour;
    g.beginPath();
    g.arc(x, y, size, 0, Math.PI * 2);
    g.fill();
  }
  if (clouds) {
    g.filter = 'blur(3px)';
    for (let i = 0; i < 7; i++) {
      const x = (i + between(0.1, 0.9)) * (canvas.width / 7), y = between(0.08, 0.42) * canvas.height, size = between(26, 52);
      g.fillStyle = clouds;
      g.beginPath();
      for (const [dx, dy, r] of [[-1.5, 0.15, 0.6], [-0.7, -0.15, 0.85], [0.2, -0.35, 1.05], [1.1, -0.1, 0.8], [1.8, 0.2, 0.5]]) {
        g.moveTo(x + dx * size + r * size, y + dy * size);
        g.arc(x + dx * size, y + dy * size, r * size, 0, Math.PI * 2);
      }
      g.rect(x - size * 1.7, y + size * 0.1, size * 3.7, size * 0.6);
      g.fill();
    }
    g.filter = 'none';
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// Moving water: bands of light that drift and glint over a colour that deepens downward.
// Call `update(time)` each frame.
export function water(w, h, { top = 0x6fb4ac, deep = 0x24505c, glint = 0xf6ead0, level = false } = {}) {
  const material = new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      time: { value: 0 }, top: { value: new THREE.Color(top) }, deep: { value: new THREE.Color(deep) },
      glint: { value: new THREE.Color(glint) }, size: { value: new THREE.Vector2(w, h) }, level: { value: level ? 1 : 0 },
    }]),
    vertexShader: `
      varying vec2 at;
      uniform vec2 size;
      #include <fog_pars_vertex>
      void main() {
        at = uv * size;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      varying vec2 at;
      uniform float time, level;
      uniform vec2 size;
      uniform vec3 top, deep, glint;
      #include <fog_pars_fragment>
      void main() {
        // How far below the surface on an upright face; a level sheet keeps one depth.
        float depth = mix(size.y - at.y, 0.35, level);
        vec3 colour = mix(top, deep, smoothstep(0.0, 2.2, depth));
        float wave = sin(at.x * 2.6 + time * 0.9 + sin(at.y * 11.0 + time * 0.6) * 2.4) + sin(at.x * 0.9 - time * 0.4 + at.y * 17.0);
        float band = smoothstep(1.55, 1.8, wave) * (1.0 - smoothstep(0.1, 1.6, depth) * (1.0 - level));
        colour = mix(colour, glint, band * 0.45);
        // A bright line along the surface.
        colour = mix(colour, glint, (1.0 - level) * (1.0 - smoothstep(0.02, 0.09, depth + sin(at.x * 3.0 + time * 1.6) * 0.02)) * 0.8);
        gl_FragColor = vec4(colour, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const geo = new THREE.PlaneGeometry(w, h);
  if (level) geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  return { mesh, update: (time) => { material.uniforms.time.value = time; } };
}

// ---- wind ---------------------------------------------------------------------
export const wind = { value: 0 }; // the time the plants move by
const blown = new Map();
function windy(material) {
  if (blown.has(material)) return blown.get(material);
  const moving = material.clone();
  moving.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.vertexShader = `uniform float wind;\n${shader.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 stood = (modelMatrix * vec4(transformed, 1.0)).xyz;
      float gust = sin(wind * 1.3 + stood.x * 0.55 + stood.z * 0.3) * 0.02 + sin(wind * 3.3 + stood.x * 2.1) * 0.004;
      transformed.x += gust * clamp(stood.y, 0.0, 4.0) / length(modelMatrix[0].xyz);`);
  };
  moving.customProgramCacheKey = () => `wind ${material.type}`;
  blown.set(material, moving);
  return moving;
}

// ---- plants and rocks -----------------------------------------------------------
const LEAVES = [0x6c9a3f, 0x588a3a, 0x7eab48], DARK = [0x3f5c3c, 0x34503a, 0x4a6842], BARK = 0x8a5a36;

function crownOf(g, leaves, x, y, spread) {
  for (const [dx, dy, dz, r] of [[0, 0, 0, 1], [-0.7, -0.25, 0.1, 0.7], [0.72, -0.2, -0.05, 0.72], [-0.2, 0.55, 0.15, 0.68], [0.35, 0.35, -0.25, 0.7]]) {
    part(g, clump(r * spread, r * spread * 0.88, r * spread * 0.8), choose(leaves), x + dx * spread, y + dy * spread, dz * spread, 0.008);
  }
}
const tree = (spread, leaves) => (g) => {
  const lean = between(-0.08, 0.08);
  part(g, stroke([[0, 0, 0], [lean, 0.3, 0], [lean * 0.4, 0.62, 0]], [0.09, 0.06, 0.04]), BARK, 0, 0, 0, 0.007);
  part(g, stroke([[lean, 0.3, 0], [lean + 0.14, 0.5, 0.02]], [0.035, 0.02]), BARK, 0, 0, 0, 0.004);
  crownOf(g, leaves, lean * 0.4, 0.72, spread);
};
const palm = (lean) => (g) => {
  const top = [lean, 0.82, 0];
  part(g, stroke([[0, 0, 0], [lean * 0.25, 0.3, 0], [lean * 0.65, 0.58, 0], top], [0.065, 0.045, 0.04, 0.035]), BARK, 0, 0, 0, 0.007);
  for (let i = 1; i < 6; i++) part(g, ring(0.052 - i * 0.003, 0.008).rotateX(Math.PI / 2), 0x6e4528, lean * (i / 6) ** 1.6, i * 0.13, 0, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + between(-0.2, 0.2), x = Math.cos(a), z = Math.sin(a), long = between(0.3, 0.42);
    const rise = i % 2 ? 0.14 : 0.07;
    part(g, stroke([top, [top[0] + x * long * 0.45, top[1] + rise, z * long * 0.45], [top[0] + x * long, top[1] - 0.04, z * long], [top[0] + x * long * 1.25, top[1] - 0.18, z * long * 1.25]], [0.02, 0.07, 0.055, 0.004], 0.45), choose(LEAVES), 0, 0, 0, 0.005);
  }
  for (const [dx, dz] of [[0.05, 0.03], [-0.04, 0.04], [0, -0.05]]) part(g, egg(0.045, 0.05, 0.045), 0x9a6c2e, top[0] + dx, top[1] - 0.05, dz, 0.005);
};
const bush = (g) => {
  for (const [x, y, r] of [[0, 0.5, 0.5], [-0.55, 0.3, 0.36], [0.55, 0.32, 0.38], [-0.2, 0.66, 0.34], [0.28, 0.6, 0.32]]) part(g, clump(r, r * 0.85, r * 0.8), choose(LEAVES), x, y, between(-0.1, 0.1), 0.018);
};
const rock = (g) => {
  const lumpy = (r, turn) => bend(new THREE.IcosahedronGeometry(r, 3), (p) => {
    p.multiplyScalar(1 + 0.13 * Math.sin(p.x * 5 / r + turn) * Math.sin(p.y * 4 / r) + 0.09 * Math.sin(p.z * 6 / r + turn * 2));
    p.y = Math.max(p.y, -r * 0.45);
  });
  part(g, lumpy(0.6, 1).scale(1.15, 0.85, 0.95), 0xa1968a, 0, 0.27, 0, 0.03);
  part(g, lumpy(0.34, 4), 0x8d8276, 0.55, 0.15, 0.2, 0.026);
  part(g, egg(0.3, 0.07, 0.25), 0x7b9a48, -0.14, 0.75, 0.04, 0);
};
const grass = (g) => {
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.14, tip = between(0.6, 1);
    part(g, stroke([[x * 0.5, 0, 0], [x, tip * 0.6, between(-0.1, 0.1)], [x * 1.9, tip, 0]], [0.07, 0.045, 0.004], 0.5), choose(LEAVES), 0, 0, 0, 0);
  }
};
const flower = (g) => {
  part(g, stroke([[0, 0, 0], [0.05, 0.4, 0], [0, 0.75, 0]], [0.04, 0.035, 0.03]), 0x588a3a, 0, 0, 0, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    part(g, egg(0.14, 0.14, 0.08), 0xd8453a, Math.cos(a) * 0.14, 0.82 + Math.sin(a) * 0.14, 0, 0);
  }
  part(g, egg(0.09, 0.09, 0.09), 0xf1c14a, 0, 0.82, 0.07, 0);
};
// Lily pads are flat; they are sized by width.
const lily = (bloom) => (g) => {
  part(g, turned([[0.001, 0], [0.5, 0], [0.48, 0.05], [0.001, 0.03]], 0), 0x55904a, 0, 0, 0, 0);
  if (!bloom) return;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    part(g, egg(0.09, 0.13, 0.09), 0xf2a9b8, Math.cos(a) * 0.1, 0.13, Math.sin(a) * 0.1, 0);
  }
  part(g, egg(0.07, 0.09, 0.07), 0xf5d36a, 0, 0.14, 0, 0);
};

const GROWN = {
  tree: [3, tree(0.27, LEAVES)], treeFat: [3, tree(0.33, LEAVES)], treeDark: [3, tree(0.3, DARK)],
  palm: [2, palm(0.1)], palmTall: [2, palm(-0.06)], palmBend: [2, palm(0.3)],
  bush: [2, bush], bushLarge: [2, bush], rockA: [2, rock], rockC: [2, rock], rockE: [2, rock],
  grass: [3, grass], flower: [1, flower], lilySmall: [1, lily(false)], lilyLarge: [1, lily(true)],
};
const nursery = new Map(); // a few of each are built, and the rest share their shapes

// A plant or rock under the names the levels use, or null where we have none of our own.
// `tint` washes it in a level's own light.
export function grow(name, tint = null) {
  if (!GROWN[name]) return null;
  const key = `${name}/${tint ?? ''}`;
  if (!nursery.has(key)) {
    const [kinds, build] = GROWN[name];
    nursery.set(key, Array.from({ length: kinds }, () => {
      const model = made(build);
      if (!name.startsWith('rock') && !name.startsWith('lily')) model.traverse((o) => { if (o.isMesh) o.material = windy(o.material); });
      if (tint !== null) model.traverse((o) => { if (o.isMesh && !o.userData.ink) { o.material = o.material.clone(); o.material.color.set(tint); } });
      return { model, bounds: new THREE.Box3().setFromObject(model) };
    }));
  }
  return choose(nursery.get(key));
}

// Open country: a flat sheet strewn with pebbles.
export function ground(w, d, colour, speckle, count = w * d * 0.25) {
  return shadeless(made((g) => {
    part(g, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), colour, 0, 0, 0, 0);
    for (let i = 0; i < count; i++) {
      const r = between(0.08, 0.22);
      part(g, pebble(r, r * 0.25, r * 0.7), choose(speckle), between(-w / 2, w / 2), 0, between(-d / 2, d / 2), 0);
    }
  }));
}

// Hills all round a spot, left open for `open` radians either side of +z, where the wide camera looks from.
export function ringHills(radius, height, colour, open) {
  return shadeless(made((g) => {
    for (let a = open; a <= Math.PI * 2 - open; a += (height * 1.1) / radius) {
      const hill = part(g, egg(height * between(0.9, 1.3), height * between(0.7, 1.25), height * 0.6), colour, Math.sin(a) * radius, -0.4, Math.cos(a) * radius, 0);
      hill.rotation.y = a;
    }
  }));
}

// Turns the lamps down and tints them, for night. Call with no tints to bring back the day.
export function mood(scene, tints = null) {
  const lamps = scene.children.find((o) => o.children.some((c) => c.isDirectionalLight));
  if (!lamps) return;
  for (const lamp of lamps.children.filter((c) => c.isLight)) {
    lamp.userData.day ??= { colour: lamp.color.getHex(), power: lamp.intensity };
    const { colour, power } = lamp.userData.day;
    const at = !tints ? null : tints[lamp.userData.role ?? 'fill'];
    lamp.color.set(at ? at[0] : colour);
    lamp.intensity = power * (at ? at[1] : 1);
  }
}

// Welds scenery that never moves into a few meshes for each stretch of road, so that there is far less
// to draw and the stretches out of sight are skipped. `objects` must be children of `into` or below it.
export function settle(into, objects, stretch = 16) {
  into.updateMatrixWorld(true);
  const back = into.matrixWorld.clone().invert(), batches = new Map();
  for (const object of objects) object.traverse((mesh) => {
    const { material, geometry } = mesh;
    // Clear, rippling and mirrored things are left as they are.
    if (!mesh.isMesh || Array.isArray(material) || material.transparent || material.isShaderMaterial) return;
    const matrix = new THREE.Matrix4().multiplyMatrices(back, mesh.matrixWorld);
    if (matrix.determinant() < 0) return;
    const key = [material.uuid, Object.keys(geometry.attributes).sort(), Boolean(geometry.index), mesh.castShadow, mesh.receiveShadow, Math.floor(matrix.elements[12] / stretch)].join();
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push({ mesh, matrix });
  });
  for (const batch of batches.values()) {
    if (batch.length < 2) continue;
    const [{ mesh }] = batch;
    const whole = new THREE.Mesh(mergeGeometries(batch.map((b) => b.mesh.geometry.clone().applyMatrix4(b.matrix))), mesh.material);
    whole.castShadow = mesh.castShadow;
    whole.receiveShadow = mesh.receiveShadow;
    whole.userData = { ...mesh.userData };
    into.add(whole);
    for (const b of batch) b.mesh.removeFromParent();
  }
}

// ---- fight grounds --------------------------------------------------------------
// What lies about where a boss is fought, centred on him. Tall things stand only behind him (the wide
// camera looks from +z, and a hero's camera from that hero's side), so that nothing blocks a view.
const round = (degrees, radius) => [Math.sin((degrees * Math.PI) / 180) * radius, Math.cos((degrees * Math.PI) / 180) * radius];
function spear(g, x, z, shaft, tip) {
  const lean = between(-0.5, 0.5), tall = between(0.7, 1.1);
  part(g, stroke([[x, -0.05, z], [x + lean * tall, tall, z]], [0.028, 0.025]), shaft, 0, 0, 0, 0.012);
  part(g, egg(0.045, 0.12, 0.045), tip, x + lean * (tall + 0.08), tall + 0.08, z, 0.012).rotation.z = -Math.atan(lean);
}
function standard(g, x, z, cloth) {
  const tall = between(2, 2.6), lean = between(-0.2, 0.2);
  part(g, stroke([[x, -0.05, z], [x + lean, tall, z]], [0.05, 0.035]), 0x4a2c1c, 0, 0, 0, 0.018);
  part(g, ball(0.07), 0xd2a24a, x + lean, tall + 0.05, z, 0.016);
  // A torn banner: strips of different lengths.
  for (let i = 0; i < 4; i++) {
    const long = between(0.45, 0.85);
    part(g, block(0.17, long, 0.03, 0.012), cloth, x + lean * 0.85 + 0.13 + i * 0.17, tall - 0.12 - long / 2, z, 0.012);
  }
}
function wheel(g, x, z, wood) {
  const lying = joint(g, x, 0.1, z);
  lying.rotation.set(-Math.PI / 2 + between(0.1, 0.35), between(0, 3), 0, 'YXZ');
  part(lying, ring(0.45, 0.07), wood, 0, 0, 0, 0.02);
  for (let a = 0; a < Math.PI; a += Math.PI / 4) part(lying, stroke([[-Math.cos(a) * 0.43, -Math.sin(a) * 0.43, 0], [Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0]], [0.03, 0.03]), wood, 0, 0, 0, 0.008);
}

export function fightGround(theme) {
  return made((g) => {
    const night = theme === 'forge';
    // Low litter lies all round.
    for (let i = 0; i < 26; i++) {
      const [x, z] = round(i * 13.8 + between(-5, 5), between(6, 11));
      if (night && i % 3 === 0 && i * 13.8 > 100 && i * 13.8 < 260) spear(g, x, z, 0x4a2c1c, 0x97a1b2);
      else if (night) part(g, brick(between(0.3, 0.9), 0.09, between(0.1, 0.18), 0.03), choose([0x523420, 0x3a251a]), x, 0.05, z, 0.012).rotation.y = between(0, 3);
      else part(g, pebble(between(0.12, 0.34), between(0.08, 0.2), between(0.12, 0.3)), choose([0x8a837a, 0x9d968c, 0x6d655c]), x, 0.04, z, 0.018);
    }
    if (night) {
      for (const [degrees, radius] of [[72, 7.5], [155, 8], [205, 9], [255, 7]]) wheel(g, ...round(degrees, radius), 0x3a251a);
      for (const [degrees, radius] of [[152, 10], [178, 12], [208, 9.5]]) standard(g, ...round(degrees, radius), 0x9c2f2a);
      // Carts thrown on their sides.
      for (const [degrees, radius] of [[165, 9], [196, 11]]) {
        const [x, z] = round(degrees, radius);
        const cart = joint(g, x, 0.55, z);
        cart.rotation.set(0, between(0, 3), between(0.3, 0.6));
        for (let i = 0; i < 4; i++) part(cart, brick(0.36, 1.1, 0.14, 0.05), choose([0x6b472d, 0x523420]), -0.57 + i * 0.38, 0, 0, 0.022);
        part(cart, ring(0.4, 0.07), 0x3a251a, 0.3, 0.2, 0.14, 0.02);
      }
    } else {
      // Cairns for the clan's dead, and their spears left standing.
      for (const [degrees, radius] of [[150, 9], [168, 11.5], [188, 8.5], [204, 12], [214, 9.5]]) {
        const [x, z] = round(degrees, radius);
        for (let i = 0; i < 4; i++) part(g, clump(0.44 - i * 0.08, 0.24 - i * 0.02, 0.38 - i * 0.06), i % 2 ? 0x9d968c : 0x8a837a, x + between(-0.07, 0.07), 0.2 + i * 0.4, z, 0.026);
        spear(g, x + 0.55, z, 0x6a4428, 0x97a1b2);
      }
      for (const [degrees, radius] of [[160, 13], [199, 13.5]]) standard(g, ...round(degrees, radius), 0xb8392f);
    }
  });
}
