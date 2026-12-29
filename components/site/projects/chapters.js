import { ScrollSmoother, ScrollTrigger, gsap, prefersStill, scrollToY, scrollsNatively } from "../../motion/gsap";
import { setUpNow } from "../../motion/setup";

// Where the scene starts and ends inside a pinned chapter. Before SCENE_FROM the
// opening title plays; after SCENE_TO the finished scene holds for a moment.
// Phones start later: they show the description first, then give its room to the scene.
export const SCENE_FROM = { wide: 0.26, phone: 0.44 };
export const SCENE_TO = 0.95;

const triggers = new Map();
const listeners = new Set();
let active = null;

export const chapters = {
  add(id, trigger, from) {
    const entry = { trigger, from };
    triggers.set(id, entry);
    return () => triggers.get(id) === entry && triggers.delete(id);
  },
  setActive(id) {
    if (active === id) return;
    active = id;
    listeners.forEach((notify) => notify());
  },
  getActive: () => active,
  subscribe(notify) {
    listeners.add(notify);
    return () => listeners.delete(notify);
  },
};

// Scroll to a point in a chapter's scene (0 to 1).
export function seekScene(id, p, animate = true) {
  if (!triggers.has(id)) return;
  const { trigger, from } = triggers.get(id);
  const at = from + (SCENE_TO - from) * p;
  scrollToY(trigger.start + (trigger.end - trigger.start) * at, animate);
}

// Runs `go` once the chapter exists and its scroll position is known. Used when the
// visitor asks for a project from another page.
export function whenChapterReady(id, go) {
  const ready = () => triggers.has(id) || ((prefersStill() || scrollsNatively()) && document.getElementById(id));
  if (ready()) {
    go();
    return;
  }
  const check = () => {
    if (!ready()) return;
    stop();
    go();
  };
  const stop = () => {
    clearTimeout(timer);
    ScrollTrigger.removeEventListener("refresh", check);
  };
  const timer = setTimeout(stop, 10000);
  ScrollTrigger.addEventListener("refresh", check);
}

// Jumping across chapters would race through every scene in between, so fade instead.
export function goToChapter(id) {
  setUpNow(document.getElementById(id));
  const trigger = triggers.get(id)?.trigger;
  if (!trigger) {
    document.getElementById(id)?.scrollIntoView();
    return;
  }
  const page = document.getElementById("smooth-content");
  gsap
    .timeline()
    .to(page, { autoAlpha: 0, duration: 0.22 })
    .add(() => {
      const smoother = ScrollSmoother.get();
      if (smoother) smoother.scrollTop(trigger.start + 1);
      else window.scrollTo(0, trigger.start + 1);
    })
    .to(page, { autoAlpha: 1, duration: 0.4 }, "+=0.08");
}
