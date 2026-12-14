// The cast page: each figure large, beside the reference portrait, running through its moves.
import * as THREE from 'three';
import { createFigure } from './figures3d.js';
import { figureLights } from './toon.js';

const NAMES = ['ravana', 'makara', 'darani'];
const MOVES = [
  { label: 'Standing', pose: {} },
  { label: 'Walking', pose: { walk: true } },
  { label: 'Jumping', pose: { airborne: true } },
  { label: 'Pushing', pose: { pushing: true } },
  { label: 'Using their skill', pose: { action: 1 } },
  { label: 'Turned away', pose: { heading: Math.PI / 2 } },
];

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('view'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd9d5cc);
scene.add(figureLights());
const camera = new THREE.OrthographicCamera(-3, 3, 2, -0.3, 0.1, 50);
camera.position.z = 10;

const puppets = NAMES.map((name, i) => {
  const puppet = createFigure(name);
  puppet.root.position.x = (i - 1) * 1.6;
  scene.add(puppet.root);
  return puppet;
});

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  const aspect = innerWidth / innerHeight;
  const width = Math.max(5, 2.5 * aspect), height = width / aspect;
  Object.assign(camera, { left: -width / 2, right: width / 2, top: 0.8 + height / 2, bottom: 0.8 - height / 2 });
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

let fixed = null, clock = 0;
function frame(dt) {
  clock += dt;
  const move = fixed ?? Math.floor(clock / 2.6) % MOVES.length;
  const { label, pose } = MOVES[move];
  document.getElementById('move').textContent = label;
  for (const puppet of puppets) puppet.update(dt, clock, { ...pose, moved: pose.walk ? dt * 3 : 0 });
  renderer.render(scene, camera);
}
let last = performance.now();
renderer.setAnimationLoop((now) => {
  frame(Math.min(Math.max((now - last) / 1000, 0), 0.05));
  last = now;
});

document.getElementById('next').onclick = () => { fixed = ((fixed ?? Math.floor(clock / 2.6)) + 1) % MOVES.length; };
window.cast = { show(i) { fixed = i; for (let n = 0; n < 40; n++) frame(1 / 60); } };
