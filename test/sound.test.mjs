import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SOUNDS, CLIPS, audible, createRoadEars } from '../src/sound.js';
import { createState, step } from '../src/sim.js';
import { createBattle, act, moves, FIGHTS } from '../src/battle.js';
import { TANK } from '../src/levels/tank.js';
import { DT } from './play.mjs';

// Walks the start of the Old Tank and collects what is heard.
function listen(seconds, input, s = createState(TANK), ears = createRoadEars(TANK)) {
  const heard = ears(s);
  for (let i = 0; i < seconds / DT; i++) {
    const now = typeof input === 'function' ? input(i) : input;
    step(s, now, DT);
    heard.push(...ears(s, Boolean(now.action)));
  }
  return { s, heard, ears };
}

test('walking, jumping and swapping can be heard, standing still cannot', () => {
  assert.deepEqual(listen(1, {}).heard, []);
  assert.ok(listen(1, { right: true }).heard.filter((n) => n === 'step').length >= 4);
  const hop = listen(1.5, (i) => ({ jump: i === 0 })).heard;
  assert.deepEqual(hop, ['jump', 'land']);
  assert.deepEqual(listen(0.1, (i) => ({ switchTo: i === 0 ? 'makara' : undefined })).heard, ['swap']);
});

test('a lever is heard once, with the bridge it lets down', () => {
  const s = createState(TANK);
  const lever = TANK.levers[0];
  const walk = listen(3, (i) => ({ right: s.body.x < lever.x - 0.1 }), s);
  const pulled = listen(1, (i) => ({ action: i === 0 }), s, walk.ears).heard;
  assert.ok(pulled.includes('lever'), String(pulled));
  assert.ok(pulled.includes('bridge'), String(pulled));
  assert.ok(!pulled.includes('swing'), String(pulled));
});

test('every move in the fight has a sound', () => {
  const names = new Set(['lose', 'blocked', 'win', 'boss']);
  const b = createBattle(['fire', 'girth', 'sabre']);
  for (let i = 0; i < 80; i++) {
    const open = moves(b).filter((m) => m.open);
    for (const event of act(b, open[i % open.length].id)) if (event.move !== 'restart') names.add(event.move === 'strike' ? 'sword' : event.move);
    if (b.won) break;
  }
  // Every move and every blow of every fight.
  for (const f of Object.values(FIGHTS)) {
    for (const set of Object.values(f.moves)) for (const id of Object.keys(set)) names.add(id === 'strike' ? 'sword' : id);
    for (const id of [...f.cycle, f.stunned?.move, f.over?.move].filter(Boolean)) names.add(id);
  }
  for (const name of names) assert.ok(SOUNDS[name], `no sound for ${name}`);
});

test('every recording belongs to a sound, and is in the project', () => {
  const built = fs.readFileSync('src/clips.js', 'utf8');
  for (const [name, clip] of Object.entries(CLIPS)) {
    assert.ok(SOUNDS[name], `no sound called ${name}`);
    for (const file of clip.files) {
      assert.ok(fs.existsSync(`audio/${file}.ogg`), `${file} is missing`);
      assert.ok(built.includes(`audio/${file}.ogg`), `${file} is not built in`);
    }
  }
});

test('a loop skips the silence at both ends', () => {
  assert.deepEqual(audible([0, 0, 0.5, -0.4, 0, 0, 0, 0], 2), [1, 2]);
});

test('every layer of every sound can be played', () => {
  for (const [name, layers] of Object.entries(SOUNDS)) {
    for (const [wave, from, to, seconds, loud, delay] of layers) {
      assert.ok(['sine', 'square', 'triangle', 'sawtooth', 'noise'].includes(wave), name);
      // Web Audio cannot glide to or from zero.
      assert.ok(from > 0 && to > 0 && seconds > 0.008 && loud > 0 && loud <= 1 && delay >= 0, name);
    }
  }
});
