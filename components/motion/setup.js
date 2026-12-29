import { prefersStill, scrollsNatively } from "./gsap";

// Setting up every scene at once keeps a phone busy for a second or more, and meanwhile
// nothing moved by script can follow the finger. On touch screens CSS alone decides where
// everything sits, so only the first screen is set up right away. The rest follow one at a
// time while the page is at rest, nearest first. A scene about to come into view never waits.
const waiting = new Map();
let timer = 0;
let moving = 0;

const onMove = () => {
  moving = performance.now();
};
const EVENTS = ["scroll", "touchstart", "touchmove"];

const distance = (el) => {
  const box = el.getBoundingClientRect();
  return Math.max(box.top - window.innerHeight, -box.bottom, 0);
};

function next() {
  timer = 0;
  if (!waiting.size) {
    EVENTS.forEach((name) => window.removeEventListener(name, onMove));
    return;
  }
  const [nearest] = [...waiting.keys()].map((el) => [el, distance(el)]).sort((a, b) => a[1] - b[1]);
  if (nearest[1] < window.innerHeight || performance.now() - moving > 180) setUpNow(nearest[0]);
  timer = setTimeout(next, 60);
}

async function start() {
  EVENTS.forEach((name) => window.addEventListener(name, onMove, { passive: true }));
  // Scenes measure text, so they wait for the fonts, but not forever on a slow connection.
  await Promise.race([document.fonts?.ready, new Promise((done) => setTimeout(done, 1500))]);
  next();
}

// Runs `build` now or when its turn comes. Returns a function that undoes it.
export function setUp(el, build) {
  let undo;
  const onFirstScreen = () => el.getBoundingClientRect().top + window.scrollY < window.innerHeight;
  if (!scrollsNatively() || prefersStill() || onFirstScreen()) {
    undo = build();
  } else {
    waiting.set(el, () => {
      undo = build();
    });
    if (!timer) {
      timer = -1;
      start();
    }
  }
  return () => {
    waiting.delete(el);
    undo?.();
  };
}

// For jumps: the scene has to be there before the page moves to it.
export function setUpNow(el) {
  const build = waiting.get(el);
  waiting.delete(el);
  build?.();
}
