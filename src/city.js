// The taking of Lankapura, the stages that are not walked or fought in turns: the harbour chain, the
// walls, the gate and the square. Pure rules.
//
// level.city = { kind: 'harbour', quay: { x0, x1 }, winches: [{ x }], lamps: [{ from, to, period, phase }] }
//            | { kind: 'walls', from, start, bounds, crenels: [{ x, y }], waves: [[crenel]] }
//            | { kind: 'gate', x0, x1, reach, clear }
//            | { kind: 'square', doubts: [{ says, answers: [{ says, reply, true }] }] }

import { createThrone, stepThrone } from './throne.js';

export const REACH = 0.8, WIND = 3, BEAM = 1.5, SEEN = 3;
export const DRAW = 4.5, FLIGHT = 0.45, NOCK = 0.9, STRIKE = 0.75, WOUNDS = 3;
export const BLOWS = 8, BAND = 0.13, SWING = 0.6, STONE = 5, WARN = 1.3, KNOCKS = 3;
const RUN = 4.2, AIM = 5, STEER = 3;

const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

export function createCity(level) {
  const city = { kind: level.city.kind, t: 0, x: level.start.x, face: 1, moved: 0, stun: 0, restarts: 0 };
  if (city.kind === 'harbour') Object.assign(city, { wound: level.city.winches.map(() => 0), at: null, winding: false, seen: 0, caught: 0 });
  if (city.kind === 'walls') Object.assign(city, { aim: { ...level.city.start }, goal: null, arrow: null, nock: 0, loosed: 0, guards: [], wave: 0, down: 0, wounds: 0, hurt: 0, rest: 1.5 });
  if (city.kind === 'gate') Object.assign(city, { beat: 0, swing: 0, blows: 0, struck: 0, wasted: 0, stone: STONE, knocks: 0, fallen: 0, hit: 0 });
  if (city.kind === 'throne') Object.assign(city, createThrone());
  if (city.kind === 'square') Object.assign(city, { at: 0, used: [], said: null, dropped: 0, proud: 0 });
  return city;
}

// Left and right along the ground.
function walk(city, input, dt, x0, x1) {
  const way = city.stun ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (way) city.face = way;
  const before = city.x;
  city.x = clamp(city.x + way * RUN * dt, x0, x1);
  city.moved = Math.abs(city.x - before);
  return way;
}

// ---- the harbour: Mega raises the chain --------------------------------------------------------
// Where a watchman's lantern falls on the quay.
export const beamAt = (lamp, t) => lamp.from + (lamp.to - lamp.from) * (0.5 - 0.5 * Math.cos(((t + lamp.phase) / lamp.period) * Math.PI * 2));
export const lit = (level, city, x = city.x) => level.city.lamps.some((lamp) => Math.abs(beamAt(lamp, city.t) - x) <= BEAM);

function harbour(s, input, dt) {
  const { level, city } = s, { quay, winches } = level.city;
  const way = walk(city, input, dt, quay.x0, quay.x1);
  const near = winches.findIndex((w, i) => city.wound[i] < 1 && Math.abs(w.x - city.x) <= REACH);
  city.at = near < 0 ? null : near;
  city.winding = near >= 0 && Boolean(input.haul || input.down) && !way && !city.stun;
  if (!city.winding) return;
  if (lit(level, city)) {
    // Seen with his hands on the winch: the chain runs back.
    city.wound[near] = Math.max(0, city.wound[near] - 0.5);
    Object.assign(city, { stun: 0.9, winding: false, seen: city.seen + 1, caught: city.caught + 1 });
    city.x = clamp(city.x - 1.3, quay.x0, quay.x1);
    if (city.seen >= SEEN) {
      Object.assign(city, { seen: 0, restarts: city.restarts + 1, wound: city.wound.map((w) => (w >= 1 ? 1 : 0)) });
    }
    return;
  }
  city.wound[near] = Math.min(1, city.wound[near] + dt / WIND);
  if (city.wound.every((w) => w >= 1)) s.won = true;
}

// ---- the walls: Darani clears the guards -------------------------------------------------------
// The sight sways a little with her breathing.
export const sighted = (city) => ({ x: city.aim.x + Math.sin(city.t * 2.1) * 0.16, y: city.aim.y + Math.sin(city.t * 2.9) * 0.22 });

export function steer(bounds, state, input, dt) {
  const held = (p) => ({ x: clamp(p.x, bounds.x0, bounds.x1), y: clamp(p.y, bounds.y0, bounds.y1) });
  if (input.aimAt) state.goal = held(input.aimAt);
  const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0), dy = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  if (dx || dy) {
    state.goal = null;
    Object.assign(state.aim, held({ x: state.aim.x + dx * STEER * dt, y: state.aim.y + dy * STEER * dt }));
  } else if (state.goal) {
    const far = Math.hypot(state.goal.x - state.aim.x, state.goal.y - state.aim.y), k = far > AIM * dt ? (AIM * dt) / far : 1;
    state.aim.x += (state.goal.x - state.aim.x) * k;
    state.aim.y += (state.goal.y - state.aim.y) * k;
  }
}

function walls(s, input, dt) {
  const { level, city } = s, { bounds, crenels, waves } = level.city;
  city.nock = Math.max(0, city.nock - dt);
  city.hurt = Math.max(0, city.hurt - dt);
  steer(bounds, city, input, dt);

  if (!city.guards.length && !city.arrow && city.rest > 0) {
    city.rest -= dt;
    if (city.rest <= 0) city.guards = waves[city.wave].map((at, i) => ({ at, left: DRAW + i * 1.3 }));
  }
  for (const guard of city.guards) guard.left -= dt;
  const loosed = city.guards.filter((g) => g.left <= 0);
  if (loosed.length) {
    city.guards = city.guards.filter((g) => g.left > 0);
    Object.assign(city, { wounds: city.wounds + loosed.length, hurt: 0.8 });
    if (city.wounds >= WOUNDS) {
      // Fall back and begin again, from halfway if it was reached.
      const half = Math.floor(waves.length / 2);
      Object.assign(city, { wounds: 0, restarts: city.restarts + 1, guards: [], arrow: null, rest: 2, wave: city.wave >= half ? half : 0 });
      return;
    }
  }

  if (city.arrow) {
    city.arrow.t += dt;
    if (city.arrow.t >= FLIGHT) {
      const { to } = city.arrow;
      city.arrow = null;
      const hit = city.guards.findIndex((g) => Math.hypot(crenels[g.at].x - to.x, crenels[g.at].y - to.y) <= STRIKE);
      if (hit >= 0) { city.guards.splice(hit, 1); city.down += 1; }
    }
  } else if (input.action && !city.nock) {
    city.arrow = { t: 0, to: sighted(city) };
    city.nock = NOCK;
    city.loosed += 1;
  }

  // The wave is over when nobody is left on the wall, whether shot or done shooting.
  if (city.rest <= 0 && !city.guards.length && !city.arrow) {
    city.wave += 1;
    city.rest = 1;
    if (city.wave >= waves.length) s.won = true;
  }
}

// ---- the gate: Giriba and the axe --------------------------------------------------------------
// The mark runs to and fro, faster as the gate gives.
export const mark = (city) => 0.5 - 0.5 * Math.cos(city.beat);
const pace = (city) => 1.6 - 0.06 * city.blows;

function gate(s, input, dt) {
  const { level, city } = s, at = level.city;
  city.swing = Math.max(0, city.swing - dt);
  city.hit = Math.max(0, city.hit - dt);
  city.beat += (dt / pace(city)) * Math.PI * 2;
  walk(city, input, dt, at.x0, at.x1);

  if (input.action && !city.swing && !city.stun && city.x >= at.reach) {
    city.swing = SWING;
    if (Math.abs(mark(city) - 0.5) <= BAND) { city.blows += 1; city.struck += 1; }
    else city.wasted += 1;
    if (city.blows >= BLOWS) { s.won = true; return; }
  }

  city.stone -= dt;
  if (city.stone > 0) return;
  city.stone += STONE;
  city.fallen += 1;
  if (city.x <= at.clear) return;
  Object.assign(city, { stun: 1, hit: 0.8, knocks: city.knocks + 1 });
  city.x = at.clear;
  if (city.knocks >= KNOCKS) {
    Object.assign(city, { knocks: 0, restarts: city.restarts + 1, blows: city.blows >= BLOWS / 2 ? BLOWS / 2 : 0, stone: STONE });
  }
}

// ---- the square: Makara and his old soldiers ---------------------------------------------------
export const doubt = (level, city) => level.city.doubts[city.at];

function square(s, input) {
  const { level, city } = s, question = doubt(level, city);
  const answer = question?.answers[input.ask];
  const key = `${city.at}-${input.ask}`;
  if (!answer || city.used.includes(key)) return;
  city.used.push(key);
  city.said = key;
  if (!answer.true) {
    // A proud word, and the swords come up again.
    Object.assign(city, { proud: city.proud + 1, dropped: Math.max(0, city.dropped - 1) });
    return;
  }
  city.at += 1;
  city.dropped += 1;
  if (city.at === level.city.doubts.length) { city.dropped = city.at; s.won = true; }
}

const KINDS = { throne: stepThrone, harbour, walls, gate, square };

// input: { left, right, up, down, action, haul, aimAt, ask }.
export function stepCity(s, input, dt) {
  if (s.won) return;
  const { city } = s;
  city.t += dt;
  city.stun = Math.max(0, city.stun - dt);
  KINDS[city.kind](s, input, dt);
}
