// The Battle of the Storm: each part can be finished, a missed rope or wave costs a slip, a ship cut
// loose in the wrong wind is lost, and one fire goes out where two spread.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step } from '../src/sim.js';
import { windAt, lamp, sighted, sailAt, SLIPS, FLIGHT, DOUSE, CHOP, WIND, WAVE_EVERY } from '../src/storm.js';
import { STORM } from '../src/levels/storm.js';
import { nextScene } from '../src/levels/tank.js';
import { DT, run } from './play.mjs';

const { deck, fleet } = STORM.storm;
const until = (s, what, ready, input = () => ({}), seconds = 200) => {
  for (let t = 0; t < seconds; t += DT) {
    if (ready()) return;
    step(s, input(), DT);
  }
  assert.fail(`never ${what}`);
};

// A sailor who goes to the rope called, grips through waves and jumps barrels.
function sailor(s) {
  return () => {
    const { storm } = s;
    const by = deck.stations.findIndex((st) => Math.abs(st.x - storm.x) <= 0.6);
    const goal = storm.call ? deck.stations[storm.call.station].x : storm.x;
    const bracing = storm.wave < 1.2;
    // With a wave coming, any rope will do.
    const to = bracing ? deck.stations.reduce((best, st) => (Math.abs(st.x - storm.x) < Math.abs(best - storm.x) ? st.x : best), 1e9) : goal;
    const haul = by >= 0 && (bracing || Math.abs(storm.x - goal) <= 0.6);
    // Not so late that he is still in the air when the wave comes.
    const jump = storm.wave > 0.9 && storm.barrels.some((b) => Math.abs(b.x - storm.x) < 1.1);
    return haul ? { haul: true } : { left: to < storm.x - 0.2, right: to > storm.x + 0.2, jump };
  };
}

// Cuts each line when the wind will carry her the right way and the watch is not looking.
function boatman(s) {
  return () => {
    const { storm } = s;
    const { ships } = storm;
    if (ships.some((ship) => ship.moving)) return {};
    // The leftmost group goes right; cut its one holding line.
    const i = ships.findIndex((ship) => ship.anchored && ship.group === ships[0].group);
    if (i < 0) return {};
    const x = ships[i].x;
    if (Math.abs(storm.x - x) > 0.3) return { left: x < storm.x, right: x > storm.x };
    const clear = [0, CHOP / 2, CHOP, CHOP + 0.1].every((ahead) => windAt(storm.t + ahead) === 1 && lamp({ t: storm.t + ahead }, i) !== 1);
    return { haul: clear || storm.chop > 0 };
  };
}

const night = (s) => until(s, 'reached dawn', () => s.storm.part !== 'night', sailor(s));
const lines = (s) => until(s, 'tangled them', () => s.storm.part === 'fire', boatman(s));
// Lays the sight on a sail and looses.
const shoot = (s, i) => {
  const sail = sailAt(STORM, s.storm, i);
  until(s, 'nocked', () => !s.storm.nock && !s.storm.arrow);
  const now = sighted({ t: s.storm.t + DT, aim: { x: 0, y: 0 } });
  Object.assign(s.storm.aim, { x: sail.x - now.x, y: sail.y - now.y });
  s.storm.goal = null;
  step(s, { action: true }, DT);
  run(s, {}, FLIGHT + 0.05);
};

test('all three parts can be played through to the end', () => {
  const s = createState(STORM);
  const seen = new Set();
  const scenes = () => { for (let sc = nextScene(STORM, s, seen); sc; sc = nextScene(STORM, s, seen)) seen.add(sc.id); };
  scenes();
  until(s, 'got half way', () => s.storm.hauled >= 4, sailor(s));
  scenes();
  night(s);
  scenes();
  assert.equal(s.storm.restarts, 0);
  lines(s);
  scenes();
  assert.equal(s.storm.lost, 0);
  shoot(s, 0);
  assert.ok(!s.won, 'one fire was enough');
  shoot(s, 1);
  assert.ok(s.won, 'two fires side by side did not spread');
  scenes();
  assert.deepEqual([...seen].sort(), ['dawn', 'end', 'half', 'intro', 'tangled']);
});

test('standing idle, the calls and the waves cost slips, and three restart the night', () => {
  const s = createState(STORM);
  until(s, 'slipped', () => s.storm.slips === 1, undefined, WAVE_EVERY + 1);
  until(s, 'restarted', () => s.storm.restarts === 1, undefined, 40);
  assert.equal(s.storm.slips, 0);
  assert.equal(s.storm.hauled, 0);
  assert.equal(SLIPS, 3);
});

test('a ship cut loose in the wrong wind is lost, and the lines are whole again', () => {
  const s = createState(STORM);
  night(s);
  // The leftmost ship, with the wind blowing away from the rest.
  s.storm.x = fleet.x[0];
  until(s, 'got a west wind', () => windAt(s.storm.t) === -1 && s.storm.t % WIND < 0.2 && [0, CHOP / 2, CHOP].every((a) => lamp({ t: s.storm.t + a }, 0) !== 1), undefined, 60);
  until(s, 'lost her', () => s.storm.lost === 1, () => ({ haul: true }), 4);
  assert.ok(s.storm.ships.every((ship) => ship.anchored));
  assert.ok(s.on.strayed);
});

test('a lone fire is beaten out', () => {
  const s = createState(STORM);
  night(s);
  lines(s);
  shoot(s, 0);
  assert.ok(s.storm.sails[0] > 0);
  run(s, {}, DOUSE + 0.1);
  assert.equal(s.storm.sails[0], 0);
  assert.equal(s.storm.doused, 1);
  shoot(s, 1);
  assert.ok(!s.won);
});
