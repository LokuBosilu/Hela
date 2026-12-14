// The throne hall: one blow that shatters the old sword, the serpent turning on the others, the
// Chandrahasa drawn from the black stone, and one stroke. Pure rules; city.js hands the stage here.
//
// level.city = { kind: 'throne', x0, x1, strikeAt, stone, friends: [{ name, x }], order: [friend] }
// s.city.stage goes 'strike' → 'guard' → 'draw' → 'stroke'.

export const COVER = 0.9, WARNING = 2.6, QUICKER = 0.2, PAUSE = 1.2, FALLS = 3;
export const PULL = 6, SWEEP = 2.4, TELL = 0.9, AIR = 0.65, SLIP = 0.22, TRUE = 0.12;
const RUN = 5.2;

const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

export const createThrone = () => ({
  stage: 'strike', blow: 0, // the old sword is swinging
  guard: 0, wait: PAUSE, due: 0, shielded: 0, fell: 0, // the serpent against the others
  drawn: 0, sweep: SWEEP, air: 0, leapt: 0, thrown: 0, // at the stone
  beat: 0, missed: 0, // the stroke
});

// The mark runs from 0 to 1 and back; the stroke is true in the middle.
export const aimMark = (city) => 0.5 - 0.5 * Math.cos(city.beat * 3.2);

// Which friend the serpent is bent on, or nobody while it gathers itself.
export const threatened = (level, city) => (city.stage === 'guard' && city.due > 0 ? level.city.order[city.guard] : null);

export function stepThrone(s, input, dt) {
  const { level, city } = s, at = level.city;
  const pressed = Boolean(input.action || input.jump);
  city.blow = Math.max(0, city.blow - dt);
  city.air = Math.max(0, city.air - dt);
  city.moved = 0;

  if (city.stage === 'strike' || city.stage === 'guard') {
    const way = city.stun ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (way) city.face = way;
    const before = city.x;
    city.x = clamp(city.x + way * RUN * dt, at.x0, at.x1);
    city.moved = Math.abs(city.x - before);
  }

  if (city.stage === 'strike') {
    if (pressed && city.x >= at.strikeAt) {
      Object.assign(city, { stage: 'guard', blow: 0.6, face: -1 });
    }
  } else if (city.stage === 'guard') {
    guard(city, at, dt);
  } else if (city.stage === 'draw') {
    draw(city, input, Boolean(input.jump), dt); // E holds the grip here, so only a jump leaps
  } else {
    city.beat += dt;
    if (!pressed || city.stun) return;
    if (Math.abs(aimMark(city) - 0.5) <= TRUE) {
      city.blow = 0.8;
      s.won = true;
    } else {
      city.missed++;
      city.stun = 0.8;
    }
  }
}

function guard(city, at, dt) {
  if (city.due <= 0) {
    city.wait -= dt;
    if (city.wait <= 0) city.due = WARNING - city.guard * QUICKER;
    return;
  }
  city.due -= dt;
  if (city.due > 0) return;
  city.due = 0;
  city.wait = PAUSE;
  const friend = at.friends[at.order[city.guard]];
  if (Math.abs(friend.x - city.x) <= COVER) {
    city.shielded++;
    city.guard++;
    city.stun = 0.35;
    if (city.guard >= at.order.length) {
      // The last of it drives him back against the stone.
      Object.assign(city, { stage: 'draw', x: at.stone, face: 1, stun: 0 });
    }
    return;
  }
  city.fell++;
  if (city.fell % FALLS === 0) {
    city.restarts++;
    city.guard = 0;
  }
}

function draw(city, input, pressed, dt) {
  if (pressed && !city.air && !city.stun) {
    city.air = AIR;
    city.leapt++;
  }
  city.sweep -= dt;
  if (city.sweep <= 0) {
    city.sweep = SWEEP;
    if (!city.air) {
      city.thrown++;
      city.stun = 0.6;
      city.drawn = Math.max(0, city.drawn - SLIP);
    }
  }
  city.pulling = Boolean(input.haul || input.down) && !city.air && !city.stun;
  if (!city.pulling) return;
  city.drawn = Math.min(1, city.drawn + dt / PULL);
  if (city.drawn >= 1) Object.assign(city, { stage: 'stroke', pulling: false, beat: 0, stun: 0.4 });
}
