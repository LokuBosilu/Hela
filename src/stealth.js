// Getting past those who watch: guards who walk a floor and look ahead of them, crows whose eyes light
// a patch of it, shadows to hide in, and bells that a thrown pebble can ring. Pure rules.
//
// level.watch = { floors, hides, guards, crows, bells }
//   hide  { x, floor }
//   guard { id, floor, from, to, face, range, bell }   from === to stands watch, facing `face`
//   crow  { id, floor, x0, x1, period, on, phase }
//   bell  { id, x, floor, range }                      `range`: how far a pebble reaches it

export const HIDE = 0.65; // half the width of a patch of shadow
export const NOTICE = 0.45, WARN = 0.7, LOOK = 4, THROW = 0.35;
const WALK = 1.3, HURRY = 2.2, PAUSE = 1.4, TOUCH = 0.55;

const posted = (g) => ({ ...g, x: g.from, dir: g.face ?? 1, mode: 'walk', wait: 0, goal: g.from === g.to ? g.from : g.to });

export const createStealth = (level, start) => ({
  t: 0, alert: 0, caught: 0, rang: 0, safe: { x: start, y: 0 },
  guards: level.watch.guards.map(posted),
});

export const onFloor = (level, c) => level.watch.floors.findLastIndex((y) => c.y >= y - 0.05);
// Level with a watcher: standing on the floor or jumping above it, not on the ladder between.
const onLevel = (level, c, floor) => !c.climbing && c.y >= level.watch.floors[floor] - 0.05 && c.y < level.watch.floors[floor] + 1.8;

const shadowAt = (level, c) => c.grounded && !c.climbing
  && level.watch.hides.find((h) => Math.abs(c.x - h.x) <= HIDE && Math.abs(c.y - level.watch.floors[h.floor]) < 0.05);
export const hidden = (level, c) => Boolean(shadowAt(level, c));

// 0 while a crow's eyes are dark, 'warn' as they are about to light, 1 while they are lit.
export function gaze(crow, t) {
  const at = (t + (crow.phase ?? 0)) % crow.period;
  if (at < crow.on) return 1;
  return at > crow.period - WARN ? 'warn' : 0;
}

// Who has the leader in view, or null.
export function seenBy(s) {
  const { level, body: c, stealth } = s;
  if (hidden(level, c)) return null;
  for (const g of stealth.guards) {
    if (!onLevel(level, c, g.floor)) continue;
    const ahead = (c.x - g.x) * g.dir;
    if ((ahead > -0.3 && ahead < g.range) || Math.abs(c.x - g.x) < TOUCH) return g.id;
  }
  for (const crow of level.watch.crows) {
    if (onLevel(level, c, crow.floor) && gaze(crow, stealth.t) === 1 && c.x > crow.x0 && c.x < crow.x1) return crow.id;
  }
  return null;
}

function walk(g, bell, dt) {
  const still = g.from === g.to;
  if (g.mode === 'look') {
    g.wait -= dt;
    // He peers at the bell, then behind him.
    g.dir = g.wait > LOOK / 4 ? g.toward : -g.toward;
    if (g.wait <= 0) g.mode = 'back';
    return;
  }
  if (g.wait > 0) {
    g.wait -= dt;
    if (g.wait <= 0 && g.mode === 'walk' && !still) g.dir = Math.sign(g.goal - g.x) || g.dir;
    return;
  }
  const to = g.mode === 'go' ? bell.x : g.mode === 'back' ? g.from : g.goal;
  const pace = (g.mode === 'go' ? HURRY : WALK) * dt;
  if (Math.abs(to - g.x) > pace) {
    g.dir = Math.sign(to - g.x);
    g.x += g.dir * pace;
    return;
  }
  g.x = to;
  if (g.mode === 'go') Object.assign(g, { mode: 'look', wait: LOOK, toward: g.dir });
  else if (g.mode === 'back') {
    Object.assign(g, { mode: 'walk', goal: still ? g.from : g.to, wait: still ? 0 : PAUSE });
    if (still) g.dir = g.face ?? 1;
  } else if (!still) Object.assign(g, { goal: g.goal === g.to ? g.from : g.to, wait: PAUSE });
}

// One moment of being watched. `input.action` throws a pebble at a bell on this floor.
export function watch(s, input, dt) {
  const { level, body: c, stealth } = s;
  stealth.t += dt;
  const floor = onFloor(level, c);
  // The head of each ladder is a place to come back to, until a shadow is reached.
  if (floor > 0 && c.grounded && !s.on[`floor${floor}`]) {
    s.on[`floor${floor}`] = true;
    stealth.safe = { x: c.x, y: level.watch.floors[floor] };
  }

  if (input.action && c.grounded && !c.climbing) {
    const bell = level.watch.bells.find((b) => b.floor === floor && Math.abs(b.x - c.x) <= b.range);
    const guards = bell ? stealth.guards.filter((g) => g.bell === bell.id && g.mode === 'walk') : [];
    if (guards.length) {
      stealth.rang += 1;
      stealth.rung = bell.id;
      for (const g of guards) Object.assign(g, { mode: 'go', wait: THROW, dir: Math.sign(bell.x - g.x) || g.dir });
    }
  }
  for (const g of stealth.guards) walk(g, level.watch.bells.find((b) => b.id === g.bell), dt);

  const who = seenBy(s);
  stealth.seer = who;
  stealth.alert = who ? Math.min(1, stealth.alert + dt / NOTICE) : Math.max(0, stealth.alert - dt * 1.5);
  const shadow = shadowAt(level, c);
  if (shadow) stealth.safe = { x: shadow.x, y: level.watch.floors[shadow.floor] };
  if (stealth.alert >= 1) {
    Object.assign(stealth, { caught: stealth.caught + 1, alert: 0, seer: null, guards: level.watch.guards.map(posted) });
    Object.assign(c, { x: stealth.safe.x, y: stealth.safe.y, vy: 0, grounded: true, climbing: false });
    s.trail = [{ d: 4, h: 4, x: c.x, y: c.y, grounded: true, facing: c.facing }];
  }
}
