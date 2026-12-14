// Cameras, the company, dialogue and controls. The road's rules live in sim.js, the boss fight's in
// battle.js, the levels in levels/, their look in scenery*.js.
import * as THREE from 'three';
import { createState, step, aim, canSwitch, leader, placeOf, solids } from './sim.js';
import { createBattle, act, moves, actor, intent, viewOf, INTENT, CLUES, FIGHTS, HEARTS } from './battle.js';
import { TANK, nextScene, objective } from './levels/tank.js';
import { FORGE } from './levels/forge.js';
import { PASS } from './levels/pass.js';
import { TOWER } from './levels/tower.js';
import { createTowerScenery } from './scenery-tower.js';
import { WELLS } from './levels/wells.js';
import { createWellsScenery } from './scenery-wells.js';
import { GRANARY } from './levels/granary.js';
import { createGranaryScenery } from './scenery-granary.js';
import { DREAM } from './levels/dream.js';
import { createDreamScenery } from './scenery-dream.js';
import { VIEWS, statements } from './dream.js';
import { hidden } from './stealth.js';
import { createScenery, softDot } from './scenery.js';
import { createEffects, halo } from './effects.js';
import { createLife } from './life.js';
import { HIT, lunge, swing, draw as bowDraw, flight, knock, reach } from './blows.js';
import { wind } from './world3d.js';
import { createForgeScenery } from './scenery-forge.js';
import { createPassScenery } from './scenery-pass.js';
import { createFigure, createShaman, createGeneral } from './figures3d.js';
import { createTouch } from './touch.js';
import { createRider } from './riders3d.js';
import { createBoss3D, createGiriba3D, createKadira3D } from './boss3d.js';
import { figureLights } from './toon.js';
import { createFinish } from './finish.js';
import { createSound, createRoadEars, emit, makeNoise, SOUNDS } from './sound.js';
import { RECORDINGS } from './clips.js';

import { HALF, SLIPS } from './storm.js';
import { STORM } from './levels/storm.js';
import { createStormScenery } from './scenery-storm.js';

import { TUNNELS, HARBOUR, WALLS, GATE, SQUARE, STEPS, THRONE, CROWNING } from './levels/lankapura.js';
import { FALLS } from './throne.js';
import { createPalaceScenery } from './scenery-throne.js';
import { createCityScenery } from './scenery-city.js';
import { SEEN, WOUNDS, BLOWS, KNOCKS, WARN, doubt } from './city.js';
import { threatened } from './throne.js';

const $ = (id) => document.getElementById(id);
const ALL = ['ravana', 'makara', 'darani', 'kambili', 'chara', 'peshali'];
// The levels in order, each under its own address.
const LEVELS = {
  '': { level: TANK, look: createScenery, cast: ALL.slice(0, 3), name: 'The Old Tank', won: 'Prologue complete: The Old Tank', goal: 'The fort is taken.' },
  '#granary': { level: GRANARY, look: createGranaryScenery, cast: ['makara'], name: 'The Burning Granary', won: 'Battle won: The Burning Granary', goal: 'The villagers live. Makara cannot go back.' },
  '#forge': { level: FORGE, look: createForgeScenery, cast: ALL.slice(0, 4), name: 'The Siege of the Forge', won: 'Battle won: The Siege of the Forge', goal: 'The field is yours.' },
  '#pass': { level: PASS, look: createPassScenery, cast: ALL.slice(0, 4), name: 'Dead of the Pass', won: 'Battle won: Dead of the Pass', goal: 'Giriba walks with you.' },
  '#tower': { level: TOWER, look: createTowerScenery, cast: ['chara'], name: 'The Tower of Crows', won: 'Battle won: The Tower of Crows', goal: 'The priests are blind.' },
  '#wells': { level: WELLS, look: createWellsScenery, cast: ['ravana', 'peshali'], name: 'The Black Wells', won: 'Battle won: The Black Wells', goal: 'Makara lives. The wells run clear.' },
  '#dream': { level: DREAM, look: createDreamScenery, cast: ['darani'], name: 'The War of Dreams', won: 'Battle won: The War of Dreams', goal: 'The dream is broken. Vishwajith walks with you.' },
  '#storm': { level: STORM, look: createStormScenery, cast: ['ravana'], name: 'The Battle of the Storm', won: 'Battle won: The Battle of the Storm', goal: 'The sea is closed. Mega comes with you.' },
  '#tunnels': { level: TUNNELS, look: createCityScenery, cast: ['chara'], name: 'Lankapura: The Tunnels', won: 'Stage won: The water tunnels', goal: 'The way in is open.' },
  '#harbour': { level: HARBOUR, look: createCityScenery, cast: ['mega'], name: 'Lankapura: The Harbour', won: 'Stage won: The harbour', goal: 'No help can come to them.' },
  '#walls': { level: WALLS, look: createCityScenery, cast: ['darani'], name: 'Lankapura: The Walls', won: 'Stage won: The walls', goal: 'The walls are clear.' },
  '#gate': { level: GATE, look: createCityScenery, cast: ['giriba'], name: 'Lankapura: The Gate', won: 'Stage won: The gate', goal: 'The gate is down.' },
  '#square': { level: SQUARE, look: createCityScenery, cast: ['makara'], name: 'Lankapura: The Square', won: 'Stage won: The square', goal: 'The swords are down.' },
  '#steps': { level: STEPS, look: createPalaceScenery, cast: ['ravana', 'makara', 'darani', 'kambili', 'peshali'], name: 'Lankapura: The Palace Steps', won: 'Stage won: The palace steps', goal: 'Both generals have fallen.' },
  '#throne': { level: THRONE, look: createPalaceScenery, cast: ['ravana'], name: 'Lankapura: The Throne Hall', won: 'Lanka is free', goal: 'Lanka is free.' },
  '#crowning': { level: CROWNING, look: createScenery, cast: ['ravana', 'makara', 'darani'], name: 'The First Morning', won: 'The end of Game One', goal: 'The end of Game One.' },
};
const here = LEVELS[location.hash] ? location.hash : '';
const HASHES = Object.keys(LEVELS);
const onward = HASHES[(HASHES.indexOf(here) + 1) % HASHES.length];
const { level: LEVEL, cast: CAST } = LEVELS[here];
// Who takes the field against the boss: usually the same company.
const FIGHTERS = LEVEL.fighters ?? CAST;
const EVERY = [...new Set([...CAST, ...FIGHTERS])];
// A level may call someone by another name.
const called = (who) => LEVELS[here].level.names?.[who] ?? SPEAKER[who];
const ENDING = LEVEL.scenes.at(-1).id;

const HINT = {
  ravana: 'E pulls a lever. Space jumps.',
  makara: 'Walk into a stone to slide it. Space jumps.',
  darani: 'E shoots a rope. Space jumps.',
  kambili: 'E charges. Space leaps.',
  chara: 'Up and down climb ladders. E throws a pebble at a bell.',
  peshali: 'E brews at the pot, and gives a cup to the sick. Tab goes back to the climb.',
};
const SPEAKER = {
  vishwajith: 'Vishwajith', kalanath: 'Kalanath', mega: 'Mega', sailor: 'Sailor', somadatta: 'Somadatta', durjaya: 'Durjaya', kubera: 'King Kubera', kaikasi: 'Kaikasi', farmer: 'Farmer',
  soldier: 'Soldier',
  ravana: 'Ravana', makara: 'Makara', darani: 'Darani', kambili: 'Kambili', chara: 'Chara', peshali: 'Peshali', viraja: 'Viraja',
  girl: 'Bellows girl', burner: 'Charcoal burner', deserter: 'Deserter',
  giriba: 'Giriba', goatherd: 'Goatherd', widow: 'Widow', drumboy: 'Drum boy', keeper: 'Lamp keeper',
};

const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 1, 600);
const scenery = LEVELS[here].look(scene, LEVEL);
// One sun throws the shadows, and follows the camera's subject so that they stay sharp.
const lights = figureLights();
scene.add(lights);
const sun = lights.children.find((l) => l.isDirectionalLight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 });

// Phones close apps without asking, so the level reached is kept on the device.
const SAVE = 'ravana-level';
let saved = '';
try {
  if (here) localStorage.setItem(SAVE, here);
  saved = localStorage.getItem(SAVE) ?? '';
} catch { /* storage can be blocked */ }
if (saved && LEVELS[saved]) $('continue').textContent = `Continue: ${LEVELS[saved].name} ▸`;
else saved = '';
$('continue').onclick = () => { location.hash = saved; };

document.title = `Ravana: ${LEVELS[here].name}`;
$('title').textContent = LEVELS[here].won;
$('other').textContent = onward ? `${LEVELS[onward].name} ▸` : `◂ ${LEVELS[onward].name}`;
const next = LEVELS[onward].name.replace(/^The /, 'the ');
$('onward').textContent = onward ? `On to ${next}` : `Back to ${next}`;
const travel = () => { location.hash = onward; };
addEventListener('hashchange', () => location.reload());

const aimLine = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
  new THREE.LineBasicMaterial({ color: 0x2e7d4f }),
);
scene.add(aimLine);

// ---- figures ------------------------------------------------------------------
const blob = new THREE.CircleGeometry(0.3, 20).rotateX(-Math.PI / 2);
function figure(puppet, wide = 1) {
  const shadow = new THREE.Mesh(blob, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }));
  shadow.scale.setScalar(wide);
  scene.add(puppet.root, shadow);
  return { ...puppet, shadow, last: null, action: 0, pushing: 0 };
}
const figures = Object.fromEntries(EVERY.map((n) => [n, n === 'kambili' ? figure(createRider(n), 2.2) : figure(createFigure(n))]));
for (const n of EVERY) figures[n].who = n; // who is speaking is told by name
// Anyone else who only stands and waits.
const extras = (LEVEL.extras ?? []).map((e) => {
  const f = createFigure(e.name);
  f.root.position.set(e.x, 0, e.z);
  scene.add(f.root);
  return { ...e, f };
});
figures.chara?.root.scale.setScalar(0.88); // the smallest of them
// People waiting on the road. Kambili uses his own figure until he falls in.
const SIZE = { girl: 0.82 };
const waiting = (LEVEL.meetings ?? []).filter((m) => m.who && !m.joins).map((m) => {
  const f = figure(createFigure(m.who === 'deserter' ? 'soldier' : m.who));
  f.root.scale.setScalar(SIZE[m.who] ?? 1);
  f.who = m.who;
  return { ...m, f };
});
// At the pass Giriba fights beside them once the dead rise, and the dead are figures too.
const PASSING = LEVEL.id === 'pass';
if (PASSING) {
  figures.giriba = figure(createFigure('giriba'), 1.5);
  figures.giriba.who = 'giriba';
}
// Where the dead stand, in degrees round the drum: clear of each hero's line to it.
const risen = (PASSING ? [-30, 30, -85, 85, -140, 140, -165, 165] : []).map((degrees) => {
  const f = figure(createFigure('dead'));
  const angle = (degrees * Math.PI) / 180;
  return { f, x: Math.sin(angle) * 1.9, z: Math.cos(angle) * 1.9, up: -2.2 };
});
const marker = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xf2b632 }));
scene.add(marker);

// ---- the boss -------------------------------------------------------------------
const BOSS = LEVEL.boss ? { x: LEVEL.boss.at, z: -1.6 } : null;
// Where each of the company takes a place around him.
const RING = { peshali: [0.3, 3.1], ravana: [-2.6, 1.7], makara: [-3.8, -1.6], darani: [4.2, -1.8], kambili: [2.8, 1.6], giriba: [-0.3, 3.3] };
// In the duel Ravana stands alone, and the others watch from beyond.
const DUEL = { ravana: [-2.6, 1.7], makara: [3.4, -3.4], darani: [5, -2], kambili: [5.4, 0.8] };
// Kalanath is small enough to ring closely; Ravana stands further round, or Darani could not see him past the shaman.
const DREAMT = { ...RING, ravana: [-1.4, 2.8] };
const placeFor = (n) => (battle?.id === 'duel' ? DUEL : battle?.id === 'kalanath' ? DREAMT : RING)[n];
const FACING = -2.45; // three-quarters toward the wide camera, facing the way the party came
// One 3D foe for each of the level's fights.
const FIRST = LEVEL.fights?.[0] ?? LEVEL.boss?.fight ?? 'viraja';
const foes = !BOSS ? {} : PASSING ? { duel: createGiriba3D(), dead: createKadira3D() }
  : LEVEL.id === 'steps' ? { steps1: createGeneral('durjaya'), steps2: createGeneral('viraja') }
  : FIRST === 'kalanath' ? { kalanath: createShaman() } : { viraja: createBoss3D() };
for (const foe of Object.values(foes)) {
  foe.root.position.set(BOSS.x, 0, BOSS.z);
  foe.root.rotation.y = FACING;
  scene.add(foe.root);
}
// Only the one being fought is on the ground; on the road the first of them waits.
function standing() {
  const id = battle?.id ?? FIRST;
  // On the steps both generals are there from the first.
  for (const [name, foe] of Object.entries(foes)) foe.root.visible = name === id || LEVEL.id === 'steps';
  return foes[id];
}
const arrow = new THREE.Group();
arrow.add(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: 0x3a2418 })));
const flame = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: 0xffa02c }));
flame.position.x = 0.35;
arrow.add(flame);
// Fletching, so it can still be seen flying away from the camera.
for (const turn of [0, Math.PI / 2]) {
  const vane = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.03).rotateX(turn), new THREE.MeshBasicMaterial({ color: 0xd8382c }));
  vane.position.x = -0.3;
  arrow.add(vane);
}
arrow.visible = false;
scene.add(arrow);

// ---- effects --------------------------------------------------------------------
const dot = softDot();
const fx = createEffects(scene, dot);
const life = createLife(scene, location.hash.slice(1) || 'tank', dot);
const arrowGlow = halo(dot, 0xff9a2c, 1.3);
arrowGlow.position.x = 0.35;
arrow.add(arrowGlow);
// People who ask their system for less motion get no shake or flash.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let shake = 0;
let turning = 0;
let punch = 0, hold = 0; // the camera's push on a heavy blow, and the moment the blow is held
const heavy = (size, stop) => { if (!calm) { punch = size; hold = stop; } };
let was = null; // which walls stood and which ropes were cut, a moment ago
const jolt = (size) => { if (!calm) shake = Math.max(shake, size); };
const flash = () => { if (!calm) $('flash').animate([{ opacity: 0.55 }, { opacity: 0 }], 450); };

// What a move does when it lands.
function impact(event) {
  const { foe } = FIGHTS[battle.id];
  const at = (n, y) => [BOSS.x + placeFor(n)[0], y, BOSS.z + placeFor(n)[1]];
  // The side of the foe that faces whoever is striking.
  const front = (n, y) => {
    const [dx, dz] = placeFor(n), far = Math.hypot(dx, dz);
    return [BOSS.x + (dx / far) * 0.9, y, BOSS.z + (dz / far) * 0.9];
  };
  const { who, move } = event;
  if (who === 'story') return;
  if (who === foe) {
    const harm = INTENT[move]?.harm ?? 0;
    const near = standing().root.position, aimed = at(struck(event), 1.3);
    if (battle.id !== 'dead' && harm) fx.slash((near.x + aimed[0]) / 2, 1.4, (near.z + aimed[2]) / 2, camera.quaternion, 0xffe2b0, 1.9);
    if (event.blocked) {
      fx.burst('block', ...at(battle.id === 'duel' ? 'ravana' : 'makara', 1.1), 30);
      fx.wave(...at(battle.id === 'duel' ? 'ravana' : 'makara', 0).filter((_, i) => i !== 1), 1.6, 0xbfe2ff);
      jolt(0.12);
      heavy(0.03, 0.1);
    } else if (harm) {
      fx.wave(near.x, near.z, 3 + harm);
      heavy(0.04 + 0.02 * harm, 0.12);
      const hurt = (battle.id === 'dead' ? [...FIGHTERS, 'giriba'] : FIGHTERS).filter((n) => catches(move, n));
      for (const n of hurt) fx.burst('hurt', ...at(n, 1.1));
      fx.burst('dust', near.x, 0.3, near.z, 24);
      jolt(0.16 * harm);
      flash();
    } else fx.burst('dust', BOSS.x, 0.3, BOSS.z, 18);
    return;
  }
  if (move === 'shield' || move === 'parry') fx.burst('block', ...at(who, 1.3));
  else if (move === 'duck') fx.burst('dust', ...at(who, 0.2));
  else if (move === 'split') {
    fx.burst('hit', BOSS.x, 1.2, BOSS.z, 60);
    fx.burst('dust', BOSS.x, 0.4, BOSS.z, 40);
    fx.wave(BOSS.x, BOSS.z, 5);
    jolt(0.5);
    heavy(0.09, 0.18);
  } else if (SHOTS.includes(move)) fx.burst('hit', ...front(who, 2.3));
  else if (CLOSE.includes(move)) {
    if (battle.id !== 'dead') {
      fx.burst('hit', ...front(who, move === 'girth' ? 0.9 : 1.6));
      fx.slash(...front(who, move === 'girth' ? 0.9 : 1.6), camera.quaternion);
      hold = calm ? 0 : 0.07;
    }
    else {
      // In among the dead the blow lands on whoever falls; a brand takes three.
      for (const d of playing.fallers ?? []) {
        fx.burst('dust', BOSS.x + d.x, 0.7, BOSS.z + d.z);
        fx.burst(move === 'brand' ? 'hit' : 'wisp', BOSS.x + d.x, 1, BOSS.z + d.z, 8);
        fx.slash(BOSS.x + d.x, 1, BOSS.z + d.z, camera.quaternion, move === 'brand' ? 0xffa040 : 0xfff1d0);
      }
    }
    jolt(0.08);
  }
}

// Dust and sparks for what has just happened on the road.
function roadEffects() {
  const standing = new Set(solids(s).map((b) => b.id));
  const now = {};
  for (const w of LEVEL.walls ?? []) {
    now[w.id] = standing.has(w.id);
    if (was?.[w.id] && !now[w.id]) {
      for (const z of [-3, -1.6, -0.2]) fx.burst('dust', (w.x0 + w.x1) / 2, 0.9, z, 14);
      fx.burst('hit', (w.x0 + w.x1) / 2, 1.2, 0.5);
      jolt(0.25);
    }
  }
  for (const t of LEVEL.targets ?? []) {
    now[t.sets] = Boolean(s.on[t.sets]);
    if (was && !was[t.sets] && now[t.sets]) fx.burst('hit', t.x, t.y, 0.2);
  }
  was = now;
}

const spot = new THREE.Vector3();
const shown = (object) => { for (let o = object; o; o = o.parent) if (!o.visible) return false; return true; };
function embers(dt) {
  for (const fire of scenery.fires ?? []) {
    fire.getWorldPosition(spot);
    if (Math.abs(spot.x - (rig?.x ?? 0)) < 16 && shown(fire)) fx.stream('ember', spot.x, spot.y + 0.6, spot.z + 0.1, 3, dt);
  }
}

// ---- sound ----------------------------------------------------------------------
const sound = createSound(RECORDINGS);
addEventListener('visibilitychange', () => sound.sleep(document.hidden));
let ears = createRoadEars(LEVEL);
for (const gesture of ['keydown', 'pointerdown']) addEventListener(gesture, () => sound.unlock(), true);
function soundButton() {
  $('sound').textContent = (document.body.classList.contains('touch') ? '' : 'M · ') + (sound.on ? 'Sound on' : 'Sound off');
}
function toggleSound() {
  sound.toggle();
  soundButton();
  sound.play('page');
}
soundButton();

// ---- state, dialogue and input ------------------------------------------------
const touch = createTouch({
  keyDown: (k) => keyDown(k),
  keyUp: (k) => keyUp(k),
  onStart: () => {
    // Phones get a lighter picture from the start, and words for thumbs in place of keys.
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    sun.shadow.mapSize.set(1024, 1024);
    $('reset').textContent = 'Restart';
    $('next').textContent = 'Tap to go on';
    queueMicrotask(soundButton);
  },
});
let s = createState(LEVEL);
let battle = null, queue = [], playing = null, telegraph = null, hearts = HEARTS, message = '';
let presses = {};
let talk = null; // the scene being spoken, and the line it is on
const seen = new Set();
const held = new Set();
let rig = null, blend = null, framed = 'journey ', shotAge = 9;

const press = (what) => { if (!talk) presses = { ...presses, ...what }; };
function cycle(dir) {
  const line = CAST.filter((n) => s.order.includes(n));
  press({ switchTo: line[(line.indexOf(leader(s)) + dir + line.length) % line.length] });
}
function reset() {
  s = createState(LEVEL);
  ears = createRoadEars(LEVEL);
  battle = null;
  queue = [];
  playing = null;
  telegraph = null;
  message = '';
  hearts = HEARTS;
  presses = {};
  talk = null;
  showLine();
  seen.clear();
  shotAge = 9;
  rig = blend = null;
  framed = 'journey ';
  for (const foe of Object.values(foes)) {
    foe.root.position.set(BOSS.x, 0, BOSS.z);
    foe.root.rotation.y = FACING;
  }
  for (const d of risen) Object.assign(d, { up: -2.2, fallen: false });
  stood = 0;
  for (const f of Object.values(figures)) Object.assign(f, { last: null, action: 0, pushing: 0, grounded: null });
  fx.clear();
  shake = 0;
  was = null;
}

function showLine() {
  $('talk').hidden = !talk;
  if (!talk) return;
  const [who, line] = talk.scene.lines[talk.line];
  const name = called(who);
  const portrait = name && $(who)?.querySelector('img');
  $('face').hidden = !portrait;
  if (portrait) $('face').src = portrait.src;
  $('who').textContent = name ?? '';
  $('line').textContent = line;
}
function advance(skip = false) {
  if (!talk) return;
  talk.line += 1;
  if (skip || talk.line >= talk.scene.lines.length) talk = null;
  sound.play('page');
  showLine();
}

// The turn buttons take moves only when nothing else is going on.
const choosing = () => Boolean(battle && !battle.won && !talk && !playing && !queue.length && settled());
function choose(id) {
  if (!choosing()) return;
  const who = actor(battle), before = battle.guard, shaken = battle.shaken, reared = battle.reared;
  const events = act(battle, id);
  if (!events.length) return;
  // Each event carries how things stand once it has played, so the picture does not run ahead.
  const moved = FIGHTS[battle.id].moves[who][id];
  Object.assign(events[0], { guard: Math.max(0, before - (moved.hit ?? 0)), shaken: shaken || Boolean(moved.opens), reared: reared || Boolean(moved.stuns) });
  if (events[1]) events[1].guard = battle.guard;
  queue.push(...events);
}
function chooseNth(i) {
  const move = choosing() && moves(battle)[i];
  if (move) choose(move.id);
}

const KEYS = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down' };
function keyDown(k, repeat = false, shift = false) {
  if (KEYS[k]) held.add(KEYS[k]);
  if (k === 'e' || k === 'enter') held.add('haul'); // held down, to grip a rope or swing an axe
  if (repeat) return;
  if (k === 'r') { reset(); return; }
  if (k === 'm') { toggleSound(); return; }
  if (talk) {
    if (k === ' ' || k === 'e' || k === 'enter') advance();
    if (k === 'escape') advance(true);
    return;
  }
  const number = k.length === 1 ? '1234'.indexOf(k) : -1;
  if (battle) {
    if (number >= 0) chooseNth(number);
    return;
  }
  if (s.phase === 'shot') {
    if (k === ' ' || k === 'e' || k === 'enter') press({ action: true });
    return;
  }
  if (s.phase === 'city') {
    if (s.city.kind === 'square') { if (number >= 0) press({ ask: number }); }
    else if (s.city.kind === 'throne' && (k === ' ' || KEYS[k] === 'up')) press({ jump: true }); // E is held at the stone
    else if (k === ' ' || k === 'e' || k === 'enter') press({ action: true });
    return;
  }
  if (s.phase === 'storm') {
    if (s.storm.part === 'fire') {
      if (k === ' ' || k === 'e' || k === 'enter') press({ action: true });
    } else if (k === ' ' || KEYS[k] === 'up') press({ jump: true });
    return;
  }
  if (s.phase === 'choose') {
    if (number >= 0 && s.dream.choice.asked === null) press({ ask: number });
    if (KEYS[k] === 'left') press({ pick: -1 });
    if (KEYS[k] === 'right') press({ pick: 1 });
    if (k === ' ' || k === 'e' || k === 'enter') press({ action: true });
    return;
  }
  if (s.dream) {
    if (k === ' ' || KEYS[k] === 'up') press({ jump: true });
    if (k === 'e' || k === 'tab' || k === 'enter') press({ turn: shift ? -1 : 1 });
    if (k === 'q') press({ turn: -1 });
    return;
  }
  if (k === ' ' || KEYS[k] === 'up') press({ jump: true });
  if (k === 'e' || k === 'enter') press({ action: true });
  if (number >= 0 && s.order.includes(ALL[number])) press({ switchTo: ALL[number] });
  if (k === 'q' || k === 'tab') cycle(shift ? -1 : 1);
}
const keyUp = (k) => held.delete(k === 'e' || k === 'enter' ? 'haul' : KEYS[k]);
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (KEYS[k] || k === ' ' || k === 'tab' || (talk && k === 'enter')) e.preventDefault();
  keyDown(k, e.repeat, e.shiftKey);
});
addEventListener('keyup', (e) => keyUp(e.key.toLowerCase()));
addEventListener('blur', () => held.clear());
ALL.forEach((n) => { $(n).onclick = () => { press({ switchTo: n }); $(n).blur(); }; });
$('talk').onclick = () => { advance(); $('talk').blur(); };
// The arrow can also be aimed and loosed with the mouse.
const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), facing = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), aimed = new THREE.Vector3();
function point(e, loose) {
  const archery = s.phase === 'shot' || s.storm?.part === 'fire' || s.city?.kind === 'walls';
  if ((!archery && s.phase !== 'choose') || talk || s.won) return;
  ray.setFromCamera(pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
  if (ray.ray.intersectPlane(facing, aimed)) press({ ...(s.phase === 'choose' ? { pickAt: aimed.x } : { aimAt: { x: aimed.x, y: aimed.y } }), ...(loose ? { action: true } : {}) });
}
$('view').addEventListener('pointermove', (e) => point(e, false));
$('view').addEventListener('pointerdown', (e) => point(e, true));
$('reset').onclick = () => { reset(); $('reset').blur(); };
$('sound').onclick = () => { toggleSound(); $('sound').blur(); };
$('again').onclick = reset;
$('other').onclick = travel;
$('onward').onclick = travel;

let padBefore = [];
function gamepad() {
  const pad = navigator.getGamepads?.().find(Boolean);
  if (!pad) return {};
  const b = pad.buttons.map((x) => x.pressed);
  const hit = (i) => b[i] && !padBefore[i];
  if (talk) {
    if (hit(0) || hit(2)) advance();
    if (hit(1)) advance(true);
  } else if (battle) {
    if (hit(0)) chooseNth(0);
    if (hit(2)) chooseNth(1);
  } else if (s.phase === 'shot') {
    if (hit(0) || hit(2)) press({ action: true });
  } else if (s.phase === 'city') {
    if (s.city.kind === 'square') [2, 0, 3].forEach((button, i) => { if (hit(button)) press({ ask: i }); });
    else if (s.city.kind === 'throne') { if (hit(0)) press({ jump: true }); }
    else if (hit(0) || hit(2)) press({ action: true });
  } else if (s.phase === 'storm') {
    if (hit(0)) press(s.storm.part === 'fire' ? { action: true } : { jump: true });
    if (hit(2) && s.storm.part === 'fire') press({ action: true });
  } else if (s.phase === 'choose') {
    if (s.dream.choice.asked === null) [2, 0, 3].forEach((button, i) => { if (hit(button)) press({ ask: i }); });
    if (hit(14) || hit(4)) press({ pick: -1 });
    if (hit(15) || hit(5)) press({ pick: 1 });
    if (hit(0) || hit(2)) press({ action: true });
  } else if (s.dream) {
    if (hit(0)) press({ jump: true });
    if (hit(4)) press({ turn: -1 });
    if (hit(2) || hit(5)) press({ turn: 1 });
  } else {
    if (hit(0)) press({ jump: true });
    if (hit(2)) press({ action: true });
    if (hit(4)) cycle(-1);
    if (hit(5)) cycle(1);
  }
  if (hit(9)) reset();
  padBefore = b;
  const [x = 0, y = 0] = pad.axes;
  return { haul: b[2], left: x < -0.4 || b[14], right: x > 0.4 || b[15], up: y < -0.5 || b[12], down: y > 0.5 || b[13] };
}

// ---- the fight, one move at a time ---------------------------------------------
const LENGTH = 1.2; // seconds each move is on screen
function runBattle(dt) {
  if (playing) {
    // A blow that lands is held for an instant.
    if (hold > 0) { hold -= dt; return; }
    playing.t += dt / LENGTH;
    if (!playing.struck && playing.t >= HIT) {
      playing.struck = true;
      impact(playing.event);
    }
    if (playing.t < 1) return;
    playing = null;
    if (battle.won && !queue.length && !s.won) {
      const next = LEVEL.fights?.[LEVEL.fights.indexOf(battle.id) + 1];
      if (next) {
        // The same ground, and the next fight: what is said in between is in the level.
        s.on[`${battle.id}Done`] = true;
        battle = createBattle(s.clues, next);
        telegraph = intent(battle);
        message = '';
        hearts = HEARTS;
        return;
      }
      s.won = true;
      sound.play('win');
    }
    if (queue.length) return; // the camera turns to whoever is next before the move is played
  }
  const event = queue.shift();
  if (event) {
    playing = { event, t: 0 };
    sound.play(event.move === 'restart' ? 'lose' : event.blocked ? 'blocked' : event.move === 'strike' ? 'sword' : event.move);
    message = event.text;
    if (event.who === FIGHTS[battle.id].foe || event.who === 'story') hearts = battle.hearts;
    return;
  }
  hearts = battle.hearts;
  telegraph = battle.won ? null : intent(battle);
}

// ---- cameras -----------------------------------------------------------------
// One side view for the whole road, on a very long lens. Only the boss changes it: a wide view of
// the ground, and over the shoulder of whoever is acting.
const view = () => (battle && !talk && !nextScene(LEVEL, s, seen) ? viewOf(battle, playing?.event ?? queue[0]) : null);
const framing = () => `${s.phase} ${view() ?? ''}${s.storm?.part ?? ''}`;
const settled = () => !blend && framed === framing();

// Behind a hero, looking past them at him.
function shoulder(n) {
  const [dx, dz] = placeFor(n);
  const far = Math.hypot(dx, dz), ux = dx / far, uz = dz / far; // the way from him to the hero
  const mounted = n === 'kambili' || n === 'giriba'; // both stand high
  const narrow = Math.min(1, camera.aspect);
  const back = (mounted ? 5.6 : 4.5) / Math.sqrt(narrow);
  const dist = Math.max(far + back, 9.6); // never so close that he leaves the frame
  // Raise the picture clear of the move buttons at the foot of the screen.
  const lift = Math.min(0.2, (0.5 * (document.querySelector('nav').offsetHeight + 130)) / innerHeight);
  // Step aside, away from the neighbour, so the hero stands clear of him.
  const side = Math.sign(-ux * uz) * (mounted ? 2 : 1.6) * narrow;
  const fov = 55, height = mounted ? 3.6 : 2.5, y = height - dist * 0.14; // looking a little down
  return {
    yaw: Math.atan2(ux, uz) + Math.atan(side / dist), pitch: Math.asin(0.14), fov,
    half: dist * Math.tan((fov * Math.PI) / 360), wide: 0, lift, x: BOSS.x, y, z: BOSS.z,
  };
}
function wanted() {
  const who = view();
  if (who) return shoulder(who);
  if (s.phase === 'shot') return { yaw: 0, pitch: 0, fov: 2, half: 3, wide: 5.6, lift: 0, x: 14.3, y: LEVEL.shot.floor + 1.8, z: -2 };
  // Down in the valley the whole of the sickbed is in view at once.
  if (s.wells && leader(s) === 'peshali') {
    const half = 2.9, wide = 6.5;
    return { yaw: 0, pitch: 0, fov: 2, half, wide, lift: 0, x: 7, y: Math.max(half, wide / camera.aspect) * (1 - 2 * (talk ? 0.38 : 0.25)), z: -2 };
  }
  if (s.city) {
    let [half, wide, x, ground] = { harbour: [3, 10.8, 12, 0.3], walls: [3.4, 9, 12, 0.24], gate: [3, 7.5, 10.5, 0.24], square: [3, 6.6, 11, 0.42], throne: [3.2, 8, 10.6, 0.2] }[s.city.kind];
    // A phone on its side is wide and short, so step back far enough to keep the towers in.
    if (touch.on) half = Math.max(half, (wide / camera.aspect) * 1.2);
    const shown = Math.max(half, wide / camera.aspect);
    return { yaw: 0, pitch: 0, fov: 2, half, wide, lift: 0, x, y: shown * (1 - 2 * (talk ? Math.max(ground, 0.4) : ground)), z: -2 };
  }
  if (s.storm) {
    // Each part is seen whole, from the side.
    let [half, wide, x] = { night: [3, 9.2, 12], cut: [3, 10.5, 12.75], fire: [3, 10.4, 11] }[s.storm.part];
    if (touch.on) half = Math.max(half, (wide / camera.aspect) * 1.2);
    const shown = Math.max(half, wide / camera.aspect), ground = talk ? 0.4 : 0.32;
    return { yaw: 0, pitch: 0, fov: 2, half, wide, lift: 0, x, y: shown * (1 - 2 * ground), z: -2 };
  }
  if (s.dream && !battle) {
    const choosing = s.phase === 'choose';
    const half = choosing ? 2.6 : 2.8, wide = choosing ? 5.4 : 5.6;
    const shown = Math.max(half, wide / camera.aspect), ground = choosing && s.dream.choice.asked === null && !talk ? 0.46 : talk ? 0.38 : 0.28;
    return { yaw: 0, pitch: 0, fov: 2, half, wide, lift: 0, x: choosing ? 70.4 : s.body.x + 2, y: shown * (1 - 2 * ground) + (choosing ? 0 : Math.max(0, s.body.y) * 0.4), z: -2 };
  }
  if (s.granary) {
    const half = 2.9, wide = 5.8;
    return { yaw: 0, pitch: 0, fov: 2, half, wide, lift: 0, x: s.body.x + s.body.facing * 1.8, y: Math.max(half, wide / camera.aspect) * (1 - 2 * (talk ? 0.38 : 0.25)), z: -2 };
  }
  if (battle) return { yaw: 0, pitch: 0.4, fov: 32, half: 4.5, wide: 5.8, lift: 0, x: (BOSS.x + standing().root.position.x) / 2, y: 1.05, z: BOSS.z }; // half way after him when he rides out
  const c = s.body;
  // On the road the ground sits low in the frame, and higher while someone speaks, clear of the words.
  const half = 2.7, wide = 4.7, shown = Math.max(half, wide / camera.aspect);
  const ground = talk ? 0.38 : 0.25; // how far up the picture the road lies
  return { yaw: 0, pitch: 0, fov: 2, half, wide, lift: 0, x: c.x + 1.4, y: shown * (1 - 2 * ground) + Math.max(0, c.y) * (LEVEL.ladders || LEVEL.wells ? 1 : 0.5) + (LEVEL.wells && c.grounded && c.y > 0 && !talk ? 1.5 : 0), z: -2 };
}
const mixRig = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, k === 'fov' ? a.fov * (b.fov / a.fov) ** t : a[k] + (b[k] - a[k]) * t]));

function aimCamera(dt) {
  const goal = wanted(), next = framing();
  if (next !== framed) {
    blend = rig ? { from: rig, t: 0, length: framed.startsWith(s.phase) ? 0.7 : 1.4 } : null;
    framed = next;
  }
  if (blend) {
    blend.t = Math.min(1, blend.t + dt / blend.length);
    rig = mixRig(blend.from, goal, blend.t * blend.t * (3 - 2 * blend.t));
    if (blend.t === 1) blend = null;
  } else {
    rig = rig ? mixRig(rig, goal, 1 - Math.exp(-dt * 8)) : goal;
  }
  const half = Math.max(rig.half, rig.wide / camera.aspect);
  punch *= Math.exp(-dt * 5);
  const dist = (half / Math.tan((rig.fov * Math.PI) / 360)) * (1 - punch);
  const flat = Math.cos(rig.pitch) * dist;
  turning *= Math.exp(-dt * 7); // the world coming round after a turn
  const yaw = rig.yaw + turning;
  camera.fov = rig.fov;
  camera.near = Math.max(0.5, dist - 40);
  camera.far = dist + 90;
  camera.position.set(rig.x + Math.sin(yaw) * flat, rig.y + Math.sin(rig.pitch) * dist, rig.z + Math.cos(yaw) * flat);
  camera.lookAt(rig.x, rig.y, rig.z);
  sun.position.set(rig.x + 6, rig.y + 12, rig.z + 10);
  sun.target.position.set(rig.x, rig.y, rig.z);
  if (shake > 0.002) {
    camera.position.x += (Math.random() - 0.5) * shake;
    camera.position.y += (Math.random() - 0.5) * shake;
    shake *= Math.exp(-dt * 8);
  }
  camera.setViewOffset(camera.aspect, 1, 0, rig.lift, camera.aspect, 1); // also updates the projection
  // Haze is measured from the camera, which moves a long way between views.
  scene.fog.near = dist + 6;
  scene.fog.far = dist + 58;
}

// ---- drawing -----------------------------------------------------------------
// Puts a figure somewhere and picks its pose from how far it moved.
function pose(f, at, dt, time, extra = {}) {
  const moved = f.last ? Math.abs(at.x - f.last.x) + Math.abs(at.z - f.last.z) : 0;
  const stride = moved < 0.5 ? moved : 0; // a jump in position is a restart, not a step
  f.last = { x: at.x, z: at.z };
  f.action = Math.max(0, f.action - dt / 0.5);
  f.root.position.set(at.x, at.y, at.z);
  const speaking = Boolean(talk) && talk.scene.lines[talk.line][0] === f.who;
  f.update(dt, time, { moved: stride, action: f.action, speaking, ...extra });
  // Dust from the feet, every other pace.
  f.trod = extra.airborne ? 0 : (f.trod ?? 0) + stride;
  if (f.trod > 0.8 && !calm) {
    f.trod = 0;
    fx.burst('step', at.x, at.y + 0.04, at.z + 0.15);
  }
  f.shadow.position.set(at.x, at.y + 0.012, at.z);
}

function show(f, visible) {
  f.root.visible = f.shadow.visible = visible;
}

function animateRoad(dt, time) {
  if (s.storm || s.city) { for (const n of CAST) show(figures[n], false); if (figures.giriba) show(figures.giriba, false); return; } // the scenery has them aboard
  if (figures.giriba) show(figures.giriba, false);
  for (const d of risen) show(d.f, false);
  for (const n of FIGHTERS) if (!CAST.includes(n)) show(figures[n], false);
  for (const n of CAST) {
    const f = figures[n];
    const i = s.order.indexOf(n);
    if (i < 0) {
      // Not joined yet: waiting by the road.
      const meet = (LEVEL.meetings ?? []).find((m) => m.joins === n);
      show(f, Boolean(meet));
      if (meet) pose(f, { x: meet.stand, y: 0, z: -0.4 }, dt, time, { facing: -1 });
      continue;
    }
    show(f, true);
    const c = placeOf(s, n);
    f.pushing = Math.max(0, f.pushing - dt);
    // The leader is in front; the others are a little further back, so they never flicker together.
    pose(f, { x: c.x, y: c.y, z: i ? -0.07 * i : 0.03 }, dt, time, {
      airborne: !c.grounded && !c.climbing, facing: c.facing,
      climbing: c.climbing ? c.y + c.x : null, heading: c.climbing ? Math.PI / 2 : undefined, crouch: Boolean(s.stealth) && hidden(LEVEL, c), unarmed: Boolean(s.granary) && s.won, pushing: f.pushing > 0, charging: n === 'kambili' && Boolean(s.charge),
    });
    f.shadow.visible = c.grounded;
    if (f.grounded === false && c.grounded && !LEVEL.ladders) fx.burst('dust', c.x, c.y + 0.1, 0.3, 6);
    f.grounded = c.grounded;
    if (n === 'kambili' && s.charge) fx.stream('dust', c.x - c.facing * 0.9, c.y + 0.2, 0.4, 45, dt);
  }
  for (const w of waiting) {
    show(w.f, true);
    pose(w.f, { x: w.stand, y: 0, z: -0.5 }, dt, time, { facing: s.body.x > w.stand ? 1 : -1 });
  }
}

const CLOSE = ['staff', 'sword', 'strike', 'duck', 'hammer', 'girth', 'brand', 'pull', 'split', 'fell'];
const SHOTS = ['arrow', 'fire', 'drumshot', 'shadowshot'];
const STUNS = ['fire', 'drumshot', 'shadowshot'];
// The turn about y that makes a figure at (x, z), which faces +x, look along (dx, dz).
const headingTo = (dx, dz) => Math.atan2(-dz, dx);

// How near a foe must come to land a blow: the reach of a sabre from the saddle, or of the axe.
const GAP = { durjaya: { spear: 1.4 }, viraja: { sabre: 2.3, trample: 1.5, lunge: 1.4, cleave: 1.4 }, giriba: { sweep: 1.5, overhead: 1.4 } };
let stood = 0; // the dead still standing, as far as the picture has got
const foeAt = new THREE.Vector3(), flying = new THREE.Vector3(), along = new THREE.Vector3(1, 0, 0);

// How near each of the company comes to strike, so that no horse ends up inside another.
const CLOSEST = { kambili: 2.5, makara: 2 };
// The sweep of a blade takes only whoever is before it; the rest take everyone.
const catches = (move, n) => (battle.id === 'duel' || ['sabre', 'spear', 'lunge'].includes(move) ? n === 'ravana' : true);
// Who a blow from the enemy is aimed at: the shield, if it is up, else Ravana at the head of them.
const struck = (event) => (event.blocked && battle.id !== 'duel' ? 'makara' : 'ravana');
const harmed = (event) => (event && !event.blocked ? INTENT[event.move]?.harm ?? 0 : 0);

// The dead who fall to a blow are the ones nearest whoever strikes it.
function fallers(event) {
  const [dx, dz] = placeFor(event.who);
  const up = risen.filter((d) => !d.fallen).sort((a, b) => Math.hypot(a.x - dx, a.z - dz) - Math.hypot(b.x - dx, b.z - dz));
  return up.slice(0, Math.max(0, stood - event.guard));
}
// As many stand as `count`: those who rise again are the ones who have lain longest.
function muster(count) {
  let up = risen.filter((d) => !d.fallen).length;
  for (const d of risen) {
    if (up >= count) break;
    if (d.fallen) { d.fallen = false; up += 1; }
  }
  for (let i = risen.length - 1; i >= 0 && up > count; i--) {
    if (!risen[i].fallen) { risen[i].fallen = true; up -= 1; }
  }
  stood = count;
}

function animateFight(dt, time) {
  const event = playing?.event;
  const t = playing?.t ?? 0;
  const seeing = view();
  const { foe: name } = FIGHTS[battle.id];
  const foe = standing();
  const blow = event?.who === name ? event.move : null;
  const dead = battle.id === 'dead';
  if (dead && !playing && !queue.length) muster(battle.guard);
  if (dead && event?.guard !== undefined) {
    if (event.who === name || event.who === 'story') { if (t >= HIT) muster(event.guard); }
    else {
      playing.fallers ??= fallers(event);
      if (t >= HIT && stood !== event.guard) {
        for (const d of playing.fallers) d.fallen = true;
        muster(event.guard);
      }
    }
  }

  // The enemy crosses the ground to whoever it strikes, and goes back.
  const gap = blow && GAP[name]?.[blow];
  let home = { x: BOSS.x, z: BOSS.z }, toward = seeing ? Math.atan2(-placeFor(seeing)[1], placeFor(seeing)[0]) : FACING, at = home;
  if (gap) {
    const [dx, dz] = placeFor(struck(event));
    at = reach(home, { x: BOSS.x + dx, z: BOSS.z + dz }, gap, lunge(t));
    toward = headingTo(dx, dz);
  }
  // The general who is not being fought stands behind, or lies where he fell.
  if (LEVEL.id === 'steps') {
    const other = battle.id === 'steps1' ? foes.steps2 : foes.steps1, fell = battle.id === 'steps2';
    other.root.position.set(BOSS.x + (fell ? 0.6 : 1.4), 0, BOSS.z - 4.2);
    other.update(dt, time, { down: fell });
  }
  const travelled = Math.hypot(at.x - BOSS.x, at.z - BOSS.z);
  const moving = gap && lunge(t) > 0.02 && lunge(t) < 0.98;
  foe.root.position.set(at.x, 0, at.z);
  const off = toward - foe.root.rotation.y;
  foe.root.rotation.y += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-dt * 9));

  if (figures.giriba) show(figures.giriba, false);
  for (const n of CAST) if (!FIGHTERS.includes(n)) show(figures[n], false);
  for (const n of dead ? [...FIGHTERS, 'giriba'] : FIGHTERS) {
    const f = figures[n];
    show(f, true);
    const [dx, dz] = placeFor(n);
    const mine = event?.who === n;
    const close = mine && CLOSE.includes(event.move);
    const post = { x: BOSS.x + dx, z: BOSS.z + dz };
    let goal = post;
    if (close) {
      // Up to the enemy, or among the dead up to the one who is about to fall.
      const mark = dead && event.move !== 'split' ? playing.fallers?.[0] : null;
      if (mark) goal = reach(post, { x: BOSS.x + mark.x, z: BOSS.z + mark.z }, 0.75, lunge(t));
      else goal = reach(post, BOSS, event.move === 'split' ? 1.3 : CLOSEST[n] ?? Math.hypot(dx, dz) * 0.55, lunge(t));
    }
    // Those caught by the blow stagger back from it.
    const caught = harmed(event) && blow && catches(blow, n);
    const blocking = event?.blocked && n === struck(event);
    const back = caught ? knock(t) * 0.3 * harmed(event) : blocking ? knock(t) * 0.25 : 0;
    if (back) {
      const far = Math.hypot(dx, dz);
      goal = { x: goal.x + (dx / far) * back, z: goal.z + (dz / far) * back };
    }
    // Walk to the place rather than jump there.
    const from = f.last ?? goal;
    const far = Math.hypot(goal.x - from.x, goal.z - from.z);
    const k = far > 0.001 ? Math.min(1, (dt * 7) / far) : 1;
    if (close && event.move !== 'duck') f.action = swing(t) + dt / 0.5;
    else if (mine && SHOTS.includes(event.move)) f.action = bowDraw(t) + dt / 0.5;
    const spot = { x: from.x + (goal.x - from.x) * k, y: 0, z: from.z + (goal.z - from.z) * k };
    const faceTo = close && dead && playing.fallers?.[0] && event.move !== 'split' ? { x: BOSS.x + playing.fallers[0].x, z: BOSS.z + playing.fallers[0].z } : at;
    const warding = blocking && t > 0.2 && t < 0.85;
    pose(f, spot, dt, time, {
      heading: headingTo(faceTo.x - spot.x, faceTo.z - spot.z), charging: n === 'kambili' && close && lunge(t) < 0.95,
      hurt: caught ? knock(t) : 0, reeling: Boolean(caught) && knock(t) > 0.3,
      crouch: (blocking && battle.id === 'duel' && blow === 'overhead' && t > 0.25 && t < 0.85) || (mine && event.move === 'duck'),
      parry: (warding && battle.id === 'duel' && blow === 'sweep') || (mine && event.move === 'parry'),
      brace: (warding && n === 'makara') || (mine && event.move === 'shield'),
    });
  }
  for (const w of waiting) show(w.f, false);

  // The dead stand where they rose, and when the drum drives them, run at whoever of the company is nearest.
  const drumming = dead && !battle.won;
  const rush = blow === 'claw' || blow === 'surge' ? lunge(t) : 0;
  risen.forEach((d) => {
    const wanted = drumming && !d.fallen ? 0 : -2.2;
    d.up += (wanted - d.up) * (1 - Math.exp(-dt * (d.fallen ? 6 : 3)));
    let to = { x: d.x, z: d.z }, face = d;
    if (rush && !d.fallen) {
      const [px, pz] = [...CAST, 'giriba'].map(placeFor).sort((a, b) => Math.hypot(a[0] - d.x, a[1] - d.z) - Math.hypot(b[0] - d.x, b[1] - d.z))[0];
      to = reach(d, { x: px, z: pz }, blow === 'surge' ? 0.55 : 0.75, rush);
      face = { x: px - d.x, z: pz - d.z };
    }
    const spot = { x: BOSS.x + to.x, y: d.up, z: BOSS.z + to.z };
    pose(d.f, spot, dt, time, { heading: headingTo(face.x, face.z), action: rush && !d.fallen ? swing(t) : 0 });
    show(d.f, dead && d.up > -2.1);
    d.f.shadow.visible = dead && d.up > -0.1;
    // Grave light round those standing, and dust while one rises or falls.
    if (dead && d.up > -0.2) fx.stream('wisp', spot.x, 0.3, spot.z, 1.5, dt);
    else if (d.f.root.visible) fx.stream('dust', spot.x, 0.15, spot.z, 8, dt);
  });

  if (moving) fx.stream('dust', at.x, 0.15, at.z, 30, dt);
  // Blows on the dead do not touch the drummer.
  const reaches = event && event.who !== name && !['shield', 'story'].includes(event.move) && (!dead || ['drumshot', 'split'].includes(event.move));
  foe.update(dt, time, {
    intent: !playing && !battle.won ? telegraph : null,
    doing: blow, progress: t,
    walk: moving ? travelled * 5 : null,
    hit: reaches && t > HIT && t < 0.85 ? 1 - (t - HIT) / (0.85 - HIT) : 0,
    reared: blow === 'reared' || blow === 'stunned' || ((event?.reared ?? battle.reared) && !(STUNS.includes(event?.move) && t < HIT)),
    shaken: (event?.shaken ?? battle.shaken) && !(event?.move === 'girth' && t < HIT),
    down: battle.won && (s.won || t > HIT),
  });

  const p = event && SHOTS.includes(event.move) ? flight(t) : null;
  arrow.visible = p !== null;
  flame.visible = arrowGlow.visible = event?.move === 'fire';
  if (p !== null) {
    const bow = figures.darani.root.position;
    // Into the near side of the enemy, or into the chest of one of the dead.
    const mark = dead && event.move === 'arrow' ? playing.fallers?.[0] : null;
    const to = mark ? { x: BOSS.x + mark.x, y: 0.75, z: BOSS.z + mark.z } : null;
    const near = Math.hypot(bow.x - BOSS.x, bow.z - BOSS.z) || 1;
    const end = to ?? { x: BOSS.x + ((bow.x - BOSS.x) / near) * 0.5, y: LEVEL.id === 'steps' ? 1.3 : 2.3, z: BOSS.z + ((bow.z - BOSS.z) / near) * 0.5 };
    const rise = Math.hypot(end.x - bow.x, end.z - bow.z) * 0.14;
    const path = (q) => flying.set(bow.x + (end.x - bow.x) * q, 0.85 + (end.y - 0.85) * q + Math.sin(q * Math.PI) * rise, bow.z + (end.z - bow.z) * q);
    path(p);
    // The head leads, along the way it is going.
    foeAt.copy(flying);
    path(p + 0.02);
    arrow.position.copy(foeAt);
    arrow.quaternion.setFromUnitVectors(along, flying.sub(foeAt).normalize());
  }
}

function draw(time, dt = 1 / 60) {
  s.sunk = battle?.id === 'duel' ? battle.round / FIGHTS.duel.rounds : 0;
  // The curse closes round him while a vision holds.
  if (s.wells) $('dread').style.opacity = s.wells.vision && leader(s) === 'ravana' && !s.won ? 1 : 0;
  scenery.update(s, time, dt, talk?.scene.lines[talk.line][0], talk?.scene.lines[talk.line][2]);
  for (const e of extras) e.f.update(dt, time, { heading: Math.PI + 0.45, speaking: talk?.scene.lines[talk.line][0] === e.name });
  if (battle) animateFight(dt, time);
  else {
    animateRoad(dt, time);
    standing()?.update(dt, time, {}); // the foe waits where he will be fought
    if (s.dream && foes.kalanath) foes.kalanath.root.visible = false; // he is not in the dream to be seen
  }

  if (!battle) roadEffects();
  embers(dt);
  fx.update(dt);
  const air = calm ? 0 : time; // nothing drifts for people who ask for less motion
  wind.value = air;
  life.update(air, camera.position.x, s.phase === 'boss');

  const c = s.body;
  marker.visible = !talk && !s.won && !battle && s.phase === 'journey'; // in the fight the camera says whose turn it is
  marker.position.set(c.x, c.y + c.tall + 0.68 + Math.sin(time * 4) * 0.06, 0);

  const a = !battle && !talk && c.grounded && leader(s) === 'darani' ? aim(s) : null;
  aimLine.visible = Boolean(a?.inRange);
  if (aimLine.visible) {
    const p = aimLine.geometry.attributes.position;
    p.setXYZ(0, a.from.x, a.from.y, 0.05);
    p.setXYZ(1, a.end.x, a.end.y, 0.05);
    p.needsUpdate = true;
    aimLine.geometry.computeBoundingSphere();
    aimLine.material.color.set(a.clear ? 0x3fd06a : 0xff5a45);
  }
  hud();
}

function stormHint() {
  const st = s.storm;
  if (s.won) return '';
  if (st.part === 'night') return `${st.restarts && st.hauled % HALF === 0 && !st.call ? 'The night is taken again. ' : ''}Run to the rope. Hold E (or down) to haul and to hang on. Space jumps the barrels.`;
  if (st.part === 'cut') return `${st.lost ? 'Wait for the right wind. ' : ''}Row with left and right, hold E under an anchor line. Stop while their lantern shines.`;
  return 'Arrows or mouse aim; the sight rides the roll. Space, E or a click looses.';
}

function cityHud() {
  const c = s.city, bar = (n, of) => `${'◆'.repeat(n)}${'◇'.repeat(of - n)}`;
  const hurt = { harbour: c.seen, walls: c.wounds, gate: c.knocks, square: 0, throne: c.fell % FALLS }[c.kind];
  $('hearts').style.color = hurt ? '' : '#4a5a50';
  write('hearts', c.kind === 'harbour' ? `Chain ${bar(c.wound.filter((w) => w >= 1).length, c.wound.length)}   Seen ${bar(c.seen, SEEN)}`
    : c.kind === 'walls' ? `Wall ${bar(c.wave, LEVEL.city.waves.length)}   Hurt ${bar(c.wounds, WOUNDS)}`
      : c.kind === 'gate' ? `Gate ${bar(c.blows, BLOWS)}   Stones ${bar(c.knocks, KNOCKS)}`
        : c.kind === 'throne' ? { strike: 'Sumali’s sword', guard: `Stood between ${bar(c.guard, LEVEL.city.order.length)}   Burned ${bar(c.fell % FALLS, FALLS)}`, draw: `Chandrahasa ${bar(Math.floor(c.drawn * 8), 8)}`, stroke: 'The moon-blade' }[c.stage]
        : `Swords down ${bar(c.dropped, LEVEL.city.doubts.length)}`);
  if (c.kind === 'gate' && c.stone <= WARN) write('goal', '“Stones! Get back!”');
  if (c.kind === 'square') write('goal', `“${doubt(LEVEL, c).says}”`);
  if (c.kind === 'throne') {
    const bent = LEVEL.city.friends[threatened(LEVEL, c)]?.name;
    write('goal', { strike: 'Walk up to him and strike.', guard: bent ? `The serpent turns on ${bent[0].toUpperCase()}${bent.slice(1)}!` : 'The serpent gathers itself.', draw: 'Draw the Chandrahasa.', stroke: 'One stroke.' }[c.stage]);
    write('hint', { strike: 'Arrows walk. Space or E strikes.', guard: 'Run and stand in front of that friend before the fire falls.', draw: 'Hold E (or down) to draw. Space leaps the sweeping fire.', stroke: 'Space or E, as the mark crosses the middle.' }[c.stage]);
    return;
  }
  write('hint', c.kind === 'harbour' ? `${c.stun ? 'Seen! The chain runs back. ' : ''}Arrows walk. Hold E (or down) to wind. Let go while the light is on you.`
    : c.kind === 'walls' ? 'Arrows or mouse aim. Space, E or a click looses. Take the man whose bar is fullest.'
      : c.kind === 'gate' ? 'Space or E swings, as the mark crosses the middle. Walk back out of the way of stones.'
        : '1, 2 or 3 chooses Makara’s words.');
}

// Only touch the page when something changed, so buttons keep focus.
const write = (id, value) => {
  const text = id === 'hint' ? touch.words(value) : value;
  if ($(id).textContent !== text) $(id).textContent = text;
};
let shownMoves = '';
function hud() {
  const missed = !battle && leader(s) === 'darani' && shotAge < 1.5 && s.shot && !s.shot.clear;
  const fight = battle && FIGHTS[battle.id];
  const aiming = s.phase === 'shot' && !s.won;
  write('goal', s.won ? LEVELS[here].goal : battle ? INTENT[telegraph ?? intent(battle)].text : s.storm?.part === 'night' && !s.won ? (s.storm.wave <= 1.8 ? '“Big one! Hold on!”' : s.storm.call ? `“${LEVEL.storm.deck.stations[s.storm.call.station].name}!”` : objective(LEVEL, s)) : aiming ? ['The great black bird. Strike him three times.', 'He is wary now, and a crow is in the way.', 'Once more. Lead him past both crows.'][s.arrowShot.hits] : objective(LEVEL, s));
  write('hint', (s.city || LEVEL.hint) && s.won ? '' : battle ? message || fight.hint : s.storm ? stormHint() : aiming ? `${{ miss: 'Missed. Another arrow. ', crow: 'A crow took the arrow. ', struck: 'Struck! He takes wing. ' }[s.arrowShot.last] ?? ''}Arrows or mouse aim; the sight follows. Space, E or a click looses.` : (s.wells && leader(s) === 'ravana' ? 'Arrows or WASD climb. Rest on a ledge, then Tab to Peshali.' : LEVEL.hint ?? HINT[leader(s)]) + (missed ? '  The arrow did not get through.' : ''));
  // What is left to outlast or wear down: rounds in the duel, the enemy's guard elsewhere.
  const all = fight ? fight.rounds ?? fight.guard : 0;
  const left = !fight ? 0 : fight.rounds ? Math.max(0, fight.rounds - battle.round) : battle.guard;
  write('hearts', battle && !s.won ? `${'♥'.repeat(hearts)}${'♡'.repeat(HEARTS - hearts)}   ${fight.guardName.replaceAll(' ', '\u00a0')}\u00a0${'◆'.repeat(left)}${'◇'.repeat(all - left)}` : '');
  $('hearts').setAttribute('aria-label', battle ? `${hearts} of ${HEARTS} hearts, ${fight.guardName} ${left} of ${all}` : '');
  // Climbing unseen, the same line says how close they are to being noticed.
  if (s.stealth && s.phase === 'journey') {
    const near = Math.ceil(s.stealth.alert * 3);
    $('hearts').style.color = near || (shotAge < 2 && s.stealth.caught) ? '' : '#4a5a50'; // red only when someone is looking
    write('hearts', shotAge < 2 && s.stealth.caught ? 'Seen! Back to the shadows.' : near ? `Noticed ${'◆'.repeat(near)}${'◇'.repeat(3 - near)}` : hidden(LEVEL, s.body) ? 'Hidden' : 'Unseen');
  }

  if (s.arrowShot && aiming) {
    $('hearts').style.color = '#4a5a50';
    write('hearts', `Struck ${'◆'.repeat(s.arrowShot.hits)}${'◇'.repeat(3 - s.arrowShot.hits)}`);
  }

  if (s.storm && !s.won) {
    $('hearts').style.color = s.storm.part === 'night' && s.storm.slips ? '' : '#4a5a50';
    const { part, hauled, slips, call, ships, sails } = s.storm, ropes = LEVEL.storm.deck.calls.length;
    const bar = (n, of) => `${'◆'.repeat(n)}${'◇'.repeat(of - n)}`;
    write('hearts', part === 'night' ? `Dawn ${bar(hauled, ropes)}   Slips ${bar(slips, SLIPS)}${call ? `   ${Math.ceil(call.left)}s` : ''}`
      : part === 'cut' ? `Tangled ${bar(LEVEL.storm.fleet.x.length - new Set(ships.map((o) => o.group)).size, LEVEL.storm.fleet.x.length - 1)}   Wind ${s.storm.wind > 0 ? '▶▶' : '◀◀'}`
        : `Alight ${bar(sails.filter((left) => left > 0).length, ships.length)}`);
  }

  if (s.city && !s.won) cityHud();

  if (s.wells) {
    const bar = (v) => '◆'.repeat(Math.ceil(v * 5)) + '◇'.repeat(5 - Math.ceil(v * 5));
    const w = s.wells, others = Math.min(w.sick.widow, w.sick.rebel, w.sick.deva);
    $('hearts').style.color = Math.min(w.sick.makara, others) < 0.35 ? '' : '#4a5a50'; // red when someone is slipping
    write('hearts', `Makara ${bar(w.sick.makara)}   Others ${bar(others)}${leader(s) === 'peshali' ? `   Cups ${w.cups}` : ''}`);
    const seen = w.vision && LEVEL.wells.visions.find((v) => v.id === w.vision);
    if (!s.won && leader(s) === 'ravana' && seen) write('goal', seen.words);
    if (!s.won && leader(s) === 'peshali') write('goal', w.begun ? 'Keep them breathing. Brew at the pot, and give the cup to the weakest.' : 'Ravana waits at the foot of the falls. Tab to climb.');
  }

  if (s.granary) {
    const r = s.granary, { families, clock } = LEVEL.granary;
    const roof = Math.max(0, Math.ceil((1 - r.t / clock) * 6));
    const near = Math.ceil(r.alert * 3);
    const hurry = r.saved.length < families.length;
    $('hearts').style.color = near || (hurry && roof < 3) || (shotAge < 2.5 && (r.caught || r.lost)) ? '' : '#4a5a50';
    write('hearts', shotAge < 2.5 && r.lost && r.t < 3 ? 'Too late. Begin again: the saved are safe.' : shotAge < 2.5 && r.caught && !r.leading ? 'Seen! They ran home.'
      : near ? `Noticed ${'◆'.repeat(near)}${'◇'.repeat(3 - near)}` : `Saved ${r.saved.length} of ${families.length}${hurry ? `   Roof ${'◆'.repeat(roof)}${'◇'.repeat(6 - roof)}` : ''}`);
    const DEEDS = { open: 'open the gate', call: 'call the family out', douse: 'throw water on the fire', draw: 'fill the pail', order: 'order him to the front', breath: 'wait before giving another order', refused: 'he doubts you, and will not go yet', sword: 'drive your sword into the ground' };
    write('hint', s.won ? '' : r.prompt ? (r.prompt === 'breath' || r.prompt === 'refused' ? DEEDS[r.prompt].replace(/^./, (l) => l.toUpperCase()) + '.' : `E: ${DEEDS[r.prompt]}.`) : 'Arrows or A and D walk. E calls, orders, and draws or throws water.');
  }

  if (s.dream && !battle && !s.won) {
    const d = s.dream;
    $('hearts').style.color = '#4a5a50';
    if (s.phase === 'choose') {
      const { asked, at } = d.choice, question = LEVEL.dream.questions[asked];
      write('goal', !question ? 'Four of them, all alike. Ask what only he would know.' : talk ? question.ask : `“${statements(s)[at].says}”`);
      write('hint', !question ? '1, 2 or 3 chooses Darani’s question.' : 'Left and right look at each of them. Space, E or a click looses the arrow at the liar.');
      write('hearts', !question ? 'Darani asks' : talk ? 'They answer' : `Makara ${at + 1} of ${LEVEL.dream.marks.length}`);
    } else {
      write('hint', 'E or Q turns the dream. Space jumps. A lie casts no shadow.');
      write('hearts', VIEWS[d.view]);
    }
  }

  document.querySelector('header').classList.toggle('fight', Boolean(battle));
  // In a fight, only what bears on it, so the list covers less of the foe.
  const used = fight && Object.values(fight.moves).flatMap((set) => Object.values(set).map((m) => m.clue));
  const clues = s.clues.filter((c) => !used || used.includes(c)).map((c) => CLUES[c]);
  $('known').hidden = !clues.length || s.won;
  const list = clues.join('\n');
  if ($('clues').dataset.list !== list) {
    $('clues').dataset.list = list;
    $('clues').replaceChildren(...clues.map((c) => Object.assign(document.createElement('li'), { textContent: c })));
  }

  for (const n of ALL) {
    $(n).hidden = Boolean(battle) || Boolean(s.storm || s.city) || !s.order.includes(n);
    $(n).setAttribute('aria-pressed', String(n === leader(s)));
    $(n).disabled = n !== leader(s) && !canSwitch(s);
  }

  // The same panel holds a hero's moves in a fight, and Darani's questions at the heart of the dream.
  const asking = s.phase === 'choose' && s.dream.choice.asked === null && !talk && settled() && !nextScene(LEVEL, s, seen);
  const answering = s.city?.kind === 'square' && !s.won && !talk && settled() && !nextScene(LEVEL, s, seen);
  const open = asking || answering || choosing();
  $('battle').hidden = !open;
  $('moves').classList.toggle('asks', asking || answering);
  const key = !open ? '' : answering ? `say.${s.city.at}.${s.city.used.length}` : asking ? `ask.${s.dream.choice.misses}` : `${battle.id}.${battle.round}.${battle.turn}.${battle.restarts}.${battle.guard}.${battle.shaken}`;
  if (answering && key !== shownMoves) {
    $('turn').textContent = 'Makara answers';
    $('moves').replaceChildren(...doubt(LEVEL, s.city).answers.map((answer, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.disabled = s.city.used.includes(`${s.city.at}-${i}`);
      button.append(Object.assign(document.createElement('b'), { textContent: `${i + 1} · ${answer.says}` }));
      button.onclick = () => { press({ ask: i }); button.blur(); };
      return button;
    }));
  } else if (asking && key !== shownMoves) {
    $('turn').textContent = 'Darani asks';
    $('moves').replaceChildren(...LEVEL.dream.questions.map((q, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.disabled = s.dream.choice.used.includes(i);
      button.append(Object.assign(document.createElement('b'), { textContent: `${i + 1} · ${q.ask}` }));
      if (button.disabled) button.append(Object.assign(document.createElement('span'), { textContent: 'Already asked.' }));
      button.onclick = () => { press({ ask: i }); button.blur(); };
      return button;
    }));
  } else if (open && key !== shownMoves) {
    $('turn').textContent = `${SPEAKER[actor(battle)]}’s move`;
    $('moves').replaceChildren(...moves(battle).map((move, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.disabled = !move.open;
      button.append(Object.assign(document.createElement('b'), { textContent: `${i + 1} · ${move.name}` }), Object.assign(document.createElement('span'), { textContent: move.why || move.about }));
      button.onclick = () => choose(move.id);
      return button;
    }));
  }
  shownMoves = key;
  $('won').hidden = !(s.won && !talk && seen.has(ENDING));
  touch.update({ level: LEVEL, s, talking: Boolean(talk), fighting: Boolean(battle) });
  $('continue').hidden = !saved || Boolean(here) || Boolean(talk) || s.won || Math.abs(s.body.x - LEVEL.start.x) > 3;
  // Held upright, a phone is asked to turn, and the game waits.
  document.body.classList.toggle('upright', touch.on && innerHeight > innerWidth);
}

const finish = createFinish(renderer, scene, camera, sun);

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  if (talk) showLine();
}
addEventListener('resize', resize);
resize();
// The buttons wrap on narrow screens; the words and move buttons sit above however tall they are.
const footer = document.querySelector('nav');
new ResizeObserver(() => document.body.style.setProperty('--footer', `${footer.offsetHeight + 28}px`)).observe(footer);

function tick(dt, input) {
  shotAge += dt;
  if (s.phase === 'boss' && !battle) {
    battle = createBattle(s.clues, FIRST);
    telegraph = intent(battle);
    presses = {};
  }
  if (settled() && !talk && !playing && !s.charge && s.body.grounded) {
    const due = nextScene(LEVEL, s, seen);
    if (due) {
      seen.add(due.id);
      talk = { scene: due, line: 0 };
      presses = {};
      showLine();
    }
  }
  if (battle) {
    if (settled() && !talk) runBattle(dt);
  } else if (!talk) {
    // The road waits while someone is speaking. Presses are kept until it goes on.
    const shot = s.shot, who = leader(s), blocks = Object.values(s.blockX).join();
    const acted = presses.action && !presses.switchTo;
    const playingAs = leader(s);
    const caught = s.stealth?.caught;
    const struck = s.arrowShot?.hits;
    const setback = s.granary ? s.granary.caught + s.granary.lost : 0, lost = s.granary?.lost;
    const turns = s.dream?.turns, falls = s.dream?.falls, misses = s.dream?.choice?.misses;
    const rough = s.storm && { slips: s.storm.slips, restarts: s.storm.restarts, shot: s.storm.shot, lost: s.storm.lost, bumps: s.storm.bumps, waves: s.storm.waves };
    const c = s.city, sore = c && { caught: c.caught, hurt: c.wounds + c.restarts * 3, knocks: c.knocks + c.restarts * 3, proud: c.proud, down: c.down, struck: c.struck, fallen: c.fallen, shielded: c.shielded, burned: (c.fell ?? 0) + (c.thrown ?? 0), stage: c.stage };
    step(s, { ...input, ...presses }, dt);
    if (c) {
      if (c.caught !== sore.caught || c.wounds + c.restarts * 3 > sore.hurt || c.knocks + c.restarts * 3 > sore.knocks || c.proud !== sore.proud) flash();
      if (c.struck !== sore.struck || c.fallen !== sore.fallen) jolt(0.25);
      if (c.down !== sore.down) jolt(0.08);
      if (c.shielded !== sore.shielded || c.stage !== sore.stage) jolt(0.3);
      if ((c.fell ?? 0) + (c.thrown ?? 0) > sore.burned) flash();
    }
    if (s.storm) {
      if (s.storm.waves !== rough.waves) jolt(0.4);
      if (s.storm.slips > rough.slips || s.storm.restarts !== rough.restarts || s.storm.lost !== rough.lost) flash();
      if ((s.storm.shot !== rough.shot || s.storm.bumps !== rough.bumps)) jolt(0.2);
    }
    if (s.dream) {
      if (s.dream.turns !== turns && !calm) turning = 0.55 * s.dream.turned;
      if (s.dream.falls !== falls) { flash(); shotAge = 0; rig = null; }
      if ((s.dream.choice?.misses ?? misses) !== misses && s.dream.choice.misses) flash();
      if (s.on.lieShot) { flash(); jolt(0.3); }
    }
    if (s.stealth && s.stealth.caught !== caught) {
      flash();
      shotAge = 0;
      rig = null; // cut to where they come back to
      figures.chara.last = null;
    }
    if (LEVEL.wells && leader(s) !== playingAs) rig = null; // cut across to the other
    if (s.granary && s.granary.caught + s.granary.lost !== setback) {
      flash();
      shotAge = 0;
      if (s.granary.lost !== lost) rig = null; // cut back to where the night began
    }
    if (s.arrowShot && s.arrowShot.hits !== struck) { flash(); jolt(0.2); }
    for (const name of ears(s, acted)) sound.play(name);
    if (s.shot !== shot) shotAge = 0; // a new arrow
    if (acted) figures[who].action = 1;
    if (Object.values(s.blockX).join() !== blocks) {
      figures[who].pushing = 0.15;
      fx.stream('dust', s.body.x + s.body.facing * 0.7, s.body.y + 0.1, 0.7, 20, dt);
    }
    presses = {};
  }
  sound.music(s.phase === 'boss' && !s.won);
  aimCamera(dt);
}

let last = performance.now();
renderer.setAnimationLoop((now) => {
  finish.watch((now - last) / 1000);
  const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
  last = now;
  const pad = gamepad();
  if (!document.body.classList.contains('upright')) tick(dt, Object.fromEntries(['left', 'right', 'up', 'down', 'haul'].map((k) => [k, held.has(k) || pad[k]])));
  draw(now / 1000, dt);
  finish.render();
});

// For testing from the console: advance without waiting for frames.
const t0 = () => performance.now() / 1000;
window.ravana = {
  state: () => s,
  battle: () => battle,
  talk: () => talk && { id: talk.scene.id, line: talk.line },
  choosing,
  ready: scenery.ready,
  press,
  choose,
  reset,
  skip: () => advance(true),
  sound: { ...{ SOUNDS, emit, makeNoise }, play: (name) => sound.play(name), unlock: () => sound.unlock(), get on() { return sound.on; }, get music() { return sound.playing; } },
  play(seconds, input = {}) {
    for (let t = 0; t < seconds; t += 1 / 60) {
      tick(1 / 60, input);
      draw(t0() + t, 1 / 60);
    }
    finish.render();
    return s;
  },
  // What one frame costs: draws, triangles and milliseconds, waiting for the graphics card.
  perf(frames = 30) {
    const gl = renderer.getContext(), wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    renderer.info.autoReset = false;
    wait();
    const from = performance.now();
    for (let i = 0; i < frames; i++) { renderer.info.reset(); draw(t0() + i / 60, 1 / 60); finish.render(); wait(); }
    const ms = (performance.now() - from) / frames;
    const { calls, triangles } = renderer.info.render;
    renderer.info.autoReset = true;
    return { ms: Math.round(ms * 10) / 10, calls, triangles, level: finish.level };
  },
};
