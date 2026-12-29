"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import clsx from "clsx";
import { Pause, Play } from "lucide-react";
import { clamp01, gsap, seeded } from "../../motion/gsap";
import { WHITE, runCanvas } from "../../motion/canvas";

// The player's features, sung like synced lyrics.
const LINES = [
  "Playback controls",
  "Playlist selection",
  "An interactive seekbar",
  "Volume control",
  "Responsive album grids",
  "All of it client-side",
];
const LENGTH = 204;
const clock = (p) => {
  const s = Math.round(p * LENGTH);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const random = seeded(9);
const BARS = Array.from({ length: 150 }, (_, i) => {
  const u = i / 149;
  const phrase = 0.45 + 0.55 * Math.abs(Math.sin(u * Math.PI * 6));
  const shape = 0.35 + 0.65 * Math.sin(u * Math.PI) ** 0.6;
  return Math.max(0.05, phrase * shape * (0.45 + random() * 0.55));
});

export default function SpotifyStage({ ref, seek }) {
  const canvas = useRef(null);
  const slider = useRef(null);
  const progress = useRef(0);
  const run = useRef(null);
  const pointer = useRef(-1);
  const [line, setLine] = useState(0);
  const [second, setSecond] = useState(0);
  const [playing, setPlaying] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      update(p) {
        progress.current = p;
        setLine(Math.min(LINES.length - 1, Math.floor(p * LINES.length)));
        setSecond(Math.round(p * LENGTH));
      },
    }),
    []
  );

  const stop = () => {
    run.current?.kill();
    run.current = null;
    setPlaying(false);
  };

  // Playing is just scrolling for you: the page is the seekbar.
  const toggle = () => {
    if (run.current) {
      stop();
      return;
    }
    const from = progress.current > 0.98 ? 0 : progress.current;
    const head = { p: from };
    run.current = gsap.to(head, {
      p: 1,
      duration: (1 - from) * 18,
      ease: "none",
      onUpdate: () => seek(head.p, false),
      onComplete: stop,
    });
    setPlaying(true);
  };

  useEffect(() => {
    const cancel = () => {
      if (!run.current) return;
      run.current.kill();
      run.current = null;
      setPlaying(false);
    };
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchmove", cancel, { passive: true });
    return () => {
      cancel();
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchmove", cancel);
    };
  }, []);

  useEffect(() => {
    let eased = 0;
    return runCanvas(canvas.current, (ctx, w, h, time, delta) => {
      eased += (progress.current - eased) * (1 - Math.exp(-delta * 12));
      const count = w > 700 ? BARS.length : 64;
      const gap = w / count;
      const base = h * 0.62;
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) / count;
        const near = Math.exp(-(((u - eased) * w) ** 2) / (2 * 70 ** 2));
        const hover = pointer.current < 0 ? 0 : Math.exp(-((u * w - pointer.current) ** 2) / (2 * 34 ** 2));
        const level = BARS[Math.floor(u * BARS.length)] * (0.74 + near * 0.5 + hover * 0.22);
        const alive = u <= eased ? 1 + Math.sin(time * 7 + i * 0.7) * 0.05 : 1;
        const size = Math.min(base, level * base * alive);
        const played = u <= eased;
        ctx.fillStyle = played
          ? `rgb(${168 + 48 * near}, ${85 + 95 * near}, ${247 + 7 * near})`
          : `rgba(${WHITE}, ${0.2 + hover * 0.4})`;
        ctx.fillRect(i * gap, base - size, Math.max(1.5, gap * 0.52), size);
        ctx.globalAlpha = 0.22;
        ctx.fillRect(i * gap, base + 3, Math.max(1.5, gap * 0.52), size * 0.5);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = "#fff";
      ctx.fillRect(eased * w - 1, 0, 2, h);
    });
  }, []);

  const seekTo = (e) => {
    const box = slider.current.getBoundingClientRect();
    seek(clamp01((e.clientX - box.left) / box.width), false);
  };
  const keys = {
    ArrowRight: 0.03,
    ArrowUp: 0.03,
    ArrowLeft: -0.03,
    ArrowDown: -0.03,
  };

  return (
    <div className="absolute inset-0 flex flex-col justify-end">
      <div className="relative min-h-0 flex-1 overflow-hidden wide:absolute wide:inset-y-[14%] wide:bottom-[42%] wide:right-0 wide:top-[13%] wide:w-[50%]">
        <ul
          className="absolute inset-x-0 top-1/2 text-[clamp(25px,3.7vw,58px)] font-bold leading-[1.3] tracking-[-0.04em] transition-transform duration-500 ease-out"
          style={{ transform: `translateY(${-(line + 0.5) * 1.3}em)` }}
        >
          {LINES.map((text, i) => (
            <li
              key={text}
              className={clsx(
                "whitespace-nowrap transition-[color,opacity] duration-500",
                i === line ? "text-fg" : "text-violet-pale",
                i !== line && (Math.abs(i - line) > 1 ? "opacity-15" : "opacity-35")
              )}
            >
              {text}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative flex shrink-0 items-center gap-4 wide:gap-7 wide:pb-8">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause" : "Play through the scene"}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-fg text-ink transition-colors hover:bg-violet-pale wide:h-16 wide:w-16"
        >
          {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
        </button>
        <div
          ref={slider}
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={LENGTH}
          aria-valuenow={second}
          aria-valuetext={`${clock(second / LENGTH)} of ${clock(1)}`}
          className="relative h-[92px] flex-1 cursor-ew-resize touch-none wide:h-[clamp(130px,24vh,230px)]"
          onPointerDown={(e) => {
            stop();
            e.currentTarget.setPointerCapture(e.pointerId);
            seekTo(e);
          }}
          onPointerMove={(e) => {
            pointer.current = e.clientX - slider.current.getBoundingClientRect().left;
            if (e.currentTarget.hasPointerCapture(e.pointerId)) seekTo(e);
          }}
          onPointerLeave={() => {
            pointer.current = -1;
          }}
          onKeyDown={(e) => {
            if (!keys[e.key]) return;
            e.preventDefault();
            stop();
            seek(clamp01(progress.current + keys[e.key]), false);
          }}
        >
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        </div>
        <span className="w-[4.6em] shrink-0 text-right font-mono text-[12px] tabular-nums text-soft wide:text-[14px]">
          {clock(second / LENGTH)}
        </span>
      </div>
    </div>
  );
}
