"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { projects } from "@/lib/portfolio-data";
import { runCanvas } from "../../motion/canvas";
import { chapters } from "../projects/chapters";

const shortName = (project) => (project.id === "ekmc" ? "EKMC" : project.title);

// A small flat copy of the hero object: dark glass, violet rim, a highlight that
// follows the cursor.
function drawOrb(canvas, state) {
  const point = (e) => {
    state.x = e.clientX / window.innerWidth - 1;
    state.y = e.clientY / window.innerHeight - 1;
  };
  window.addEventListener("pointermove", point, { passive: true });

  const stop = runCanvas(canvas, (ctx, width, height, time, delta) => {
    state.lively += ((state.hover ? 1 : 0) - state.lively) * Math.min(1, delta * 6);
    state.clock += delta * (1 + state.lively * 2.2);
    const t = state.clock + 2;
    const c = width / 2;
    const r = width * 0.39;
    const wobble = 0.055 + state.lively * 0.05;

    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const d = r * (1 + wobble * Math.sin(a * 3 + t * 1.1) + wobble * 0.8 * Math.sin(a * 2 - t * 0.8));
      const x = c + Math.cos(a) * d;
      const y = c + Math.sin(a) * d;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();

    const body = ctx.createRadialGradient(c, c - r * 0.1, r * 0.35, c, c, r * 1.12);
    body.addColorStop(0, "#09080c");
    body.addColorStop(0.5, "#1a0d2c");
    body.addColorStop(0.82, "#8b25f0");
    body.addColorStop(1, "#d8b4fe");
    ctx.fillStyle = body;
    ctx.fill();

    ctx.save();
    ctx.clip();
    const hx = c + r * (0.1 + state.x * 0.45);
    const hy = c - r * (0.42 - state.y * 0.25);
    const shine = ctx.createRadialGradient(hx, hy, 0, hx, hy, r * 0.62);
    shine.addColorStop(0, "rgba(255,255,255,0.95)");
    shine.addColorStop(0.35, "rgba(216,180,254,0.45)");
    shine.addColorStop(1, "rgba(168,85,247,0)");
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  });

  return () => {
    window.removeEventListener("pointermove", point);
    stop();
  };
}

export default function AskButton({ ref, open, onOpen }) {
  const active = useSyncExternalStore(chapters.subscribe, chapters.getActive, () => null);
  const project = projects.find((p) => p.id === active);
  const label = project ? `Ask about ${shortName(project)}` : "Ask AI";
  const orb = useRef(null);
  const text = useRef(null);
  const state = useRef({ hover: false, lively: 0, clock: 0, x: -0.5, y: -0.5 });

  useEffect(() => drawOrb(orb.current, state.current), []);

  // The pill grows and shrinks with its label instead of jumping.
  useLayoutEffect(() => {
    const fit = () => {
      text.current.style.width = `${Math.ceil(text.current.firstElementChild.offsetWidth)}px`;
    };
    fit();
    document.fonts?.ready.then(() => text.current && fit());
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [label]);

  const lively = (value) => () => {
    state.current.hover = value;
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      onPointerEnter={lively(true)}
      onPointerLeave={lively(false)}
      onFocus={lively(true)}
      onBlur={lively(false)}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-keyshortcuts="Control+K Meta+K"
      title="Ctrl K"
      className="fixed bottom-6 right-5 z-40 flex h-12 items-center gap-2 rounded-full border border-[#4a4653] bg-ink pl-2 pr-5 text-[15px] font-semibold transition-[border-color,transform] duration-200 hover:border-violet active:scale-[0.97] wide:right-6 wide:h-[52px]"
    >
      <canvas ref={orb} aria-hidden="true" className="h-9 w-9 shrink-0" />
      <span
        ref={text}
        className="block overflow-hidden whitespace-nowrap transition-[width] duration-[400ms] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none"
      >
        <span className="inline-block">
          <span className="wide:hidden">Ask AI</span>
          <span className="hidden wide:inline">{label}</span>
        </span>
      </span>
    </button>
  );
}
