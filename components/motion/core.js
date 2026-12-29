// Shared state for the WebGL object. Sections set where it should go; CoreObject
// eases towards it every frame, so two sections never fight over it.
export const CORE_REST = {
  x: 0,
  y: 0,
  scale: 1,
  opacity: 1,
  amp: 0.3,
  freq: 1.25,
  twist: 0.55,
  squash: 1,
  spike: 0,
  band: 0,
  bandAxis: 0,
  cube: 0,
  split: 0,
  hue: 0,
};

const target = { ...CORE_REST };
let covered = false;
let held = null;
let ripple = 0;

export const core = {
  // What the object is easing towards right now.
  get target() {
    return held ?? target;
  },
  set(next) {
    Object.assign(target, next);
  },
  reset(next) {
    Object.assign(target, CORE_REST, next);
  },
  // True while full-screen art hides the canvas, so it can skip drawing.
  cover(value) {
    covered = value;
  },
  get covered() {
    return covered && !held;
  },
  // The assistant borrows the object. Sections keep setting their own target
  // underneath, so letting go sends it back to where the page wants it.
  hold(next) {
    held = { ...CORE_REST, ...next };
  },
  release() {
    held = null;
  },
  // A short shiver, added on top of the current shape.
  kick(amount) {
    ripple = Math.min(0.26, ripple + amount);
  },
  settle(ms) {
    ripple *= Math.exp(-ms / 190);
    return ripple;
  },
};
