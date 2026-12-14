// The journey: side view, one plane. Game rules with no graphics, so they can be tested in Node.
// A level is plain data (see levels/). The leader is the only one who collides with the world;
// the others walk the leader's path behind, so they can never block, fall or get stuck.
import { createStealth, watch } from './stealth.js';
import { createShot, shoot } from './shot.js';
import { setOut, stepWells, turnTo } from './wells.js';
import { setOut as setRescue, stepRescue } from './granary.js';
import { createDream, turn, beginChoice, stepChoice } from './dream.js';
import { createStorm, stepStorm } from './storm.js';
import { createCity, stepCity } from './city.js';

export const HALF = 0.3, TALL = 1.2;
// Kambili is mounted, so he is bigger.
export const BODY = {
  ravana: { half: HALF, tall: TALL },
  makara: { half: HALF, tall: TALL },
  darani: { half: HALF, tall: TALL },
  kambili: { half: 0.5, tall: 1.7 },
  chara: { half: 0.25, tall: 1.05 }, // the smallest, and the fastest
  peshali: { half: HALF, tall: TALL },
  mega: { half: HALF, tall: TALL },
  giriba: { half: 0.45, tall: 1.6 },
};
const QUICK = { chara: 4.6 }, CLIMB = 3;
const SPEED = 4.2, GRAVITY = 18, JUMP = 7.5, SINK = 3, EPS = 1e-6;
const CHARGE = 11, CHARGE_TIME = 0.45;
const GAP = 0.3, CATCH_UP = 14, APART = 0.7;

export function createState(level) {
  const order = [...(level.cast ?? ['ravana', 'makara', 'darani'])];
  const { x } = level.start;
  const s = {
    level, order, won: false, phase: 'journey', charge: null, shot: null,
    body: { x, y: 0, vy: 0, grounded: true, facing: 1, safe: x, ...BODY[order[0]] },
    on: { ...(level.on ?? {}) }, // flags that have been set: bridges up, doors opening, helpers met
    clues: [...(level.clues ?? [])],
    drop: Object.fromEntries(level.doors.map((d) => [d.id, 0])),
    blockX: Object.fromEntries(level.blocks.map((b) => [b.id, b.start])),
    trail: [], slots: [],
  };
  // Everyone starts in a line behind the leader.
  s.trail = [
    { d: 0, h: 0, x: x - 4, y: 0, grounded: true, facing: 1 },
    { d: 4, h: 4, x, y: 0, grounded: true, facing: 1 },
  ];
  if (level.watch) s.stealth = createStealth(level, x);
  if (level.shot) s.arrowShot = createShot(level);
  for (let i = 1; i < order.length; i++) s.slots.push({ d: 4 - behind(order, i), x: x - behind(order, i), y: 0, grounded: true, facing: 1 });
  if (level.wells) setOut(s);
  if (level.granary) setRescue(s);
  if (level.dream) s.dream = createDream();
  if (level.storm) Object.assign(s, { storm: createStorm(level), phase: 'storm' });
  if (level.city) Object.assign(s, { city: createCity(level), phase: 'city' });
  return s;
}

export const leader = (s) => s.order[0];
// How far back along the path the i-th in line walks.
function behind(order, i) {
  let back = 0;
  for (let k = 1; k <= i; k++) back += BODY[order[k - 1]].half + BODY[order[k]].half + GAP;
  return back;
}

const blockBox = (b, x) => ({ id: b.id, x0: x, x1: x + b.width, y0: 0, y1: b.height, kind: 'block' });

export function solids(s) {
  const { level } = s;
  const list = [...level.static, ...level.bridges.filter((b) => s.on[b.id])];
  for (const b of level.blocks) list.push(blockBox(b, s.blockX[b.id]));
  for (const w of level.walls ?? []) if (!s.on[w.sets]) list.push({ id: w.id, x0: w.x0, x1: w.x1, y0: 0, y1: w.height, kind: w.kind });
  for (const d of level.doors) {
    const top = d.height * (1 - s.drop[d.id]);
    if (top > 0.01) list.push({ id: d.id, x0: d.x0, x1: d.x1, y0: 0, y1: top, kind: d.kind });
  }
  return list;
}

export const bodyOf = (c) => ({ x0: c.x - c.half, x1: c.x + c.half, y0: c.y, y1: c.y + c.tall });
const over = (a0, a1, b0, b1) => a0 < b1 - EPS && a1 > b0 + EPS;
export const overlaps = (a, b) => over(a.x0, a.x1, b.x0, b.x1) && over(a.y0, a.y1, b.y0, b.y1);

// Moves along one axis and stops at the first face. `thin` cover (smoke, creepers) stops only arrows.
function move(c, axis, delta, list) {
  if (!delta) return false;
  c[axis] += delta;
  let hit = false;
  for (const b of list) {
    if (b.thin || !overlaps(bodyOf(c), b)) continue;
    const lo = axis === 'y' ? 0 : c.half, hi = axis === 'y' ? c.tall : c.half;
    c[axis] = delta > 0 ? b[`${axis}0`] - hi : b[`${axis}1`] + lo;
    hit = true;
  }
  return hit;
}

function fall(c, dt, list) {
  c.vy -= GRAVITY * dt;
  const dy = c.vy * dt;
  const hit = move(c, 'y', dy, list);
  c.grounded = false;
  if (hit) {
    c.grounded = dy < 0;
    c.vy = 0;
  }
}

// Makara slides a stone by walking into it.
function pushBlocks(s, dx) {
  const c = s.body;
  for (const spec of s.level.blocks) {
    const block = blockBox(spec, s.blockX[spec.id]);
    const ahead = bodyOf({ ...c, x: c.x + dx });
    if (!overlaps(ahead, block) || overlaps(bodyOf(c), block)) continue;
    s.blockX[spec.id] = Math.min(Math.max(s.blockX[spec.id] + dx, spec.start), spec.end);
  }
}

// Darani's line from her bow to the nearest rope still standing, or null when none are left.
export function aim(s) {
  const c = s.body;
  const to = s.level.targets.filter((t) => !s.on[t.sets] && (!t.needs || s.on[t.needs]))
    .sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0];
  if (!to) return null;
  const from = { x: c.x, y: c.y + 1 };
  let first = 1;
  for (const b of solids(s)) {
    let t0 = 0, t1 = 1;
    for (const a of ['x', 'y']) {
      const d = to[a] - from[a];
      if (Math.abs(d) < EPS) { if (from[a] <= b[`${a}0`] || from[a] >= b[`${a}1`]) t1 = -1; continue; }
      const u = (b[`${a}0`] - from[a]) / d, v = (b[`${a}1`] - from[a]) / d;
      t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    }
    if (t0 < t1 && t0 < first) first = t0;
  }
  const inRange = Math.abs(to.x - from.x) <= to.range;
  const end = { x: from.x + (to.x - from.x) * first, y: from.y + (to.y - from.y) * first };
  return { sets: to.sets, from, end, inRange, clear: inRange && first === 1 };
}

export const canSwitch = (s) => !s.won && s.phase === 'journey' && !s.charge && s.body.grounded;

// Puts another companion in front. Kambili is bigger, so he may need to step back from a wall.
function swap(s, who) {
  const at = s.order.indexOf(who);
  if (at < 1 || !canSwitch(s)) return false;
  const size = BODY[who];
  const list = solids(s).filter((b) => !b.thin);
  for (const nudge of [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3]) {
    const trial = { ...s.body, ...size, x: s.body.x + nudge };
    if (list.some((b) => overlaps(bodyOf(trial), b))) continue;
    s.body = trial;
    [s.order[0], s.order[at]] = [s.order[at], s.order[0]];
    return true;
  }
  return false;
}

// Kambili at full gallop. He breaks any barrier that is ready to break.
function gallop(s, list, dt) {
  const c = s.body;
  const d = s.charge.dir * CHARGE * dt;
  const reach = { ...bodyOf(c), x0: c.x - c.half + d, x1: c.x + c.half + d };
  for (const w of s.level.walls ?? []) {
    if (!s.on[w.sets] && (!w.needs || s.on[w.needs]) && overlaps(reach, { x0: w.x0, x1: w.x1, y0: 0, y1: w.height })) s.on[w.sets] = true;
  }
  const blocked = move(c, 'x', d, solids(s));
  s.charge.time -= dt;
  if (blocked || s.charge.time <= 0) s.charge = null;
}

// The highest thing to stand on at or below y, for a follower at rest.
function ground(list, x, half, y) {
  let top = null;
  for (const b of list) if (!b.thin && over(x - half, x + half, b.x0, b.x1) && b.y1 <= y + 0.05 && (top === null || b.y1 > top)) top = b.y1;
  return top ?? y;
}

// The trail keeps two measures: d, the whole path walked, and h, only the ground covered.
// Followers move along d but keep their distance in h, so a jump on the spot does not move them.
function along(trail, d) {
  let i = trail.length - 1;
  while (i > 0 && trail[i - 1].d >= d) i--;
  const b = trail[i], a = trail[i - 1] ?? b;
  const t = b.d > a.d ? Math.min(Math.max((d - a.d) / (b.d - a.d), 0), 1) : 1;
  const grounded = t >= 1 ? b.grounded : t <= 0 ? a.grounded : a.grounded && b.grounded;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, h: a.h + (b.h - a.h) * t, grounded, facing: b.facing };
}

// Where on the path this much ground had been covered.
function reached(trail, h) {
  let i = trail.length - 1;
  while (i > 0 && trail[i].h > h) i--;
  const a = trail[i], b = trail[i + 1];
  return b ? a.d + (b.d - a.d) * Math.min(Math.max((h - a.h) / (b.h - a.h), 0), 1) : a.d;
}

function follow(s, dt) {
  if (s.level.wells) return; // nobody walks behind anybody
  const c = s.body, last = s.trail.at(-1);
  const across = Math.abs(c.x - last.x), step = Math.hypot(across, c.y - last.y);
  if (step > 0.02 || c.grounded !== last.grounded) s.trail.push({ d: last.d + Math.max(step, 0.001), h: last.h + across, x: c.x, y: c.y, grounded: c.grounded, facing: c.facing });
  const head = s.trail.at(-1);
  const list = solids(s);
  s.slots.forEach((slot, i) => {
    const want = reached(s.trail, head.h - behind(s.order, i + 1));
    if (slot.d < want) slot.d = Math.min(want, slot.d + CATCH_UP * dt);
    // Caught in mid-jump when the leader stopped: finish the jump.
    else if (!along(s.trail, slot.d).grounded) slot.d = Math.min(head.d, slot.d + SPEED * dt);
  });
  // Where there is little room to land they would stand on one spot, so those in front move up.
  for (let i = s.slots.length - 2; i >= 0; i--) {
    const slot = s.slots[i], back = along(s.trail, s.slots[i + 1].d).h;
    // Share what room there is, up to a comfortable distance apart.
    const need = reached(s.trail, back + Math.min(APART, (head.h - back) / (i + 2)));
    if (slot.d < need) slot.d = Math.min(need, slot.d + SPEED * dt);
  }
  s.slots.forEach((slot, i) => {
    const p = along(s.trail, slot.d);
    Object.assign(slot, p);
    if (p.grounded) slot.y = ground(list, p.x, BODY[s.order[i + 1]].half, p.y);
  });
  const oldest = Math.min(head.d, ...s.slots.map((slot) => slot.d));
  while (s.trail.length > 2 && s.trail[1].d < oldest - 1) s.trail.shift();
}

// Where one of the company is standing, for drawing.
export function placeOf(s, name) {
  const at = s.order.indexOf(name);
  return at === 0 ? s.body : s.slots[at - 1];
}

// Someone waiting on the road falls in at the back of the line.
function join(s, name) {
  const tail = s.slots.at(-1) ?? s.body;
  s.order.push(name);
  s.slots.push({ d: tail.d ?? s.trail.at(-1).d, x: tail.x, y: tail.y, grounded: true, facing: 1 });
}

// A sliding stone can move, so it is never a safe place to return to.
const onRail = (c, level) => level.blocks.some((b) => over(c.x - c.half, c.x + c.half, b.start, b.end + b.width));
const centred = (c, list) => list.some((b) => Math.abs(b.y1 - c.y) < 0.01 && c.x >= b.x0 - EPS && c.x <= b.x1 + EPS);

function respawn(s) {
  Object.assign(s.body, { x: s.body.safe, y: 0, vy: 0, grounded: true });
  const d = s.trail.at(-1).d;
  s.trail = [{ d: d + 1, h: d + 1, x: s.body.x, y: 0, grounded: true, facing: s.body.facing }];
  for (const slot of s.slots) Object.assign(slot, { d: d + 1, x: s.body.x, y: 0, grounded: true });
}

// Up or down a ladder, through the floor it leads to. Returns true while the leader is on it.
function climb(s, input, dt) {
  const c = s.body;
  const way = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  const ladder = (s.level.ladders ?? []).find((l) => Math.abs(c.x - l.x) < 0.45 && c.y > l.y0 - 0.05 && c.y < l.y1 + 0.05
    && (c.climbing || (way > 0 && c.y < l.y1 - 0.05) || (way < 0 && c.y > l.y0 + 0.05)));
  if (!ladder || (!c.climbing && !c.grounded)) { c.climbing = false; return false; }
  c.climbing = true;
  c.grounded = false;
  c.vy = 0;
  c.x += Math.max(-4 * dt, Math.min(4 * dt, ladder.x - c.x));
  c.y = Math.max(ladder.y0, Math.min(ladder.y1, c.y + way * CLIMB * dt));
  if ((way > 0 && c.y === ladder.y1) || (way < 0 && c.y === ladder.y0)) { c.climbing = false; c.grounded = true; }
  return true;
}

// input: { left, right, up, down, jump, action, switchTo }. jump, action and switchTo are single presses.
export function step(s, input, dt) {
  // After the last step, or at the boss, the others still walk up and come to rest.
  if (s.won || s.phase === 'boss') follow(s, dt);
  if (s.phase === 'shot' && !s.won) s.won = shoot(s.level, s.arrowShot, input, dt);
  if (s.phase === 'choose') return stepChoice(s, input);
  if (s.phase === 'storm') return stepStorm(s, input, dt);
  if (s.phase === 'city') return stepCity(s, input, dt);
  if (s.won || s.phase !== 'journey') return;
  // At the wells the two are apart: swapping goes across to the other, not to the front of a line.
  if (s.level.wells) {
    if (input.switchTo === s.order[1] && canSwitch(s)) turnTo(s);
    else stepWells(s, input, dt);
    return;
  }
  if (s.level.granary) { stepRescue(s, input, dt); return; }
  if (input.switchTo && swap(s, input.switchTo)) return;
  if (s.dream && input.turn) turn(s, input.turn);
  const { level } = s;
  const c = s.body;
  const who = leader(s);
  const dx = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * (QUICK[who] ?? SPEED) * dt;
  if (dx && !s.charge) c.facing = Math.sign(dx);
  let list = solids(s);

  if (level.ladders && climb(s, input, dt)) {
    follow(s, dt);
    if (level.watch) watch(s, input, dt);
    return;
  }
  if (input.jump && c.grounded && !s.charge) { c.vy = JUMP; c.grounded = false; }
  if (who === 'kambili' && input.action && !s.charge && c.grounded) s.charge = { dir: c.facing, time: CHARGE_TIME };
  if (s.charge) gallop(s, list, dt);
  else {
    if (who === 'makara' && dx && c.grounded) { pushBlocks(s, dx); list = solids(s); }
    move(c, 'x', dx, list);
  }
  fall(c, dt, solids(s));

  if (input.action && c.grounded) {
    for (const lever of level.levers) if ((who === 'ravana' || lever.any) && Math.abs(c.x - lever.x) <= lever.reach) s.on[lever.sets] = true;
  }
  if (input.action && who === 'darani' && c.grounded) {
    const shot = aim(s);
    if (shot) {
      s.shot = shot;
      if (shot.clear) s.on[shot.sets] = true;
    }
  }

  for (const d of level.doors) if (s.on[d.id]) s.drop[d.id] = Math.min(1, s.drop[d.id] + (SINK / d.height) * dt);

  if (c.y < -4) {
    respawn(s);
    if (s.dream) s.dream.falls += 1;
  }
  else {
    list = solids(s);
    if (c.grounded && c.y < 0.01 && centred(c, list) && !onRail(c, level)) c.safe = c.x;
    // In the dream a fall goes back to the last ground passed, never to a stone that may not show.
    if (level.dream && c.grounded) c.safe = level.dream.checks.filter((x) => x <= c.x).at(-1) ?? c.safe;
    follow(s, dt);
  }
  if (level.dream && c.grounded && c.x >= level.dream.heart) beginChoice(s);
  if (level.watch) watch(s, input, dt);
  if (level.shot && c.grounded && Math.abs(c.y - level.shot.floor) < 0.05 && c.x >= level.shot.x0) s.phase = 'shot';

  // People met on the road. They stand on the path, so nobody can miss them.
  for (const meet of level.meetings ?? []) {
    if (s.on[meet.id] || c.x < meet.x || !c.grounded) continue;
    s.on[meet.id] = true;
    if (meet.clue) s.clues.push(meet.clue);
    if (meet.joins) join(s, meet.joins);
  }

  if (level.boss && c.x >= level.boss.x && c.grounded && !s.charge) s.phase = 'boss';
  if (level.exit) s.won = c.x >= level.exit.x0 && c.x <= level.exit.x1 && c.grounded;
}
