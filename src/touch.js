// On-screen buttons for phones and tablets. Each one stands for a key, so every level keeps the
// rules it already has for the keyboard.

// Which buttons a moment of the game uses. Choices are made on the buttons already on screen.
export function wanted({ level, s, talking, fighting }) {
  if (talking) return ['skip'];
  if (fighting || s.won) return [];
  const walk = ['left', 'right'], all = [...walk, 'up', 'down'];
  if (s.phase === 'shot') return [...all, 'b'];
  if (s.phase === 'choose') return s.dream.choice.asked === null ? [] : [...walk, 'b'];
  if (s.city) {
    if (s.city.kind === 'square') return [];
    if (s.city.kind === 'walls') return [...all, 'b'];
    if (s.city.kind === 'throne') return [...walk, 'a', 'b'];
    return [...walk, 'b'];
  }
  if (s.storm) return { night: [...walk, 'a', 'b'], cut: [...walk, 'b'], fire: [...all, 'b'] }[s.storm.part];
  return [...(level.ladders || level.wells ? all : walk), 'a', 'b'];
}

// The hints name keys. On a touch screen they name the buttons instead.
const WORDS = [
  [/Space, E or a click/g, 'B or a tap'],
  [/Space or E/g, 'B'],
  [/Arrows or mouse aim/g, 'Arrows or a tap aim'],
  [/Arrows or WASD|Arrows or A and D/g, 'Arrows'],
  [/E or Q turns/g, 'B turns'],
  [/ \(or down\)/g, ''],
  [/Tab to /g, 'tap '],
  [/1, 2 or 3 chooses/g, 'Tap to choose'],
  [/\bSpace\b/g, 'A'],
  [/\bE\b/g, 'B'],
];
export const reword = (text) => WORDS.reduce((t, [from, to]) => t.replace(from, to), text);

const KEYS = { left: 'arrowleft', right: 'arrowright', up: 'arrowup', down: 'arrowdown', a: ' ', b: 'e', skip: 'escape' };
const FACES = { left: '◀', right: '▶', up: '▲', down: '▼', a: 'A', b: 'B', skip: 'Skip ≫' };
const NAMES = { left: 'Left', right: 'Right', up: 'Up', down: 'Down', a: 'Jump', b: 'Use', skip: 'Skip the conversation' };

export function createTouch({ keyDown, keyUp, onStart }) {
  let on = false;
  const buttons = {};
  const holding = new Set();

  const release = (name) => {
    if (!holding.delete(name)) return;
    buttons[name].classList.remove('held');
    keyUp(KEYS[name]);
  };

  function start() {
    if (on) return;
    on = true;
    document.body.classList.add('touch');
    const pads = { move: ['up', 'left', 'down', 'right'], act: ['a', 'b'], top: ['skip'] };
    for (const [pad, names] of Object.entries(pads)) {
      const box = Object.assign(document.createElement('div'), { className: `pad ${pad}` });
      for (const name of names) {
        const button = Object.assign(document.createElement('button'), { type: 'button', textContent: FACES[name], className: `key ${name}`, hidden: true });
        button.setAttribute('aria-label', NAMES[name]);
        button.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          button.setPointerCapture?.(e.pointerId);
          holding.add(name);
          button.classList.add('held');
          keyDown(KEYS[name]);
        });
        for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(end, () => release(name));
        buttons[name] = button;
        box.append(button);
      }
      document.body.append(box);
    }
    // A long press must not open a menu.
    addEventListener('contextmenu', (e) => e.preventDefault());
    onStart?.();
  }

  if (matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch')) start();
  else addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') start(); }, true);
  addEventListener('blur', () => [...holding].forEach(release));

  return {
    get on() { return on; },
    words: (text) => (on ? reword(text) : text),
    update(moment) {
      if (!on) return;
      const need = wanted(moment);
      for (const [name, button] of Object.entries(buttons)) {
        button.hidden = !need.includes(name);
        if (button.hidden) release(name);
      }
    },
  };
}
