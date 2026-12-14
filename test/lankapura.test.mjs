// The taking of Lankapura: each stage can be won by scripted play, and each can be lost.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step } from '../src/sim.js';
import { beamAt, sighted, mark, BEAM, WARN, BAND } from '../src/city.js';
import { createBattle, act, moves, intent } from '../src/battle.js';
import { TUNNELS, HARBOUR, WALLS, GATE, SQUARE, STEPS, THRONE, CROWNING } from '../src/levels/lankapura.js';
import { aimMark, threatened, TRUE, AIR } from '../src/throne.js';
import { DT } from './play.mjs';

const until = (s, what, ready, input = () => ({}), seconds = 200) => {
  for (let t = 0; t < seconds; t += DT) {
    if (ready()) return;
    step(s, input(), DT);
  }
  assert.fail(`never ${what}`);
};
const toward = (s, x) => () => ({ right: s.body.x < x - 0.05, left: s.body.x > x + 0.05 });
const goTo = (s, x, what) => until(s, what, () => Math.abs(s.body.x - x) < 0.1, toward(s, x), 20);

test('Chara gets through the tunnels without being seen', () => {
  const s = createState(TUNNELS);
  const [walker, sentry] = s.stealth.guards;
  goTo(s, 5, 'reached the first shadow');
  until(s, 'the walker went ahead', () => walker.dir === 1 && walker.x > 9.5);
  goTo(s, 11, 'reached the second shadow');
  until(s, 'the walker passed her', () => walker.dir === -1 && walker.x < 9.6);
  goTo(s, 16, 'reached the shadow before the sentry');
  step(s, { action: true }, DT);
  until(s, 'the sentry reached the bell', () => sentry.x < 14.2);
  goTo(s, 29.5, 'reached the sluice wheel');
  step(s, { action: true }, DT);
  until(s, 'the sluice opened', () => s.drop.sluice >= 1);
  until(s, 'got out', () => s.won, toward(s, 34), 10);
  assert.equal(s.stealth.caught, 0);
});

test('walking straight at the walker sends Chara back to a shadow', () => {
  const s = createState(TUNNELS);
  until(s, 'seen', () => s.stealth.caught > 0, () => ({ right: true }), 20);
  assert.ok(TUNNELS.watch.hides.some((h) => Math.abs(h.x - s.body.x) < 0.01), `came back to a shadow, not ${s.body.x}`);
});

test('Mega raises the chain by winding when the lanterns are away', () => {
  const s = createState(HARBOUR);
  const { winches, lamps } = HARBOUR.city, { city } = s;
  // Will this spot stay dark for the next stretch?
  const dark = (x, long) => lamps.every((lamp) => {
    for (let t = 0; t < long; t += 0.05) if (Math.abs(beamAt(lamp, city.t + t) - x) <= BEAM) return false;
    return true;
  });
  until(s, 'raised the chain', () => s.won, () => {
    const i = city.wound.findIndex((w) => w < 1), x = winches[i]?.x;
    if (Math.abs(city.x - x) > 0.4) return { right: city.x < x, left: city.x > x };
    return { haul: dark(city.x, 0.2) };
  });
  assert.equal(city.caught, 0);
});

test('winding in the lantern light loses the chain', () => {
  const s = createState(HARBOUR);
  const { city } = s;
  until(s, 'been seen', () => city.caught > 0, () => ({ right: city.x < 5.9, left: city.x > 6.1, haul: Math.abs(city.x - 6) < 0.3 }), 60);
  assert.ok(city.wound[0] < 1);
});

test('Darani clears the wall', () => {
  const s = createState(WALLS);
  const { crenels } = WALLS.city, { city } = s;
  until(s, 'cleared the wall', () => s.won, () => {
    const guard = city.guards[0];
    if (!guard || city.arrow) return {};
    const at = crenels[guard.at];
    // Aim so that the sway carries the sight onto him.
    const sway = sighted(city);
    const aimAt = { x: at.x - (sway.x - city.aim.x), y: at.y - (sway.y - city.aim.y) };
    return { aimAt, action: Math.hypot(sway.x - at.x, sway.y - at.y) < 0.3 && !city.nock };
  });
  assert.equal(city.restarts, 0);
  assert.equal(city.down, WALLS.city.waves.flat().length);
});

test('standing idle below the wall loses the stage back to the start', () => {
  const s = createState(WALLS);
  until(s, 'driven back', () => s.city.restarts > 0, undefined, 60);
  assert.equal(s.city.wave, 0);
  assert.equal(s.won, false);
});

test('Giriba breaks the gate by swinging true and stepping back from the stones', () => {
  const s = createState(GATE);
  const { city } = s, at = GATE.city;
  until(s, 'broke the gate', () => s.won, () => {
    const back = city.stone < WARN;
    const goal = back ? at.clear - 0.3 : at.reach + 0.5;
    return { left: city.x > goal + 0.1, right: city.x < goal - 0.1, action: !back && !city.swing && Math.abs(mark(city) - 0.5) < BAND * 0.7 };
  });
  assert.equal(city.knocks + city.restarts, 0);
  assert.equal(city.wasted, 0);
});

test('standing under the stones throws the gate stage back', () => {
  const s = createState(GATE);
  until(s, 'knocked back to the start', () => s.city.restarts > 0, () => ({ right: true }), 60);
  assert.equal(s.won, false);
});

test('honest words drop the swords and proud ones raise them', () => {
  const s = createState(SQUARE);
  const { doubts } = SQUARE.city;
  const proud = doubts[1].answers.findIndex((a) => !a.true), say = (n) => step(s, { ask: n }, DT);
  say(doubts[0].answers.findIndex((a) => a.true));
  assert.equal(s.city.dropped, 1);
  say(proud);
  assert.equal(s.city.dropped, 0);
  say(proud);
  assert.equal(s.city.proud, 1, 'the same words cannot be said twice');
  for (const d of doubts.slice(1)) say(d.answers.findIndex((a) => a.true));
  assert.equal(s.won, true);
  assert.equal(s.city.dropped, doubts.length);
});

test('every doubt has exactly one honest answer, not always in the same place', () => {
  const places = SQUARE.city.doubts.map((d) => d.answers.map((a) => Boolean(a.true)));
  for (const p of places) assert.equal(p.filter(Boolean).length, 1);
  assert.ok(new Set(places.map((p) => p.indexOf(true))).size > 1);
});

// Plays a fight by a simple plan: heal when hurt, block heavy blows, otherwise wear them down.
function fight(id, plan) {
  const b = createBattle([], id);
  for (let i = 0; i < 400 && !b.won && !b.restarts; i++) {
    const open = moves(b).filter((m) => m.open).map((m) => m.id);
    act(b, plan(b, open) ?? open[0]);
  }
  return b;
}
const HEAVY = { volley: true, cleave: true };
const sensible = (b, open) => ['fell', b.hearts <= 3 ? 'salve' : null, HEAVY[intent(b)] ? 'shield' : null, 'brand', HEAVY[intent(b)] ? 'fire' : null, HEAVY[intent(b)] ? 'shadowshot' : null, 'arrow', 'strike', 'hammer', 'sword', 'staff'].find((m) => open.includes(m));

test('both generals can be beaten on the steps', () => {
  assert.deepEqual(STEPS.fights, ['steps1', 'steps2']);
  for (const id of STEPS.fights) assert.equal(fight(id, sensible).won, true, id);
});

test('doing nothing but poke at them loses on the steps', () => {
  for (const id of STEPS.fights) {
    const b = fight(id, (b, open) => ['arrow', 'strike', 'hammer', 'sword', 'staff'].find((m) => open.includes(m)));
    assert.ok(b.restarts > 0, id);
  }
});

// Plays the throne hall as a careful player would.
function throneHands(s) {
  const city = s.city, at = THRONE.city;
  if (city.stage === 'strike') return city.x >= at.strikeAt ? { action: true } : { right: true };
  if (city.stage === 'guard') {
    const bent = threatened(THRONE, city);
    if (bent === null) return {};
    const goal = at.friends[bent].x;
    return { left: city.x > goal + 0.3, right: city.x < goal - 0.3 };
  }
  if (city.stage === 'draw') return { haul: true, jump: city.sweep < AIR * 0.5 && !city.air };
  return { action: Math.abs(aimMark(city) - 0.5) < TRUE * 0.6 };
}

test('the throne hall is won by shielding the others, drawing the sword and one true stroke', () => {
  const s = createState(THRONE), stages = [s.city.stage];
  until(s, 'freed Lanka', () => s.won, () => {
    if (s.city.stage !== stages.at(-1)) stages.push(s.city.stage);
    return throneHands(s);
  });
  assert.deepEqual(stages, ['strike', 'guard', 'draw', 'stroke']);
  assert.equal(s.city.fell + s.city.thrown + s.city.missed, 0);
});

test('leaving the others to burn starts the serpent again, and the sword will not come to idle hands', () => {
  const s = createState(THRONE);
  until(s, 'struck', () => s.city.stage === 'guard', () => throneHands(s));
  until(s, 'failed them', () => s.city.restarts > 0, () => ({ left: true }), 60);
  assert.equal(s.city.guard, 0);
  until(s, 'shielded them', () => s.city.stage === 'draw', () => throneHands(s));
  for (let i = 0; i < 600; i++) step(s, {}, DT);
  assert.equal(s.city.drawn, 0);
  assert.ok(s.city.thrown > 0);
});

test('the first morning is a walk down to the old tank', () => {
  const s = createState(CROWNING);
  until(s, 'reached the water', () => s.won, () => ({ right: true }), 60);
});
