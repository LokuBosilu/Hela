// Everything you see that is not a companion: painted textures, the level's solids, the old tank
// around them and the plants from Kenney's Nature Kit (CC0). Rules stay in sim.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { solids, leader } from './sim.js';
import { part, lit, hull, inkMaterial, block, egg, ball, ring, stroke, turned } from './toon.js';
import { earth, bricks, planks, carved, hills, sky, water, grow, made, solid, settle } from './world3d.js';
import palm from '../models/tree_palm.glb';
import palmTall from '../models/tree_palmTall.glb';
import palmBend from '../models/tree_palmBend.glb';
import treeFat from '../models/tree_fat.glb';
import tree from '../models/tree_default.glb';
import bushLarge from '../models/plant_bushLarge.glb';
import bush from '../models/plant_bush.glb';
import grass from '../models/grass_large.glb';
import rockA from '../models/rock_largeA.glb';
import rockC from '../models/rock_largeC.glb';
import rockE from '../models/rock_largeE.glb';
import lilySmall from '../models/lily_small.glb';
import lilyLarge from '../models/lily_large.glb';
import obelisk from '../models/statue_obelisk.glb';
import column from '../models/statue_columnDamaged.glb';
import canoe from '../models/canoe.glb';
import flower from '../models/flower_redA.glb';
import campfire from '../models/campfire_logs.glb';
import log from '../models/log_large.glb';
import logStack from '../models/log_stack.glb';
import treeDark from '../models/tree_default_dark.glb';

const MODELS = { palm, palmTall, palmBend, treeFat, tree, bushLarge, bush, grass, rockA, rockC, rockE, lilySmall, lilyLarge, obelisk, column, canoe, flower, campfire, log, logStack, treeDark };
// Kit material names repainted for a warm evening by the water.
const PAINT = {
  leafsGreen: 0x4f7a3a, leafsDark: 0x35603a, grass: 0x6f8f3e, woodBark: 0x8a5433, woodBarkDark: 0x5c3826,
  stone: 0x9a8f80, stoneDark: 0x6e665d, dirt: 0x8d6a47, wood: 0x9a6238, woodDark: 0x6a4127,
  colorRed: 0xc8473c, colorYellow: 0xe0a93a,
};

// ---- painted textures ----------------------------------------------------------------
let seed = 11;
export const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
export const pick = (list) => list[Math.floor(rand() * list.length)];

export function canvasTexture(w, h, paint, repeat = true) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'), w, h);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  if (repeat) map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}
export function blot(g, x, y, rx, ry, fill, turn = 0) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  g.fill();
}
export const softDot = () => canvasTexture(64, 64, (g, w, h) => {
  const fade = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  fade.addColorStop(0, 'rgba(255,255,255,1)');
  fade.addColorStop(0.45, 'rgba(255,255,255,.7)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, w, h);
}, false);

// Stands plants, rocks and the kit's ruins where asked: [model, x, y, z, height]. Trees, bushes and
// rocks are our own rounded ones; the other pieces come from the kit and are shaded to match.
export function loadKit(add, PROPS, repaint = {}) {
  const loader = new GLTFLoader();
  const tint = repaint.leafsDark ? 0x9a86a0 : null; // the night levels wash everything
  return Promise.all(Object.entries(MODELS).map(async ([name, bytes]) => {
    const { scene: model } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
    model.traverse((mesh) => {
      if (!mesh.isMesh) return;
      const old = mesh.material;
      mesh.material = lit(new THREE.Color(repaint[old.name] ?? PAINT[old.name] ?? old.color).getHex());
      mesh.receiveShadow = true;
    });
    if (INKED[name]) {
      const meshes = [];
      model.traverse((mesh) => { if (mesh.isMesh) meshes.push(mesh); });
      const tall = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()).y;
      for (const mesh of meshes) {
        const line = new THREE.Mesh(hull(mesh.geometry, (0.028 * tall) / INKED[name]), inkMaterial);
        line.userData.ink = true;
        mesh.add(line);
      }
    }
    return [name, { model, bounds: new THREE.Box3().setFromObject(model) }];
  })).then((loaded) => {
    const kit = Object.fromEntries(loaded);
    for (const [name, x, y, z, height] of PROPS) {
      const { model, bounds } = grow(name, tint) ?? kit[name];
      // Lily pads are flat, so they are sized by width.
      const scale = name.startsWith('lily') ? 0.7 / (bounds.max.x - bounds.min.x) : height / (bounds.max.y - bounds.min.y);
      const prop = model.clone();
      prop.scale.multiplyScalar(scale);
      prop.rotation.y = name === 'canoe' ? 0.25 : name === 'obelisk' ? 0 : GROWN_FLAT.test(name) ? rand() * Math.PI * 2 : (rand() - 0.5) * 1.2;
      if (z < -9) prop.traverse((o) => { o.castShadow = false; }); // too far off to matter
      add(prop, x, y - bounds.min.y * scale, z);
    }
  });
}
const GROWN_FLAT = /^(lily|log|campfire)/;
// The kit pieces to ink, and about how tall each stands, to give the line its width.
const INKED = { obelisk: 2.6, column: 2, canoe: 0.55, log: 0.4, logStack: 0.7 };

export function createScenery(scene, level) {
  scene.background = sky({
    stops: [[0, '#5b97c4'], [0.5, '#bfd8d6'], [0.72, '#f6dcae'], [1, '#f4b98a']],
    sun: [0.78, 0.2, 30, '#fff4d0', 'rgba(255,225,150,0.85)'], clouds: 'rgba(255,248,236,0.9)',
  });
  scene.fog = new THREE.Fog(0xcfe0d6, 100, 200);
  const placed = []; // what this level stands in the scene
  const add = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); scene.add(object); placed.push(object); return object; };
  const span = (b) => [b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0];
  const centre = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2];
  const line = (colour, points) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map((p) => new THREE.Vector3(...p))), new THREE.LineBasicMaterial({ color: colour }));
    scene.add(l);
    return l;
  };
  const WOOD = 0x6e452a;
  const post = (w, h, d, x, y, z, colour = WOOD) => add(made((g) => part(g, block(w, h, d, Math.min(w, h, d) * 0.4), colour, 0, 0, 0, 0.022)), x, y, z);

  // ---- the tank ----------------------------------------------------------------
  const surface = water(200, 75, { level: true, top: 0x6fb4ac, deep: 0x6fb4ac });
  add(surface.mesh, 30, -1.3, -27);
  // Seen side-on, everything under the waterline reads as deep water rather than sky.
  const face = water(200, 14);
  add(face.mesh, 30, -8.3, 1.6);
  // The far bund that holds the water, and the hills behind it.
  add(earth(160, 1.9, 4, { stones: [0xa87c5a, 0x8c6648] }), 30, -0.75, -24);
  add(hills(-60, 130, -36, -0.4, 1.9, 0x5f8f5c, 5), 0, 0, 0);
  add(hills(-70, 140, -50, 0, 2.9, 0x7fa5a0, 8), 0, 0, 0);

  // ---- the level's solids --------------------------------------------------------
  const skins = { floor: earth, stone: bricks, wall: bricks, ledge: bricks, bridge: planks, gate: planks };
  for (const b of level.static) {
    if (b.kind === 'screen') continue;
    add(skins[b.kind](...span(b)), ...centre(b));
  }

  // Creepers hang from a beam on two posts behind the path.
  const screen = level.static.find((b) => b.kind === 'screen');
  const width = screen.x1 - screen.x0, middle = (screen.x0 + screen.x1) / 2;
  const tall = screen.y1 - screen.y0 + 0.2;
  const creepers = add(made((g) => {
    for (let x = -width / 2 + 0.1; x < width / 2; x += 0.17) {
      const drop = tall * (0.82 + rand() * 0.18), sway = (rand() - 0.5) * 0.2, z = (rand() - 0.5) * 0.14;
      part(g, stroke([[x, tall / 2, z], [x + sway, tall / 2 - drop * 0.5, z], [x - sway * 0.4, tall / 2 - drop, z]], [0.022, 0.018, 0.008]), 0x3f6a2e, 0, 0, 0, 0);
      for (let at = 0.08; at < drop; at += 0.14 + rand() * 0.1) {
        const leaf = part(g, egg(0.1, 0.06, 0.03), pick([0x4f8434, 0x66a040, 0x3f7030, 0x7cae48]), x + (rand() - 0.5) * 0.14, tall / 2 - at, z + 0.03, 0.012);
        leaf.rotation.z = (rand() - 0.5) * 2;
      }
    }
  }), middle, (screen.y0 + screen.y1) / 2, (screen.z0 + screen.z1) / 2);
  // Its own materials, so that it can turn faint for Darani.
  const leafage = [];
  creepers.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; leafage.push(o.material); } });
  for (const x of [screen.x0, screen.x1]) post(0.18, 4.4, 0.18, x, 0.9, screen.z0);
  post(width + 0.36, 0.18, 0.18, middle, screen.y1 + 0.15, screen.z0);

  const doors = level.doors.map((d) => {
    const mesh = add(skins[d.kind](d.x1 - d.x0, d.height, d.z1 - d.z0), (d.x0 + d.x1) / 2, d.height / 2, (d.z0 + d.z1) / 2);
    return { ...d, mesh };
  });
  // The stone slides along the path, in a groove.
  const blocks = level.blocks.map((b) => {
    const mesh = add(carved(b.width, b.height, b.size), b.start + b.width / 2, b.height / 2, 0);
    line(0x3a2c20, [[b.start, 0.03, b.size / 2 + 0.05], [b.end + b.width, 0.03, b.size / 2 + 0.05]]);
    return { ...b, mesh };
  });

  // The causeway comes up out of the water.
  const [causeway] = level.bridges;
  const sunk = add(planks(...span(causeway)), centre(causeway)[0], -1.55, centre(causeway)[2]);
  for (const x of [causeway.x0 + 0.15, causeway.x1 - 0.15]) for (const z of [causeway.z0, causeway.z1]) post(0.2, 1.8, 0.2, x, -1.2, z);

  const levers = level.levers.map((l) => {
    const arm = add(made((g) => {
      part(g, stroke([[0, 0, 0], [0, 0.9, 0]], [0.065, 0.055]), 0x5a3a24, 0, 0, 0, 0.02);
      part(g, ball(0.16), 0xeab445, 0, 0.92, 0, 0.022);
    }), l.x, 0, -0.8);
    post(0.62, 0.2, 0.42, l.x, 0.1, -0.8, 0x8d857a);
    return { ...l, arm };
  });

  const targets = level.targets.map((t) => {
    const parts = [
      line(0x4a2f1d, [[t.x, t.y, 0], t.tie]),
      add(made((g) => {
        part(g, ring(0.28, 0.085), 0xd8452f, 0, 0, 0, 0.022);
        part(g, ring(0.13, 0.05), 0xfaf0dc, 0, 0, 0, 0);
        part(g, ball(0.06), 0xd8452f, 0, 0, 0, 0);
      }), t.x, t.y, 0),
    ];
    post(0.2, t.y, 0.2, t.x, t.y / 2, -0.6);
    return { ...t, parts };
  });

  // ---- the oath stone ------------------------------------------------------------
  const oathX = (level.exit.x0 + level.exit.x1) / 2;
  add(new THREE.Mesh(new THREE.CircleGeometry(1.7, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2c56a, transparent: true, opacity: 0.45, depthWrite: false })), oathX, 0.015, -0.8);
  post(0.1, 2.8, 0.1, oathX + 1.4, 1.4, -1.6);
  const pennant = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-1.1, -0.25), new THREE.Vector2(0, -0.6)]);
  add(new THREE.Mesh(new THREE.ShapeGeometry(pennant), lit(0xb8392f, THREE.DoubleSide)), oathX + 1.4, 2.8, -1.6);

  // ---- plants, rocks and ruins from the kit ---------------------------------------
  const PROPS = [
    // [model, x, y, z, height]
    ['obelisk', oathX, 0, -1.9, 2.6], ['column', oathX - 2.6, 0, -3.6, 2.4], ['column', oathX + 3, 0, -3.8, 1.7],
    ['palmTall', 0.8, 0, -4.4, 3.4], ['bushLarge', 2.6, 0, -4, 0.9], ['rockC', 5.2, 0, -4.5, 0.45], ['palm', 7.6, 0, -4.5, 2.6],
    ['treeFat', 16.6, 0, -4.5, 2.2], ['bush', 18, 0, -4.2, 0.6], ['rockA', 24.6, 0, -4.6, 0.7], ['palmBend', 28, 0, -4.5, 2.8],
    ['tree', 31, 0, -4.5, 2.3], ['bushLarge', 33, 0, -4.5, 0.8], ['palm', 40, -1.3, -12, 4], ['rockE', 39.2, -1.3, -7, 1],
    ['palmTall', 44.5, 0, -4.5, 3.6], ['bushLarge', 46.5, 0, -4, 1], ['treeFat', 49, 0, -4.5, 2.4], ['palmBend', 58.6, 0, -4.4, 3],
    ['canoe', 41, -1.3, -3.4, 0.55], ['canoe', 7, -1.3, -9, 0.6],
    ['rockA', 10.5, -1.45, -8, 1], ['rockE', -3, -1.3, -6, 1.4], ['rockC', 63, -1.3, -5, 2],
  ];
  for (let i = 0; i < 70; i++) PROPS.push([pick(['lilySmall', 'lilyLarge']), rand() * 64 - 2, -1.28, -6 - rand() * 13, 0.1]);
  for (let x = -20; x < 80; x += 2.1) PROPS.push([pick(['palm', 'palmTall', 'palmBend', 'treeFat', 'tree', 'tree']), x + rand(), 0.15, -23 - rand() * 2, 2.2 + rand() * 2]);
  for (const b of level.static.filter((f) => f.kind === 'floor')) {
    for (let x = b.x0 + 0.5; x < b.x1 - 0.3; x += 0.9 + rand()) PROPS.push([pick(['grass', 'grass', 'grass', 'flower']), x, 0, pick([0.75, -4.75]) + rand() * 0.1, 0.16 + rand() * 0.12]);
  }

  const ready = loadKit(add, PROPS);

  // Match the moving parts to the game state.
  function update(s, time, dt) {
    const now = solids(s);
    for (const d of doors) {
      const b = now.find((o) => o.id === d.id);
      d.mesh.visible = Boolean(b);
      if (b) { d.mesh.scale.y = b.y1 / d.height; d.mesh.position.y = b.y1 / 2; }
    }
    for (const b of blocks) b.mesh.position.x = s.blockX[b.id] + b.width / 2;
    const ease = 1 - Math.exp(-dt * 6);
    sunk.position.y += ((s.on[causeway.id] ? centre(causeway)[1] : -1.55) - sunk.position.y) * ease;
    for (const l of levers) l.arm.rotation.z = s.on[l.sets] ? -0.7 : 0.7;
    for (const t of targets) for (const part of t.parts) part.visible = !s.on[t.sets];
    for (const material of leafage) material.opacity = leader(s) === 'darani' ? 0.6 : 1;
    creepers.rotation.z = Math.sin(time * 1.1) * 0.01;
    surface.update(time);
    face.update(time);
  }

  const moving = new Set([creepers, sunk, ...doors.map((d) => d.mesh), ...blocks.map((b) => b.mesh), ...levers.map((l) => l.arm), ...targets.flatMap((t) => t.parts)]);
  return { update, ready: ready.then(() => settle(scene, placed.filter((o) => !moving.has(o)))) };
}
