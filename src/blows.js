// When things happen within one move of a fight. `t` runs from 0 to 1 over the move, and the blow lands
// at HIT: by then whoever strikes has arrived, the blade is down and the arrow is in.
export const HIT = 0.55, LOOSE = 0.27;

const ease = (from, to, t) => {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * (3 - 2 * x);
};

// How far toward the one being struck, 0 at home and 1 in reach. Out, stay for the blow, back.
export const lunge = (t) => ease(0.04, 0.44, t) * (1 - ease(0.68, 0.96, t));

// A figure's `action` for a blow by hand: 1 is wound up, 0.6 and below is brought down.
export const swing = (t) => (t < 0.45 ? 1 : t < HIT ? 1 - 0.45 * ease(0.45, HIT, t) : 0.55 * (1 - ease(0.66, 0.95, t)));

// The same for a bow: drawn, held, loosed, the bow arm staying out a moment.
export const draw = (t) => (t < LOOSE ? Math.max(0.05, ease(0, LOOSE - 0.05, t)) : t < 0.7 ? 0.05 : 0);

// How far along its flight an arrow is, or null while it is not in the air.
export const flight = (t) => (t < LOOSE || t > HIT ? null : (t - LOOSE) / (HIT - LOOSE));

// Staggering back from a blow taken at HIT.
export const knock = (t) => (t < HIT ? 0 : ease(HIT, HIT + 0.1, t) * (1 - ease(0.74, 1, t)));

// The place `gap` short of `to`, coming from `from`, gone `k` of the way there.
export function reach(from, to, gap, k) {
  const dx = to.x - from.x, dz = to.z - from.z, far = Math.hypot(dx, dz) || 1;
  const go = (Math.max(0, far - gap) / far) * k;
  return { x: from.x + dx * go, z: from.z + dz * go };
}
