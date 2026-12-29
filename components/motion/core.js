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

// Position and scale that put the object at a point on screen with a given radius, all in
// pixels. Tall, spiky and lumpy shapes reach past their radius, so they start smaller.
export function fitCore(x, y, radius, { amp = 0, spike = 0, split = 0, squash = 1 }) {
  const { width, height } = core.stage;
  const reach = 1 + spike * 0.75 + split * 0.12 + Math.max(0, squash - 1) * 0.9 + Math.max(0, amp - 0.16) * 1.2;
  // CoreObject shrinks it on portrait screens; undo that here.
  const shrink = Math.min(1, 0.45 + (width / height) * 0.5);
  return { x: (x / width) * 2 - 1, y: 1 - (y / height) * 2, scale: (radius * 4) / height / shrink / reach };
}

const target = { ...CORE_REST };
let covered = false;
let held = null;
let ripple = 0;
let stage = null;

export const core = {
  // The screen the object is placed on. Its height leaves out the phone's address bar, so
  // it stays the same while the bar slides in and out.
  get stage() {
    return stage ?? { width: window.innerWidth, height: window.innerHeight };
  },
  set stage(size) {
    stage = size;
  },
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
