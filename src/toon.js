// The shared drawing kit: cel shading, ink lines and the rounded shapes every figure is built from.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const INK = 0x2a1a17;
export const WHITE = 0xfaf4e8;

// Three bands of light.
export const bands = new THREE.DataTexture(new Uint8Array([105, 190, 255]), 3, 1, THREE.RedFormat);
bands.magFilter = bands.minFilter = THREE.NearestFilter;
bands.needsUpdate = true;

const materials = new Map();
export function lit(colour, side = THREE.FrontSide) {
  const key = `${colour}/${side}`;
  if (!materials.has(key)) materials.set(key, new THREE.MeshToonMaterial({ color: colour, gradientMap: bands, side }));
  return materials.get(key);
}
const painted = new Map(); // baked pieces carry their colour on their corners
function mixed(side) {
  if (!painted.has(side)) painted.set(side, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: bands, side }));
  return painted.get(side);
}
const edged = new Map(); // the same, with a rim of light round the edge, for characters
function rimmed(side) {
  if (edged.has(side)) return edged.get(side);
  const material = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: bands, side });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      float edge = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
      float caught = smoothstep(0.58, 0.72, edge) * smoothstep(-0.2, 0.5, normal.y + normal.x * 0.4);
      outgoingLight += mix(diffuseColor.rgb, vec3(1.0, 0.86, 0.66), 0.6) * caught * 0.42;
      #include <opaque_fragment>`);
  };
  edged.set(side, material);
  return material;
}
export const inkMaterial = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

// One normal per corner, so that the ink line does not split open at hard edges.
function welded(geo) {
  const copy = geo.clone();
  copy.deleteAttribute('uv');
  copy.deleteAttribute('normal');
  const merged = mergeVertices(copy, 1e-3);
  merged.computeVertexNormals();
  return merged;
}
// The ink line: the same shape pushed out along its normals by `width`, drawn inside out.
export function hull(geo, width) {
  const out = welded(geo);
  const at = out.attributes.position, normal = out.attributes.normal;
  for (let i = 0; i < at.count; i++) {
    at.setXYZ(i, at.getX(i) + normal.getX(i) * width, at.getY(i) + normal.getY(i) * width, at.getZ(i) + normal.getZ(i) * width);
  }
  return out;
}

// A piece of a figure. `rim` is the width of its ink line. It is inked when the figure is baked.
export function part(parent, geo, colour, x = 0, y = 0, z = 0, rim = 0.022, side = THREE.FrontSide) {
  const mesh = new THREE.Mesh(geo, lit(colour, side));
  mesh.position.set(x, y, z);
  mesh.userData.part = { colour, rim, side };
  parent.add(mesh);
  return mesh;
}
export const joint = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// Merges the pieces hanging on each joint into one coloured shape and one ink line, so that a figure
// costs a draw or two per joint rather than two per piece. Call once, when it has been built.
export function bake(root, rim = true) {
  const joints = [];
  root.traverse((o) => { if (o.children.some((c) => c.userData.part)) joints.push(o); });
  const colour = new THREE.Color();
  for (const owner of joints) {
    const pieces = owner.children.filter((c) => c.userData.part);
    const fills = new Map(), lines = [];
    for (const mesh of pieces) {
      const { colour: hex, rim, side } = mesh.userData.part;
      mesh.updateMatrix();
      const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      geo.deleteAttribute('uv');
      colour.set(hex);
      const count = geo.attributes.position.count, shades = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) colour.toArray(shades, i * 3);
      geo.setAttribute('color', new THREE.BufferAttribute(shades, 3));
      geo.clearGroups();
      if (!fills.has(side)) fills.set(side, []);
      fills.get(side).push(geo.applyMatrix4(mesh.matrix));
      if (rim) lines.push(hull(mesh.geometry, rim).applyMatrix4(mesh.matrix));
      owner.remove(mesh);
    }
    for (const [side, list] of fills) {
      const body = new THREE.Mesh(mergeGeometries(list), (rim ? rimmed : mixed)(side));
      body.castShadow = true;
      owner.add(body);
    }
    if (lines.length) {
      const line = new THREE.Mesh(mergeGeometries(lines), inkMaterial);
      line.userData.ink = true;
      owner.add(line);
    }
  }
  return root;
}

// The soft patch a figure stands on.
const shade = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false });
const disc = new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2);
export function shadow(parent, long, wide, x = 0) {
  const mesh = new THREE.Mesh(disc, shade);
  mesh.scale.set(long, 1, wide);
  mesh.position.set(x, 0.012, 0);
  parent.add(mesh);
  return mesh;
}

// ---- shapes ---------------------------------------------------------------------
export const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export const ball = (r) => new THREE.SphereGeometry(r, 16, 12);
export const egg = (x, y, z) => new THREE.SphereGeometry(1, 18, 14).scale(x, y, z);
export const block = (w, h, d, round = Math.min(w, h, d) * 0.4) => new RoundedBoxGeometry(w, h, d, 3, round);
export const ring = (r, thick, arc = Math.PI * 2) => new THREE.TorusGeometry(r, thick, 6, 24, arc);
export const flatRing = (r, thick) => ring(r, thick).rotateX(Math.PI / 2);
// A turned shape from [radius, height] points, bottom to top.
export const turned = (points, smooth = 3) => {
  const line = points.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(smooth ? new THREE.SplineCurve(line).getPoints(points.length * smooth) : line, 22);
};
// A limb that hangs from its joint, rounded at both ends so that bends leave no gap.
export function limb(top, bottom, h) {
  const points = [];
  for (let i = 0; i <= 4; i++) { const a = (i / 4 - 1) * Math.PI / 2; points.push([Math.max(0.001, bottom * Math.cos(a)), -h + bottom * Math.sin(a)]); }
  for (let i = 0; i <= 4; i++) { const a = (i / 4) * Math.PI / 2; points.push([Math.max(0.001, top * Math.cos(a)), top * Math.sin(a)]); }
  return turned(points, 0);
}
// A rounded stroke through some points, its thickness running through `radii`. `flat` squashes it in z.
export function stroke(points, radii, flat = 1) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => v(...p)));
  const along = 16, around = 10;
  const geo = new THREE.TubeGeometry(curve, along, 1, around);
  const at = geo.attributes.position, p = new THREE.Vector3();
  for (let i = 0; i <= along; i++) {
    const t = i / along, k = t * (radii.length - 1), j = Math.min(radii.length - 2, Math.floor(k));
    const r = THREE.MathUtils.lerp(radii[j], radii[j + 1], k - j), centre = curve.getPointAt(t);
    for (let n = 0; n <= around; n++) {
      const index = i * (around + 1) + n;
      p.fromBufferAttribute(at, index).sub(centre).multiplyScalar(r);
      p.z *= flat;
      p.add(centre);
      at.setXYZ(index, p.x, p.y, p.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}
// Moves every point of a shape, then smooths the result.
export function bend(geo, move) {
  const merged = welded(geo), at = merged.attributes.position, p = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) { move(p.fromBufferAttribute(at, i)); at.setXYZ(i, p.x, p.y, p.z); }
  merged.computeVertexNormals();
  return merged;
}
// A ball of fur or curls: a sphere with a tufted surface.
export const shaggy = (r, detail = 7) => bend(new THREE.IcosahedronGeometry(r, detail), (p) => {
  const u = p.clone().normalize();
  p.multiplyScalar(1 + 0.11 * Math.abs(Math.sin(u.x * 11) * Math.sin(u.y * 13) * Math.sin(u.z * 12)) + 0.03 * Math.sin((u.x + u.y * 2) * 7));
});
// A flat shape with softened edges, for blades.
export function plate(draw, depth) {
  const shape = new THREE.Shape();
  draw(shape);
  return new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: depth / 2, bevelSize: 0.012, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, -depth / 2);
}

// An eye that reads from across the arena: white, iris and a brow. It looks along +x; `side` is +1 or -1 in z.
export function eye(head, x, y, z, side, size, brow) {
  part(head, egg(size * 0.6, size, size), WHITE, x, y, z, 0.008);
  part(head, ball(size * 0.55), INK, x + size * 0.45, y - size * 0.05, z - side * size * 0.1, 0);
  part(head, stroke([[x + 0.01, y + size * 1.25, z - side * size * 1.2], [x + 0.03, y + size * 1.7, z], [x - 0.02, y + size * 1.5, z + side * size * 1.4]], [size * 0.35, size * 0.48, size * 0.22]), brow, 0, 0, 0, 0);
}

// The soft rig the figures are lit by: warm from the front right, a cool edge from behind.
export function figureLights() {
  const group = new THREE.Group();
  const sun = new THREE.DirectionalLight(0xffe6c4, 2.1);
  sun.position.set(3, 6, 5);
  const back = new THREE.DirectionalLight(0xbcd4ff, 0.7);
  back.position.set(-5, 3, -4);
  sun.userData.role = 'sun';
  back.userData.role = 'rim';
  group.add(new THREE.AmbientLight(0xffeee6, 1.55), sun, sun.target, back, back.target);
  return group;
}

// Blinking, and a mouth that works while its owner speaks. Both are hidden pieces shown for a moment,
// so they cost nothing the rest of the time. Call before baking; call what it returns every frame.
export function lively(head, skin, { x, y, z, size }, mouth = null, seed = 0) {
  const lids = joint(head);
  for (const side of [-1, 1]) {
    part(lids, egg(size * 0.75, size * 1.1, size * 1.1), skin, x + size * 0.4, y, side * z, 0);
    part(lids, stroke([[x + size * 1.05, y - size * 0.1, side * (z - size)], [x + size * 1.2, y - size * 0.3, side * z], [x + size * 0.95, y - size * 0.1, side * (z + size)]], [size * 0.1, size * 0.18, size * 0.1]), INK, 0, 0, 0, 0);
  }
  const open = mouth && joint(head);
  if (open) part(open, egg(mouth.size * 0.6, mouth.size * 0.75, mouth.size), 0x4a1712, mouth.x, mouth.y, 0, 0);
  lids.visible = false;
  if (open) open.visible = false;
  return (time, speaking = false) => {
    lids.visible = (time + seed) % 3.9 < 0.13;
    if (open) open.visible = speaking && Math.sin(time * 15) > -0.25;
  };
}
