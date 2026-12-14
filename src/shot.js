// The great black bird, taken in three arrows. He sits, flits to another perch and sits again, and
// each time he is struck he grows warier. The sight drifts to where the archer points and sways with
// their breathing, and small crows cross the arrow's path. Pure rules.
//
// level.shot = { at, from: { x, y }, start: { x, y }, bounds: { x0, x1, y0, y1 }, perches: [[x, y]],
//                crows: [{ x, y, reach, period, phase }] }   each bobs `reach` above and below y

export const FLIGHT = 0.4, HIT = 0.4, SETTLE = 1.2, DRIFT = 5, BLOCK = 0.3;
// One for each arrow that must find him.
export const STAGES = [
  { sit: 1.4, glide: 0.9, sway: 0.17, crows: 0 },
  { sit: 1.15, glide: 0.75, sway: 0.2, crows: 1 },
  { sit: 1, glide: 0.65, sway: 0.23, crows: 2 },
];
const STEER = 2.6;

export const createShot = (level) => ({
  t: 0, aim: { ...level.shot.start }, goal: null, arrow: null, rest: 0, loosed: 0, misses: 0, blocked: 0, hit: false,
  hits: 0, since: 0, perch: 0, leapt: null, last: null,
});

export const stageOf = (shot) => STAGES[Math.min(shot.hits ?? 0, STAGES.length - 1)];

// Which leg of his round he is on at time `t`: a sit, then the flight to the next perch.
function leg(shot, t) {
  const { sit, glide } = stageOf(shot), turn = sit + glide;
  // Struck, he takes off at once rather than sitting.
  const u = t - shot.since + (shot.hits ? sit : 0);
  const n = Math.floor(u / turn);
  return { n, into: u - n * turn, sit, glide };
}

// Where the bird is at time `t`, and whether it is sitting.
export function birdAt(level, shot, t = shot.t) {
  const { perches } = level.shot, at = (i) => perches[i % perches.length];
  const { n, into, sit, glide } = leg(shot, t);
  const a = n === 0 && shot.leapt ? [shot.leapt.x, shot.leapt.y] : at(shot.perch + n), b = at(shot.perch + n + 1);
  const toward = Math.sign(b[0] - a[0]) || 1;
  if (into < sit) return { x: a[0], y: a[1], sitting: true, toward };
  const k = (into - sit) / glide, ease = k * k * (3 - 2 * k);
  return { x: a[0] + (b[0] - a[0]) * ease, y: a[1] + (b[1] - a[1]) * ease + Math.sin(k * Math.PI) * 0.7, sitting: false, toward };
}

// The small crows in the air just now.
export const crowsAt = (level, shot, t = shot.t) => (level.shot.crows ?? []).slice(0, stageOf(shot).crows)
  .map((c) => ({ x: c.x, y: c.y + Math.sin((t / c.period) * Math.PI * 2 + c.phase) * c.reach }));

// Where the arrow would go if it were loosed now.
export const sighted = (shot) => {
  const { sway } = stageOf(shot);
  return { x: shot.aim.x + Math.sin(shot.t * 2.3) * sway, y: shot.aim.y + Math.sin(shot.t * 3.7 + 1) * sway * 0.7 };
};

function steer(level, shot, input, dt) {
  const { bounds } = level.shot;
  const held = (p) => ({ x: Math.min(Math.max(p.x, bounds.x0), bounds.x1), y: Math.min(Math.max(p.y, bounds.y0), bounds.y1) });
  if (input.aimAt) shot.goal = held(input.aimAt);
  const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0), dy = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  if (dx || dy) {
    shot.goal = null; // the keys take over from the mouse
    Object.assign(shot.aim, held({ x: shot.aim.x + dx * STEER * dt, y: shot.aim.y + dy * STEER * dt }));
  } else if (shot.goal) {
    const far = Math.hypot(shot.goal.x - shot.aim.x, shot.goal.y - shot.aim.y), k = far > DRIFT * dt ? (DRIFT * dt) / far : 1;
    shot.aim.x += (shot.goal.x - shot.aim.x) * k;
    shot.aim.y += (shot.goal.y - shot.aim.y) * k;
  }
}

// The arrow is gone without taking him; another is nocked.
function spent(shot, why) {
  Object.assign(shot, { arrow: null, rest: SETTLE, last: why });
}

// An arrow that finds him. Returns true when it is the last one needed.
function strike(shot, level, bird) {
  shot.arrow = null;
  shot.last = 'struck';
  if (shot.hits === STAGES.length - 1) {
    shot.hits += 1;
    shot.hit = true;
    shot.fell = { x: bird.x, y: bird.y, at: shot.t };
    return true;
  }
  const { n } = leg(shot, shot.t);
  Object.assign(shot, { perch: (shot.perch + n) % level.shot.perches.length, leapt: { x: bird.x, y: bird.y }, hits: shot.hits + 1, since: shot.t, rest: SETTLE });
  return false;
}

// input: { left, right, up, down, action, aimAt }. Returns true when the last arrow finds the bird.
export function shoot(level, shot, input, dt) {
  if (shot.hit) return false;
  shot.t += dt;
  shot.rest = Math.max(0, shot.rest - dt);
  steer(level, shot, input, dt);

  if (shot.arrow) {
    shot.arrow.t += dt;
    const { from } = level.shot, { to } = shot.arrow, k = Math.min(1, shot.arrow.t / FLIGHT);
    const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k;
    if (crowsAt(level, shot).some((c) => Math.hypot(c.x - x, c.y - y) <= BLOCK)) {
      shot.blocked += 1;
      spent(shot, 'crow');
      return false;
    }
    if (k < 1) return false;
    const bird = birdAt(level, shot);
    if (Math.hypot(bird.x - to.x, bird.y - to.y) <= HIT) return strike(shot, level, bird);
    shot.misses += 1;
    spent(shot, 'miss');
    return false;
  }
  if (input.action && !shot.rest) {
    shot.arrow = { t: 0, to: sighted(shot) };
    shot.loosed += 1;
  }
  return false;
}
