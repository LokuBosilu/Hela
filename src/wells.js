// The Black Wells: one climbs the falls through the curse, one keeps the sick alive below. Pure rules.
//
// level.wells = {
//   pot: { x }, sick: [{ id, who, x, health, lasts }]   `lasts`: seconds a full patient holds on
//   valley: { x0, x1 }, face: { x0, x1, ledges: [0, …, top] },
//   stones: [{ x, y0, y1, period, phase }], water: [{ y0, y1, period, on, phase }],
//   loose: [{ x0, x1, y0, y1 }],                        holds that give way
//   visions: [{ id, who, y0, y1, words }] }
//
// The one being played is s.body / s.order[0]; the other is s.slots[0].

export const CUPS = 2, CURE = 0.55, REACH = 0.75, WARN = 0.75;
export const MID = 0.6; // where on the climber a stone or the water strikes
const WALK = 4.2, UP = 2.4, ACROSS = 2.2, HEAVY_UP = 1.15, HEAVY_ACROSS = 1.6, SLIDE = 0.8;
const DROP = 14, STONE = 7, GIVE = 0.3, BREW = 0.6;

export const createWells = (level) => ({
  t: 0, begun: false, cups: 0, brew: 0, brewed: 0, tended: 0, fallen: 0, lost: 0, rest: 0, loose: 0, falling: false, vision: null,
  sick: Object.fromEntries(level.wells.sick.map((p) => [p.id, p.health])),
});

export function setOut(s) {
  const { level } = s;
  s.wells = createWells(level);
  s.body.x = level.start.x;
  Object.assign(s.slots[0], { x: level.wells.start, y: 0, grounded: true, facing: 1 });
}

// Where a falling stone is at time `t`: its height, 'warn' as grit comes down ahead of it, or null.
export function stoneAt(stone, t) {
  const at = (t + (stone.phase ?? 0)) % stone.period;
  if (at < (stone.y1 - stone.y0) / STONE) return stone.y1 - STONE * at;
  return at > stone.period - WARN ? 'warn' : null;
}

// 0 while a gush is still, 'warn' just before it breaks out, 1 while it pours.
export function gushAt(water, t) {
  const at = (t + (water.phase ?? 0)) % water.period;
  if (at < water.on) return 1;
  return at > water.period - WARN ? 'warn' : 0;
}

const between = (v, a, b) => v >= a && v <= b;
export const isLoose = (level, x, y) => level.wells.loose.some((h) => between(x, h.x0, h.x1) && between(y + MID, h.y0, h.y1));

function struck(level, c, t) {
  return level.wells.stones.some((stone) => {
    const y = stoneAt(stone, t);
    return typeof y === 'number' && Math.abs(c.x - stone.x) < 0.55 && Math.abs(c.y + MID - y) < 0.65;
  }) || level.wells.water.some((w) => gushAt(w, t) === 1 && between(c.y + MID, w.y0, w.y1));
}

function lose(s, c) {
  const w = s.wells;
  w.fallen += 1;
  w.falling = true;
  w.loose = 0;
  c.grounded = false;
}

function climb(s, c, input, dt) {
  const { level, wells: w } = s;
  const { face, visions } = level.wells;
  if (w.falling) {
    c.y = Math.max(w.rest, c.y - DROP * dt);
    if (c.y === w.rest) { w.falling = false; c.grounded = true; c.climbing = false; }
    w.vision = null;
    return;
  }
  const up = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  const across = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const seen = visions.find((v) => between(c.y, v.y0, v.y1 - 0.01));
  w.vision = seen?.id ?? null;
  if (across) c.facing = across;
  const was = c.y;
  c.x = Math.min(Math.max(c.x + across * (seen ? HEAVY_ACROSS : ACROSS) * dt, face.x0 + 0.4), face.x1 - 0.4);
  // In a vision he must hold on: let go and he slides.
  const rise = seen && !up && !across ? -SLIDE : up * (seen ? HEAVY_UP : UP);
  c.y = Math.min(Math.max(c.y + rise * dt, 0), face.ledges.at(-1));

  // A ledge passed going up is the place to fall back to, and somewhere to stand.
  const ledge = face.ledges.find((y) => (was < y && c.y >= y) || (!up && Math.abs(c.y - y) < 0.12) || (up < 0 && was > y && c.y <= y));
  if (ledge !== undefined) {
    if (ledge !== w.rest) c.y = ledge;
    w.rest = ledge;
    const index = face.ledges.indexOf(ledge);
    if (index > 0) s.on[`ledge${index}`] = true;
  }
  c.grounded = face.ledges.some((y) => Math.abs(c.y - y) < 0.01);
  c.climbing = !c.grounded;
  if (c.y > 0) w.begun = true;
  if (c.grounded) { w.loose = 0; return; }

  w.loose = seen && isLoose(level, c.x, c.y) ? w.loose + dt : 0;
  if (w.loose > GIVE || struck(level, c, w.t)) lose(s, c);
}

function tend(s, c, input, dt) {
  const { level, wells: w } = s;
  const { valley, pot, sick } = level.wells;
  const across = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (across) c.facing = across;
  c.x = Math.min(Math.max(c.x + across * WALK * dt, valley.x0), valley.x1);
  if (!input.action) return;
  if (Math.abs(c.x - pot.x) <= REACH) {
    if (w.cups < CUPS && !w.brew) { w.cups += 1; w.brewed += 1; w.brew = BREW; }
    return;
  }
  const patient = sick.filter((p) => Math.abs(c.x - p.x) <= REACH).sort((a, b) => w.sick[a.id] - w.sick[b.id])[0];
  if (patient && w.cups) {
    w.cups -= 1;
    w.tended += 1;
    w.sick[patient.id] = Math.min(1, w.sick[patient.id] + CURE);
  }
}

// Swaps which of the two is being played.
export function turnTo(s) {
  const other = s.slots[0];
  s.slots[0] = { ...s.body };
  s.body = { ...s.body, ...other, vy: 0 };
  s.order.reverse();
}

export function stepWells(s, input, dt) {
  const { level, wells: w } = s;
  w.t += dt;
  w.brew = Math.max(0, w.brew - dt);
  const playing = s.order[0];
  const climber = playing === 'ravana' ? s.body : s.slots[0];
  if (playing === 'ravana') climb(s, s.body, input, dt);
  else tend(s, s.body, input, dt);

  // The sick weaken from the moment the climb begins.
  if (w.begun) {
    for (const p of level.wells.sick) w.sick[p.id] = Math.max(0, w.sick[p.id] - dt / p.lasts);
    if (level.wells.sick.some((p) => w.sick[p.id] <= 0)) {
      // Too long. Back to the last ledge, and they are given a little more time.
      w.lost += 1;
      for (const p of level.wells.sick) w.sick[p.id] = 0.7;
      Object.assign(climber, { y: w.rest, grounded: true, climbing: false });
      w.falling = false;
      w.vision = null;
    }
  }
  if (playing === 'ravana' && s.body.grounded && s.body.y === level.wells.face.ledges.at(-1)) s.won = true;
}
