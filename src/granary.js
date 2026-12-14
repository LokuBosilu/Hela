// The Burning Granary: a commander gets the families out of the back gate, sends his own soldiers out
// of the way, and holds the road open against the fire. Pure rules.
//
// level.granary = {
//   gate: { x }, front: x,             where the gate is, and where ordered soldiers march to
//   clock,                             seconds until the granary roof falls
//   wells: [{ x }], families: [{ id, x, who: [name] }],
//   soldiers: [{ id, from, to }], fires: [{ id, x, at }] }   `at`: seconds until it catches

export const REACH = 1.1, SIGHT = 4.2, NOTICE = 0.5, AWAY = 12, ORDER_WAIT = 5, SULK = 15;
export const FIRE_HALF = 0.55, DOUSED = 22;
const WALK = 4.2, PATROL = 1.2, MARCH = 3.4, PAUSE = 1.3, NEXT = 0.75;

const posted = (g) => ({ ...g, x: g.from, dir: 1, goal: g.to, mode: 'walk', wait: 0, sulk: 0 });

export const createRescue = (level) => ({
  t: 0, order: 0, gate: false, bucket: false, saved: [], leading: null, followers: [], alert: 0, seer: null, prompt: null,
  called: 0, ordered: 0, doused: 0, drawn: 0, caught: 0, lost: 0,
  soldiers: level.granary.soldiers.map(posted),
  fires: level.granary.fires.map((f) => ({ ...f, out: 0 })),
});

export function setOut(s) {
  s.granary = createRescue(s.level);
  s.body.x = s.level.start.x;
  s.body.facing = -1;
}

export const burning = (fire, t) => t >= fire.at && t >= fire.out;

function march(g, level, dt) {
  g.sulk = Math.max(0, g.sulk - dt);
  if (g.mode === 'away') {
    // He marches eyes front, waits there, and comes back.
    g.wait -= dt;
    const to = g.wait > 0 ? level.granary.front : g.from;
    const pace = MARCH * dt;
    if (Math.abs(to - g.x) > pace) {
      g.dir = Math.sign(to - g.x);
      g.x += g.dir * pace;
    } else {
      g.x = to;
      if (g.wait <= 0) Object.assign(g, { mode: 'walk', goal: g.to, wait: PAUSE });
    }
    return;
  }
  if (g.wait > 0) {
    g.wait -= dt;
    if (g.wait <= 0) g.dir = Math.sign(g.goal - g.x) || g.dir;
    return;
  }
  const pace = PATROL * dt;
  if (Math.abs(g.goal - g.x) > pace) {
    g.dir = Math.sign(g.goal - g.x);
    g.x += g.dir * pace;
    return;
  }
  g.x = g.goal;
  Object.assign(g, { goal: g.goal === g.to ? g.from : g.to, wait: PAUSE });
}

// The soldier who has one of the villagers in view, or null. The commander himself is never doubted.
export function seenBy(r) {
  return r.soldiers.find((g) => g.mode === 'walk' && r.followers.some((p) => {
    const ahead = (p.x - g.x) * g.dir;
    return ahead > -0.3 && ahead < SIGHT;
  }))?.id ?? null;
}

// What pressing the button here would do.
export function deed(s) {
  const { level, body: c, granary: r } = s;
  const near = (x) => Math.abs(c.x - x) <= REACH;
  const { families, wells, gate } = level.granary;
  if (r.saved.length === families.length) return near(gate.x) ? { kind: 'sword' } : null;
  const family = !r.leading && families.find((f) => !r.saved.includes(f.id) && near(f.x));
  if (family) return { kind: 'call', family };
  if (!r.gate && near(gate.x)) return { kind: 'open' };
  const fire = r.bucket && r.fires.find((f) => burning(f, r.t) && Math.abs(c.x - f.x) <= REACH + FIRE_HALF);
  if (fire) return { kind: 'douse', fire };
  if (!r.bucket && wells.some((w) => near(w.x))) return { kind: 'draw' };
  const soldier = r.soldiers.filter((g) => g.mode === 'walk' && near(g.x)).sort((a, b) => Math.abs(c.x - a.x) - Math.abs(c.x - b.x))[0];
  if (soldier) return soldier.sulk ? { kind: 'refused', soldier } : r.order ? { kind: 'breath' } : { kind: 'order', soldier };
  return null;
}

function act(s, what) {
  const { granary: r, body: c } = s;
  if (what.kind === 'open') { r.gate = true; s.on.gate = true; }
  if (what.kind === 'call') {
    r.leading = what.family.id;
    r.called += 1;
    r.followers = what.family.who.map((who, i) => ({ who, x: what.family.x + i * 0.45, facing: -1 }));
  }
  if (what.kind === 'order') {
    Object.assign(what.soldier, { mode: 'away', wait: AWAY });
    r.order = ORDER_WAIT;
    r.ordered += 1;
  }
  if (what.kind === 'draw') { r.bucket = true; r.drawn += 1; }
  if (what.kind === 'douse') { what.fire.out = r.t + DOUSED; r.bucket = false; r.doused += 1; }
  if (what.kind === 'sword') { s.won = true; c.facing = -1; }
}

// Fire bars the way from either side; one already in it may walk out.
function walk(s, dx) {
  const { level, body: c, granary: r } = s;
  let x = c.x + dx;
  for (const f of r.fires) {
    const edge = FIRE_HALF + c.half;
    if (!burning(f, r.t) || Math.abs(c.x - f.x) < edge) continue;
    if (Math.abs(x - f.x) < edge || (c.x - f.x) * (x - f.x) < 0) x = f.x + Math.sign(c.x - f.x) * edge;
  }
  c.x = Math.min(Math.max(x, 1), level.length - 1);
}

// The family walks where the commander walked, in file behind him.
function trailing(s, dt) {
  const { body: c, granary: r } = s;
  r.followers.forEach((p, i) => {
    const want = c.x - c.facing * NEXT * (i + 1);
    const step = Math.max(-WALK * dt, Math.min(WALK * dt, want - p.x));
    if (Math.abs(step) > 0.001) p.facing = Math.sign(step);
    p.x += step;
  });
}

export function stepRescue(s, input, dt) {
  const { level, body: c, granary: r } = s;
  const { families, gate, clock } = level.granary;
  r.t += dt;
  r.order = Math.max(0, r.order - dt);
  const dx = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * WALK * dt;
  if (dx) c.facing = Math.sign(dx);
  walk(s, dx);
  trailing(s, dt);
  for (const g of r.soldiers) march(g, level, dt);

  const what = deed(s);
  r.prompt = what?.kind ?? null;
  if (input.action && what) act(s, what);

  const who = seenBy(r);
  r.seer = who;
  r.alert = who ? Math.min(1, r.alert + dt / NOTICE) : Math.max(0, r.alert - dt * 1.5);
  if (r.alert >= 1) {
    // They run for home, and that man will take no orders for a while.
    r.soldiers.find((g) => g.id === who).sulk = SULK;
    Object.assign(r, { caught: r.caught + 1, alert: 0, seer: null, leading: null, followers: [] });
  }

  // Through the gate: once the first of them reaches it, the rest follow out.
  if (r.leading && r.gate && r.followers[0].x <= gate.x + 0.4) {
    r.saved.push(r.leading);
    s.on[`saved${r.saved.length}`] = true;
    if (r.saved.length === families.length) s.on.allOut = true;
    Object.assign(r, { leading: null, followers: [] });
  }

  // The roof comes down: begin the night again, keeping those already out.
  if (r.t >= clock && r.saved.length < families.length) {
    const { saved, gate: open, lost, called, ordered, doused, drawn, caught } = r;
    s.granary = { ...createRescue(level), saved, gate: open, lost: lost + 1, called, ordered, doused, drawn, caught };
    c.x = level.start.x;
  }
}
