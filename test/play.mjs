// Shared helpers for driving a journey from a test.
import assert from 'node:assert/strict';
import { step, solids, leader, placeOf, BODY, overlaps, bodyOf } from '../src/sim.js';

export const DT = 1 / 60;
export const run = (s, input, seconds) => { for (let t = 0; t < seconds; t += DT) step(s, input, DT); };
export const lead = (s, who) => { if (leader(s) !== who) step(s, { switchTo: who }, DT); assert.equal(leader(s), who, `could not put ${who} in front`); };
export const act = (s) => step(s, { action: true }, DT);
export const charge = (s) => { act(s); for (let i = 0; i < 90 && s.charge; i++) step(s, {}, DT); run(s, {}, 0.3); };

// Walk the leader to x, jumping whenever something is in the way.
export function go(s, target) {
  const c = () => s.body;
  const dir = Math.sign(target - c().x);
  let was = null;
  for (let i = 0; i < 2000 && s.phase === 'journey' && (target - c().x) * dir > 0.05; i++) {
    const stuck = c().grounded && was === c().x;
    was = c().x;
    step(s, { right: dir > 0, left: dir < 0, jump: stuck }, DT);
  }
  run(s, {}, 0.5);
  if (s.phase === 'journey') assert.ok((target - c().x) * dir < 0.35, `${leader(s)} stopped at x=${c().x.toFixed(2)}, wanted ${target}`);
}

// Every follower at rest is standing on something.
export function followersRest(s) {
  run(s, {}, 4);
  const list = solids(s);
  for (const name of s.order.slice(1)) {
    const f = placeOf(s, name);
    const on = list.some((b) => !b.thin && Math.abs(b.y1 - f.y) < 0.02 && f.x + BODY.kambili.half > b.x0 && f.x - BODY.kambili.half < b.x1); // he can stand further over an edge
    assert.ok(f.grounded && on, `${name} is left hanging at ${f.x.toFixed(2)},${f.y.toFixed(2)}`);
  }
}

// Random play: the leader is never inside anything or outside the level, and nobody is left hanging.
export function fuzz(level, createState, stages, seed = 19) {
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const [index, stage] of stages.entries()) {
    for (let game = 0; game < 40; game++) {
      const s = createState(level);
      for (const flag of stage.flags) s.on[flag] = true;
      Object.assign(s.body, { x: stage.x, safe: stage.x });
      s.trail = [{ d: 4, h: 4, x: stage.x, y: 0, grounded: true, facing: 1 }];
      for (const slot of s.slots) Object.assign(slot, { d: 4, x: stage.x });
      let held = {};
      for (let i = 0; i < 2000; i++) {
        if (i % 25 === 0) held = { left: rand() < 0.35, right: rand() < 0.5 };
        const input = { ...held, jump: rand() < 0.04, action: rand() < 0.04, switchTo: rand() < 0.02 ? s.order[Math.floor(rand() * s.order.length)] : null };
        step(s, input, rand() < 0.02 ? 0.05 : DT);
        const c = s.body;
        const inside = solids(s).find((b) => !b.thin && overlaps(bodyOf(c), b));
        const where = `stage ${index} game ${game} frame ${i}: ${leader(s)} at ${c.x.toFixed(2)},${c.y.toFixed(2)}`;
        if (inside) assert.fail(`${where} is inside ${inside.id}`);
        if (!(c.y > -5 && c.x > 0 && c.x < level.length)) assert.fail(`${where} left the level`);
      }
      s.phase = 'journey';
      followersRest(s);
    }
  }
}
