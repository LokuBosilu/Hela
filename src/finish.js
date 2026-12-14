// The speed guard. A slow computer gives up the shadows first, then some sharpness.
// (Glow is painted with soft sprites on the fires and lamps, which costs next to nothing.)
const SLOW = 1 / 36; // seconds a frame
const PATIENCE = 120; // frames averaged before giving something up

export function createFinish(renderer, scene, camera, sun) {
  let level = 2, frames = 0, spent = 0;
  return {
    render() { renderer.render(scene, camera); },
    // Call once a shown frame with the real time it took.
    watch(seconds) {
      if (level === 0 || seconds > 0.25 || document.hidden) return; // a stall says nothing about speed
      spent += seconds;
      if (++frames < PATIENCE) return;
      if (spent / frames > SLOW) {
        level -= 1;
        if (level === 1) sun.castShadow = false;
        else {
          renderer.setPixelRatio(1);
          renderer.setSize(innerWidth, innerHeight, false);
        }
      }
      frames = spent = 0;
    },
    get level() { return level; },
  };
}
