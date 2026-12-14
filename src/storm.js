// The Battle of the Storm, in three parts: a night hauling ropes on a rolling deck, then at dawn the
// anchor lines of the enemy fleet, then fire arrows into the tangle. Pure rules.
//
// level.storm = {
//   deck: { x0, x1, stations: [{ x, name }], calls: [station], barrels: [x] },
//   fleet: { x: [ship x], range: [x0, x1] },
//   archer: { from: { x, y }, start: { x, y }, bounds: { x0, x1, y0, y1 }, sails: [{ y }] },
// }

export const REACH = 0.8, HAUL = 1.6, CALL = [7, 5.5], WARN = 1.8, WAVE_EVERY = 9, SLIPS = 3, HALF = 4;
export const CHOP = 1.5, WIND = 4.5, DRIFT_TIME = 1.2, LAMP = { period: 5, lit: 1.3, warn: 0.6 };
export const FLIGHT = 0.6, NOCK = 1.4, SAIL = 0.75, DOUSE = 6;
const RUN = 4.2, SLIDE = 1.2, ROLL = 6.5, JUMP = 7, GRAVITY = 18, BARREL = 3, ROW = 3.6, AIM = 5, STEER = 2.8;

export const createStorm = (level) => {
  const storm = {
    part: 'night', t: 0,
    // the night
    x: level.start.x, y: 0, vy: 0, face: 1, moved: 0,
    hauled: 0, progress: 0, gripping: false, call: null, rest: 1.5, stun: 0, safe: 0,
    wave: WAVE_EVERY - 2, hit: 0, slips: 0, restarts: 0, bumps: 0, waves: 0,
    barrels: level.storm.deck.barrels.map((x) => ({ x })),
    // the lines
    ships: [], wind: 1, chop: 0, at: null, cuts: 0, lost: 0, shot: 0,
    // the fire
    aim: { ...level.storm.archer.start }, goal: null, arrow: null, nock: 0, loosed: 0, sails: [], doused: 0, lit: 0,
  };
  moor(level, storm);
  return storm;
};

// Every ship back at her own anchor.
function moor(level, storm) {
  storm.ships = level.storm.fleet.x.map((x, i) => ({ x, group: i, anchored: true, from: x, to: x, moving: 0 }));
  Object.assign(storm, { chop: 0, at: null });
}

// The deck's roll, -1 to 1: which way is downhill, and how steep.
export const tilt = (storm) => Math.sin((storm.t / ROLL) * Math.PI * 2);
export const warned = (storm) => storm.wave <= WARN;
const stationBy = (level, x) => level.storm.deck.stations.findIndex((s) => Math.abs(s.x - x) <= REACH);

function ringOut(level, storm) {
  const { calls } = level.storm.deck;
  const long = CALL[storm.hauled < HALF ? 0 : 1];
  storm.call = { station: calls[storm.hauled % calls.length], left: long, long };
  storm.progress = 0;
}

// A mistake. Three and the night is taken again, from halfway if it was reached.
function slip(storm) {
  storm.slips += 1;
  if (storm.slips < SLIPS) return;
  Object.assign(storm, { slips: 0, restarts: storm.restarts + 1, hauled: storm.hauled >= HALF ? HALF : 0, call: null, rest: 2, progress: 0, wave: WAVE_EVERY });
}

function night(s, input, dt) {
  const { level, storm } = s, { deck } = level.storm;
  const holding = Boolean(input.haul || input.down);
  const lean = tilt(storm);
  const onDeck = (x) => Math.min(Math.max(x, deck.x0), deck.x1);
  storm.stun = Math.max(0, storm.stun - dt);
  storm.safe = Math.max(0, storm.safe - dt);
  storm.hit = Math.max(0, storm.hit - dt);

  const grounded = storm.y === 0;
  const near = stationBy(level, storm.x);
  storm.gripping = holding && grounded && !storm.stun && near >= 0;
  const before = storm.x;
  if (!storm.gripping) {
    const way = storm.stun ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (way) storm.face = way;
    storm.x = onDeck(storm.x + (way * RUN + lean * SLIDE) * dt);
    if (input.jump && grounded && !storm.stun) storm.vy = JUMP;
  }
  storm.vy -= GRAVITY * dt;
  storm.y = Math.max(0, storm.y + storm.vy * dt);
  if (storm.y === 0) storm.vy = 0;
  storm.moved = Math.abs(storm.x - before);

  // Loose barrels go wherever the deck sends them.
  for (const barrel of storm.barrels) {
    barrel.x = onDeck(barrel.x + lean * BARREL * dt);
    if (!storm.safe && !storm.gripping && storm.y < 0.55 && Math.abs(barrel.x - storm.x) < 0.55) {
      Object.assign(storm, { stun: 0.5, safe: 2, bumps: storm.bumps + 1 });
      storm.x = onDeck(storm.x + (Math.sign(lean) || 1) * 1.2);
    }
  }

  // The rope that has been called.
  if (!storm.call) {
    storm.rest -= dt;
    if (storm.rest <= 0) ringOut(level, storm);
  } else {
    storm.call.left -= dt;
    if (storm.gripping && near === storm.call.station) storm.progress += dt / HAUL;
    else storm.progress = Math.max(0, storm.progress - dt / HAUL / 2);
    if (storm.progress >= 1) {
      Object.assign(storm, { hauled: storm.hauled + 1, call: null, rest: 1, progress: 0 });
      if (storm.hauled >= deck.calls.length) {
        Object.assign(storm, { part: 'cut', x: level.storm.fleet.range[0] + 1, y: 0, stun: 0 });
        s.on.dawn = true;
        return;
      }
    } else if (storm.call.left <= 0) {
      Object.assign(storm, { call: null, rest: 1, progress: 0 });
      slip(storm);
    }
  }

  // The big wave.
  storm.wave -= dt;
  if (storm.wave <= 0) {
    storm.wave += WAVE_EVERY;
    storm.waves += 1;
    storm.hit = 0.8;
    if (!storm.gripping) {
      Object.assign(storm, { stun: 1, safe: 2 });
      storm.x = onDeck(storm.x + (Math.sign(tilt(storm)) || 1) * 3);
      slip(storm);
    }
  }
}

export const windAt = (t) => (Math.floor(t / WIND) % 2 ? -1 : 1);
export const turning = (t) => WIND - (t % WIND) < 1;
// What the watch on a ship is doing: 1 looking over the side, 'warn' about to, 0 away.
export function lamp(storm, i) {
  const at = (storm.t + i * 1.35) % LAMP.period;
  if (at < LAMP.lit) return 1;
  return at > LAMP.period - LAMP.warn ? 'warn' : 0;
}
export const tangled = (storm) => storm.ships.every((ship) => ship.group === storm.ships[0].group);

function cut(s, input, dt) {
  const { level, storm } = s, { fleet } = level.storm, { ships } = storm;
  const inRange = (x) => Math.min(Math.max(x, fleet.range[0]), fleet.range[1]);
  storm.wind = windAt(storm.t);
  storm.stun = Math.max(0, storm.stun - dt);

  let drifting = false;
  for (const ship of ships) {
    if (!ship.moving) continue;
    ship.moving = Math.max(0, ship.moving - dt / DRIFT_TIME);
    ship.x = ship.to + (ship.from - ship.to) * ship.moving;
    drifting ||= ship.moving > 0;
  }
  if (!drifting && tangled(storm)) {
    storm.part = 'fire';
    s.on.tangled = true;
    return;
  }

  const way = storm.stun ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (way) storm.face = way;
  const before = storm.x;
  storm.x = inRange(storm.x + way * ROW * dt);
  storm.moved = Math.abs(storm.x - before);

  // Under an anchor line that still holds.
  const near = ships.findIndex((ship) => ship.anchored && !ship.moving && Math.abs(ship.x - storm.x) <= REACH);
  storm.at = near < 0 ? null : near;
  const chopping = near >= 0 && Boolean(input.haul || input.down) && !way && !storm.stun;
  storm.chop = chopping ? storm.chop + dt / CHOP : 0;
  if (!chopping) return;
  if (lamp(storm, near) === 1) {
    // Seen: an arrow from above drives him off.
    Object.assign(storm, { chop: 0, stun: 0.9, shot: storm.shot + 1 });
    storm.x = inRange(storm.x - 1.6);
    return;
  }
  if (storm.chop < 1) return;

  storm.chop = 0;
  storm.cuts += 1;
  const ship = ships[near];
  ship.anchored = false;
  const mine = ships.filter((other) => other.group === ship.group);
  if (mine.some((other) => other.anchored)) return; // another line still holds them
  // Adrift: with the wind, into whoever lies that way.
  const places = mine.map((other) => ships.indexOf(other));
  const edge = storm.wind > 0 ? Math.max(...places) : Math.min(...places);
  const next = ships[edge + storm.wind];
  if (!next) {
    storm.lost += 1;
    s.on.strayed = true;
    moor(level, storm);
    return;
  }
  const gap = next.x - ships[edge].x - storm.wind * 2.6; // close enough to foul her rigging
  for (const other of mine) Object.assign(other, { from: other.x, to: other.x + gap, moving: 1, group: next.group });
}

// Where the arrow would go: the sight rides the roll of the deck she stands on.
export const sighted = (storm) => ({
  x: storm.aim.x + Math.sin(storm.t * 2.1) * 0.15,
  y: storm.aim.y + Math.sin((storm.t / 3.4) * Math.PI * 2) * 0.9,
});

function steer(level, storm, input, dt) {
  const { bounds } = level.storm.archer;
  const held = (p) => ({ x: Math.min(Math.max(p.x, bounds.x0), bounds.x1), y: Math.min(Math.max(p.y, bounds.y0), bounds.y1) });
  if (input.aimAt) storm.goal = held(input.aimAt);
  const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0), dy = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  if (dx || dy) {
    storm.goal = null;
    Object.assign(storm.aim, held({ x: storm.aim.x + dx * STEER * dt, y: storm.aim.y + dy * STEER * dt }));
  } else if (storm.goal) {
    const far = Math.hypot(storm.goal.x - storm.aim.x, storm.goal.y - storm.aim.y), k = far > AIM * dt ? (AIM * dt) / far : 1;
    storm.aim.x += (storm.goal.x - storm.aim.x) * k;
    storm.aim.y += (storm.goal.y - storm.aim.y) * k;
  }
}

// Where each sail hangs, its ship having drifted.
export const sailAt = (level, storm, i) => ({ x: storm.ships[i].x, y: level.storm.archer.sails[i].y });

function fire(s, input, dt) {
  const { level, storm } = s;
  if (!storm.sails.length) storm.sails = storm.ships.map(() => 0); // seconds each has left to burn
  storm.nock = Math.max(0, storm.nock - dt);
  steer(level, storm, input, dt);

  storm.sails.forEach((left, i) => {
    if (left <= 0) return;
    storm.sails[i] = Math.max(0, left - dt);
    if (!storm.sails[i]) { storm.doused += 1; s.on.doused = true; }
  });

  if (storm.arrow) {
    storm.arrow.t += dt;
    if (storm.arrow.t < FLIGHT) return;
    const { to } = storm.arrow;
    storm.arrow = null;
    const hit = storm.sails.findIndex((_, i) => {
      const sail = sailAt(level, storm, i);
      return Math.hypot(sail.x - to.x, sail.y - to.y) <= SAIL;
    });
    if (hit < 0) return;
    storm.sails[hit] = DOUSE;
    storm.lit += 1;
    // Two neighbours alight at once, and there is no beating it out.
    const order = storm.sails.map((_, i) => i).sort((a, b) => storm.ships[a].x - storm.ships[b].x);
    if (order.some((i, k) => k && storm.sails[i] > 0 && storm.sails[order[k - 1]] > 0)) {
      storm.sails = storm.sails.map(() => DOUSE * 99);
      s.won = true;
    }
    return;
  }
  if (input.action && !storm.nock) {
    storm.arrow = { t: 0, to: sighted(storm) };
    storm.nock = NOCK;
    storm.loosed += 1;
  }
}

// input: { left, right, up, down, jump, action, haul, aimAt }.
export function stepStorm(s, input, dt) {
  if (s.won) return;
  s.storm.t += dt;
  if (s.storm.part === 'night') night(s, input, dt);
  else if (s.storm.part === 'cut') cut(s, input, dt);
  else fire(s, input, dt);
}
