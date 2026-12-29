import { gsap, prefersStill } from "./gsap";

// Runs `draw(ctx, width, height, time, delta)` every frame while the canvas is on screen.
export function runCanvas(canvas, draw) {
  const ctx = canvas.getContext("2d");
  const still = prefersStill();
  let width = 0;
  let height = 0;
  let visible = false;

  const measure = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const tick = (time, delta) => {
    if (!visible || !width) return;
    ctx.clearRect(0, 0, width, height);
    draw(ctx, width, height, still ? 0 : time, Math.min(delta, 50) / 1000);
  };

  const resize = new ResizeObserver(measure);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  measure();
  resize.observe(canvas);
  watch.observe(canvas);
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    resize.disconnect();
    watch.disconnect();
  };
}

export const VIOLET = "168, 85, 247";
export const PALE = "216, 180, 254";
export const WHITE = "245, 245, 245";
