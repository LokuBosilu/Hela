// Sound effects and the fight music. Each effect is made in code from a few layers, a tone or a burst
// of noise gliding and dying away; some are replaced or joined by a recording (CLIPS).

// [wave, start Hz, end Hz, seconds, loudness, delay]. 'noise' is filtered hiss: the Hz set the filter.
const thud = (at, loud = 0.5) => [['sine', 130, 45, 0.18, loud, at], ['noise', 500, 120, 0.12, loud * 0.6, at]];
const ring = (at, hz = 1400) => [['triangle', hz, hz * 0.98, 0.35, 0.16, at], ['triangle', hz * 1.52, hz * 1.5, 0.22, 0.09, at]];
const swish = (at = 0) => [['noise', 700, 3200, 0.16, 0.25, at]];
const notes = (list, gap, wave = 'triangle', loud = 0.22, at = 0) => list.map((hz, i) => [wave, hz, hz, gap * 2, loud, at + i * gap]);

export const SOUNDS = {
  // on the road
  step: [['noise', 420, 200, 0.06, 0.38, 0]],
  hoof: [['noise', 900, 300, 0.05, 0.3, 0], ['sine', 110, 70, 0.07, 0.25, 0], ['noise', 700, 250, 0.05, 0.2, 0.09]],
  jump: [['square', 220, 420, 0.13, 0.08, 0]],
  land: thud(0, 0.25),
  fall: [['sine', 500, 90, 0.45, 0.22, 0], ['noise', 1800, 300, 0.3, 0.2, 0.3]],
  swap: notes([520, 780], 0.06),
  lever: [...thud(0, 0.3), ['square', 180, 140, 0.08, 0.1, 0.02], ...ring(0.1, 700)],
  bow: [['triangle', 300, 90, 0.16, 0.3, 0], ...swish(0.02)],
  snap: [['noise', 3000, 900, 0.07, 0.45, 0], ['square', 200, 60, 0.1, 0.15, 0]],
  bridge: [['sawtooth', 90, 60, 0.5, 0.1, 0], ...thud(0.45, 0.6)],
  gate: [['sawtooth', 70, 50, 1.1, 0.12, 0], ['noise', 300, 150, 1.1, 0.3, 0], ...thud(1.05, 0.4)],
  scrape: [['noise', 260, 190, 0.3, 0.65, 0]],
  charge: [['noise', 300, 1600, 0.35, 0.25, 0], ['sawtooth', 90, 180, 0.3, 0.1, 0]],
  crash: [['noise', 2400, 150, 0.5, 0.55, 0], ...thud(0, 0.6), ...thud(0.12, 0.35)],
  swing: swish(),
  // story
  page: [['triangle', 660, 660, 0.05, 0.1, 0]],
  heal: [['sine', 520, 660, 0.3, 0.18, 0], ['sine', 780, 990, 0.45, 0.16, 0.12]],
  dread: [['sawtooth', 90, 55, 1.4, 0.12, 0], ['sine', 140, 70, 1.6, 0.2, 0]],
  order: [['triangle', 220, 220, 0.09, 0.22, 0], ['triangle', 165, 165, 0.16, 0.22, 0.1]],
  splash: [['sine', 420, 90, 0.35, 0.22, 0], ['triangle', 900, 200, 0.25, 0.08, 0.03]],
  turning: [['sine', 300, 620, 0.22, 0.12, 0], ['sine', 450, 930, 0.22, 0.07, 0.03]],
  shatter: [['noise', 6000, 900, 0.5, 0.4, 0], ['triangle', 1400, 200, 0.7, 0.2, 0.02]],
  shadowshot: [['noise', 3200, 700, 0.14, 0.35, 0.25], ['sine', 180, 60, 0.6, 0.25, 0.45]],
  fell: [['noise', 2600, 500, 0.12, 0.4, 0.3], ['sawtooth', 220, 50, 0.5, 0.16, 0.45]],
  whisper: [['noise', 1800, 2600, 0.7, 0.14, 0]],
  nightmare: [['sawtooth', 90, 55, 0.8, 0.22, 0], ['noise', 900, 200, 0.6, 0.25, 0.1]],
  smoke: [['noise', 700, 2000, 0.5, 0.2, 0]],
  bell: [['triangle', 300, 90, 0.1, 0.2, 0], ['sine', 1175, 1165, 1.1, 0.22, 0.3], ['sine', 1760, 1750, 0.6, 0.1, 0.3]],
  clue: notes([659, 880, 1175], 0.11),
  join: notes([392, 523, 659, 784], 0.1),
  boss: [...thud(0, 0.7), ...thud(0.35, 0.7), ...thud(0.7, 0.8), ['sawtooth', 110, 104, 1.6, 0.12, 0.7], ['sawtooth', 165, 156, 1.6, 0.08, 0.7]],
  win: notes([523, 659, 784, 1047, 784, 1047], 0.14, 'triangle', 0.25),
  // the fight
  sword: [...swish(), ...ring(0.4), ...thud(0.42, 0.25)],
  hammer: [...swish(), ...thud(0.45, 0.8), ...ring(0.45, 520)],
  arrow: [['triangle', 300, 90, 0.16, 0.3, 0], ...swish(0.05), ...thud(0.5, 0.25)],
  fire: [['triangle', 300, 90, 0.16, 0.3, 0], ['noise', 500, 2600, 0.55, 0.35, 0.05], ['sawtooth', 700, 1100, 0.18, 0.1, 0.5], ['sawtooth', 1100, 500, 0.4, 0.1, 0.68]],
  shield: [...ring(0.05, 500), ...thud(0.05, 0.6)],
  girth: [['noise', 3000, 900, 0.07, 0.45, 0.4], ['sawtooth', 260, 70, 0.45, 0.14, 0.45]],
  pull: [...swish(), ...thud(0.5, 0.8), ['sawtooth', 300, 90, 0.4, 0.1, 0.1]],
  sabre: [['noise', 900, 4000, 0.22, 0.3, 0.35], ...thud(0.55, 0.6), ['square', 180, 110, 0.2, 0.1, 0.56]],
  trample: [...thud(0.15, 0.55), ...thud(0.3, 0.6), ...thud(0.45, 0.65), ...thud(0.6, 0.8), ['square', 160, 90, 0.25, 0.1, 0.62]],
  blocked: [['noise', 900, 4000, 0.22, 0.3, 0.2], ...ring(0.45, 900), ...thud(0.45, 0.6)],
  rally: [['sawtooth', 196, 196, 0.35, 0.12, 0], ['sawtooth', 294, 294, 0.6, 0.12, 0.3]],
  reared: [['sawtooth', 800, 1200, 0.2, 0.11, 0], ['sawtooth', 1200, 450, 0.5, 0.11, 0.2], ...thud(0.75, 0.4)],
  lose: notes([392, 330, 262, 196], 0.22, 'sawtooth', 0.12),
  // the pass
  parry: [...swish(), ...ring(0.4, 1000)],
  duck: [...swish(), ...thud(0.4, 0.3)],
  sweep: [['noise', 400, 2600, 0.45, 0.35, 0.2], ...thud(0.6, 0.5)],
  overhead: [['noise', 300, 1400, 0.5, 0.25, 0.1], ...thud(0.6, 0.8), ...thud(0.72, 0.5)],
  lean: [['noise', 600, 300, 0.45, 0.2, 0.2]],
  claw: [['sawtooth', 160, 90, 0.5, 0.1, 0.2], ['noise', 1500, 500, 0.2, 0.3, 0.5]],
  surge: [...thud(0, 0.5), ...thud(0.2, 0.6), ...thud(0.4, 0.7), ['sawtooth', 120, 70, 0.7, 0.12, 0.4]],
  drumroll: [0, 0.09, 0.18, 0.27, 0.36, 0.45, 0.54, 0.63].flatMap((at) => thud(at, 0.35)),
  stunned: notes([220, 165], 0.2, 'sawtooth', 0.1, 0.2),
  drumshot: [['triangle', 300, 90, 0.16, 0.3, 0], ...swish(0.05), ['square', 160, 60, 0.3, 0.12, 0.5]],
  brand: [['noise', 500, 2600, 0.55, 0.4, 0.05], ...thud(0.4, 0.3)],
  show: notes([330, 440, 554], 0.16),
  split: [...swish(), ...thud(0.45, 1), ['noise', 2400, 150, 0.6, 0.55, 0.45], ['sawtooth', 200, 50, 0.6, 0.12, 0.45]],
  sunset: notes([784, 587, 440, 392], 0.2),
  // the palace steps, and Lankapura
  spear: [...swish(), ...thud(0.45, 0.6)],
  lunge: [['noise', 900, 4000, 0.22, 0.3, 0.3], ...thud(0.55, 0.6)],
  cleave: [...swish(), ...thud(0.45, 1), ...thud(0.6, 0.6)],
  volley: [['triangle', 300, 90, 0.16, 0.25, 0.3], ['triangle', 320, 95, 0.16, 0.25, 0.38], ...thud(0.7, 0.5)],
  horn: [['sawtooth', 147, 147, 0.5, 0.12, 0], ['sawtooth', 196, 196, 0.7, 0.12, 0.35]],
  staff: [...swish(), ...thud(0.45, 0.4)],
  salve: [['sine', 520, 660, 0.3, 0.16, 0], ['sine', 780, 990, 0.45, 0.14, 0.12]],
  // the storm
  wave: [['noise', 200, 1600, 0.6, 0.45, 0], ['noise', 1600, 150, 1.1, 0.4, 0.45]],
  thunder: [['noise', 900, 60, 1.6, 0.4, 0], ['sawtooth', 70, 35, 1.4, 0.16, 0.05]],
  chop: [['noise', 2200, 400, 0.08, 0.4, 0], ['square', 140, 70, 0.14, 0.18, 0]],
  kindle: [['noise', 500, 2600, 0.55, 0.35, 0], ['sawtooth', 700, 1100, 0.2, 0.07, 0.05]],
};

// The recordings that stand in for a generated sound. `files` take turns, `at` is the delay in seconds,
// and `keep` plays the generated layers as well.
export const CLIPS = {
  step: { files: ['footstep00', 'footstep01', 'footstep02', 'footstep03'], loud: 0.8 },
  land: { files: ['dropLeather'] },
  swap: { files: ['cloth1', 'cloth2'] },
  duck: { files: ['cloth3'], at: 0.1 },
  page: { files: ['bookFlip2'], loud: 0.5 },
  lever: { files: ['metalLatch'] },
  gate: { files: ['doorOpen_2'], keep: true },
  swing: { files: ['knifeSlice'] },
  sword: { files: ['knifeSlice2', 'knifeSlice'], at: 0.35, keep: true },
  parry: { files: ['metalPot2'], at: 0.4 },
  shield: { files: ['metalPot1'], keep: true },
  blocked: { files: ['metalPot3'], at: 0.45, keep: true },
  hammer: { files: ['chop'], at: 0.45, keep: true },
  sabre: { files: ['drawKnife1'], at: 0.1, keep: true },
  split: { files: ['chop'], at: 0.45, keep: true },
};

// Where the sound in a recording starts and ends, so a loop does not stumble over the silence that
// an MP3 carries at both ends.
export function audible(samples, rate, floor = 0.002) {
  let from = 0, to = samples.length - 1;
  while (from < to && Math.abs(samples[from]) < floor) from++;
  while (to > from && Math.abs(samples[to]) < floor) to--;
  return [from / rate, (to + 1) / rate];
}

const MUSIC = 0.4; // under the effects

// Puts one sound into a Web Audio context, live or offline.
export function emit(ctx, out, name, noise) {
  for (const [wave, from, to, seconds, loud, delay] of SOUNDS[name]) {
    const t = ctx.currentTime + delay;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(loud, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    gain.connect(out);
    let source, sweep;
    if (wave === 'noise') {
      source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 0.8;
      source.connect(filter).connect(gain);
      sweep = filter.frequency;
    } else {
      source = ctx.createOscillator();
      source.type = wave;
      source.connect(gain);
      sweep = source.frequency;
    }
    sweep.setValueAtTime(from, t);
    sweep.exponentialRampToValueAtTime(to, t + seconds);
    source.start(t);
    source.stop(t + seconds + 0.02);
  }
}

export function makeNoise(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

const KEY = 'ravana-sound';
export function createSound(recordings = {}) {
  let ctx = null, out = null, noise = null, on = true, tune = null;
  const last = {}, turn = {}, buffers = {};
  // One that cannot be read is left out, and the generated sound is heard instead.
  function load() {
    for (const [name, bytes] of Object.entries(recordings)) {
      ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
        .then((buffer) => { buffers[name] = buffer; })
        .catch(() => console.warn(`could not read the recording ${name}`));
    }
  }
  function record(buffer, loud, delay = 0) {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = loud;
    source.connect(gain).connect(out);
    source.start(ctx.currentTime + delay);
    return { source, gain };
  }
  try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* storage can be blocked */ }
  return {
    get on() { return on; },
    // Browsers allow sound only after a key press or click, so call this from one.
    unlock() {
      const Audio = globalThis.AudioContext;
      if (!Audio) return;
      if (!ctx) {
        ctx = new Audio();
        out = ctx.createGain();
        out.gain.value = 0.6;
        out.connect(ctx.destination);
        noise = makeNoise(ctx);
        load();
      }
      if (ctx.state === 'suspended') ctx.resume();
    },
    toggle() {
      on = !on;
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage can be blocked */ }
    },
    play(name) {
      if (!on || ctx?.state !== 'running' || ctx.currentTime - (last[name] ?? -1) < 0.05) return;
      last[name] = ctx.currentTime;
      const clip = CLIPS[name];
      turn[name] = (turn[name] ?? -1) + 1;
      const buffer = clip && buffers[clip.files[turn[name] % clip.files.length]];
      if (buffer) record(buffer, clip.loud ?? 1, clip.at ?? 0);
      if (!buffer || clip.keep) emit(ctx, out, name, noise);
    },
    // Call every frame with whether the fight music belongs now.
    music(wanted) {
      if (ctx?.state !== 'running') return;
      const should = wanted && on && Boolean(buffers.battle);
      if (should && !tune) {
        tune = record(buffers.battle, 0);
        const [from, to] = audible(buffers.battle.getChannelData(0), buffers.battle.sampleRate);
        Object.assign(tune.source, { loop: true, loopStart: from, loopEnd: to });
        tune.gain.gain.linearRampToValueAtTime(MUSIC, ctx.currentTime + 1);
      } else if (!should && tune) {
        const { source, gain } = tune;
        tune = null;
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
        source.stop(ctx.currentTime + 0.85);
      }
    },
    get playing() { return Boolean(tune); },
    // A hidden page stops drawing but would go on playing.
    sleep(hidden) {
      if (hidden) ctx?.suspend();
      else ctx?.resume();
    },
  };
}

// Listens to the road: call it after each step and it names what was just heard.
export function createRoadEars(level) {
  let was = null, walked = 0, pushed = 0;
  return (s, acted = false) => {
    const c = s.body;
    const now = {
      x: c.x, y: c.y, grounded: c.grounded, who: s.order[0], charging: Boolean(s.charge), shot: s.shot, phase: s.phase, won: s.won,
      brewed: s.wells?.brewed ?? 0, tended: s.wells?.tended ?? 0, fallen: (s.wells?.fallen ?? 0) + (s.wells?.lost ?? 0), vision: s.wells?.vision ?? null,
      called: s.granary?.called ?? 0, ordered: s.granary?.ordered ?? 0, drawn: s.granary?.drawn ?? 0, doused: s.granary?.doused ?? 0,
      saved: s.granary?.saved.length ?? 0, seenOut: (s.granary?.caught ?? 0) + (s.granary?.lost ?? 0), alight: s.granary ? s.granary.fires.filter((f) => s.granary.t >= f.at && s.granary.t >= f.out).length : 0,
      hauled: s.storm?.hauled ?? 0, waves: s.storm?.waves ?? 0, slips: s.storm?.slips ?? 0, strokes: s.storm ? Math.floor(s.storm.chop * 3) : 0, cuts: s.storm?.cuts ?? 0,
      arrows: s.storm?.loosed ?? 0, kindled: s.storm?.lit ?? 0, hurt: (s.storm?.shot ?? 0) + (s.storm?.bumps ?? 0) + (s.storm?.lost ?? 0), ringing: s.storm?.call?.station ?? null,
      turns: s.dream?.turns ?? 0, dropped: s.dream?.falls ?? 0, wrong: s.dream?.choice?.misses ?? 0, lie: Boolean(s.on.lieShot),
      rang: s.stealth?.rang ?? 0, caught: s.stealth?.caught ?? 0, loosed: s.arrowShot?.loosed ?? 0, struck: s.arrowShot?.hits ?? 0, taken: s.arrowShot?.blocked ?? 0, climbed: c.climbing ? Math.floor(c.y * 2.5) : null,
      // Lankapura
      wound: Math.floor((s.city?.wound?.reduce((a, b) => a + b, 0) ?? 0) * 6), shots: s.city?.loosed ?? 0, felled: s.city?.down ?? 0, swung: s.city?.struck ?? 0, stones: s.city?.fallen ?? 0,
      yielded: s.city?.dropped ?? 0, shielded: s.city?.shielded ?? 0, leapt: s.city?.leapt ?? 0, stage: s.city?.stage ?? null,
      sore: (s.city?.caught ?? 0) + (s.city?.wounds ?? 0) + (s.city?.knocks ?? 0) + (s.city?.proud ?? 0) + (s.city?.fell ?? 0) + (s.city?.thrown ?? 0) + (s.city?.missed ?? 0),
      on: Object.keys(s.on).filter((k) => s.on[k]), blocks: Object.values(s.blockX).reduce((a, b) => a + b, 0),
    };
    const before = was;
    was = now;
    if (!before) return [];
    const heard = [];
    const fell = now.y - before.y > 2 && before.y < -2;
    if (fell) heard.push('fall');
    else if (now.who !== before.who) heard.push('swap');
    else {
      if (before.grounded && !now.grounded && c.vy > 0) heard.push('jump');
      if (!before.grounded && now.grounded) heard.push('land');
      if (now.grounded && before.grounded && !now.charging) walked += Math.abs(now.x - before.x);
      if (walked > 0.7) { walked = 0; heard.push(now.who === 'kambili' ? 'hoof' : 'step'); }
    }
    if (now.charging && !before.charging) heard.push('charge');
    if (now.rang > before.rang) heard.push('bell');
    if (now.turns > before.turns) heard.push('turning');
    if (now.ringing !== null && before.ringing === null) heard.push('order');
    if (now.hauled > before.hauled) heard.push('lever');
    if (now.waves > before.waves) heard.push('wave', 'thunder');
    if (now.slips > before.slips || now.hurt > before.hurt) heard.push('lose');
    if (now.strokes > before.strokes || now.cuts > before.cuts) heard.push('chop');
    if (now.arrows > before.arrows) heard.push('bow');
    if (now.kindled > before.kindled) heard.push('kindle');
    if (now.dropped > before.dropped || now.wrong > before.wrong) heard.push('lose');
    if (now.lie && !before.lie) heard.push('shatter');
    if (now.called > before.called) heard.push('page');
    if (now.ordered > before.ordered) heard.push('order');
    if (now.drawn > before.drawn) heard.push('step');
    if (now.doused > before.doused) heard.push('splash');
    if (now.saved > before.saved) heard.push('heal');
    if (now.wound > before.wound) heard.push('step');
    if (now.shots > before.shots) heard.push('bow');
    if (now.felled > before.felled || now.swung > before.swung) heard.push('chop');
    if (now.stones > before.stones) heard.push('land');
    if (now.yielded > before.yielded || (now.stage === 'stroke' && before.stage !== 'stroke')) heard.push('heal');
    if (now.shielded > before.shielded) heard.push('kindle');
    if (now.leapt > before.leapt) heard.push('jump');
    if (now.stage === 'guard' && before.stage === 'strike') heard.push('shatter');
    if (now.sore > before.sore) heard.push('lose');
    if (now.seenOut > before.seenOut) heard.push('lose');
    if (now.alight > before.alight) heard.push('fire');
    if (now.brewed > before.brewed) heard.push('step');
    if (now.tended > before.tended) heard.push('heal');
    if (now.fallen > before.fallen) heard.push('lose');
    if (now.vision && now.vision !== before.vision) heard.push('dread');
    if (now.caught > before.caught) heard.push('lose');
    if (now.loosed > before.loosed) heard.push('bow');
    if (now.struck > before.struck) heard.push('snap');
    if (now.taken > before.taken) heard.push('blocked');
    if (now.climbed !== null && before.climbed !== null && now.climbed !== before.climbed) heard.push('step');

    pushed += Math.abs(now.blocks - before.blocks);
    if (pushed > 0.5) { pushed = 0; heard.push('scrape'); }

    if (now.shot !== before.shot) heard.push('bow', ...(now.shot.clear ? ['snap'] : []));
    for (const flag of now.on.filter((k) => !before.on.includes(k))) {
      const meet = (level.meetings ?? []).find((m) => m.id === flag);
      if (meet?.joins) heard.push('join');
      else if (meet?.clue) heard.push('clue');
      if (level.levers.some((l) => l.sets === flag)) heard.push('lever');
      if (level.bridges.some((b) => b.id === flag)) heard.push('bridge');
      if (level.doors.some((d) => d.id === flag)) heard.push('gate');
      if ((level.walls ?? []).some((w) => w.sets === flag)) heard.push('crash');
    }
    if (acted && now.who === 'ravana' && !heard.includes('lever')) heard.push('swing');
    if (now.phase === 'boss' && before.phase !== 'boss') heard.push('boss');
    if (now.won && !before.won) heard.push('win');
    return heard;
  };
}
