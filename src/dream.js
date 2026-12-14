// The War of Dreams: one road seen three ways, and at its heart several who look alike, one of them
// a lie. Pure rules. What is solid never changes; only what is shown does.
//
// level.dream = {
//   checks: [x],          where a fall puts you back
//   heart: x,             where the choosing begins
//   marks: [x],           where the lookalikes stand
//   questions: [{ ask, answers: [{ says, lie }] }],   one lie among the answers to each
//   spots: [{ truth, real: [box], lies: [[box]] }],   for drawing: a lie list for each view
// }

export const VIEWS = ['The red dusk', 'The green dream', 'The blue night'];

export const createDream = () => ({ view: 0, turns: 0, turned: 0, falls: 0, choice: null });

export function turn(s, way) {
  const d = s.dream;
  d.view = (d.view + VIEWS.length + Math.sign(way)) % VIEWS.length;
  d.turns += 1;
  d.turned = Math.sign(way);
}

// What each of them answered to the question now asked.
export const statements = (s) => s.level.dream.questions[s.dream.choice.asked].answers;

export function beginChoice(s) {
  s.phase = 'choose';
  s.on.heart = true;
  s.dream.choice = { at: 0, asked: null, used: [], misses: 0 };
  s.body.facing = 1;
}

// input: ask (which question); then pick (-1 or 1) or pickAt (an x) looks at one of them, and action
// looses the arrow.
export function stepChoice(s, input) {
  const choice = s.dream.choice, { marks, questions } = s.level.dream;
  const last = marks.length - 1;
  if (choice.asked === null) {
    if (questions[input.ask] && !choice.used.includes(input.ask)) Object.assign(choice, { asked: input.ask, at: 0 });
    return;
  }
  if (input.pick) choice.at = Math.min(last, Math.max(0, choice.at + Math.sign(input.pick)));
  if (input.pickAt !== undefined) choice.at = marks.reduce((best, x, i) => (Math.abs(x - input.pickAt) < Math.abs(marks[best] - input.pickAt) ? i : best), 0);
  if (!input.action) return;
  if (statements(s)[choice.at].lie) {
    s.on.lieShot = true;
    s.phase = 'boss';
    return;
  }
  // A true memory: the dream mends, the arrow is back in her hand, and she must ask something else.
  const used = [...choice.used, choice.asked];
  s.on.missed = true;
  Object.assign(choice, { misses: choice.misses + 1, used: used.length < questions.length ? used : [], asked: null, at: 0 });
}
