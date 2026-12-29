"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import clsx from "clsx";
import { mix, seeded } from "../../motion/gsap";
import { PALE, VIOLET, WHITE, runCanvas } from "../../motion/canvas";

const STEPS = [
  { name: "Browse", text: "Product browsing, backed by product management", u: 0.1 },
  { name: "Cart", text: "A shopping cart that follows the customer", u: 0.37 },
  { name: "Order", text: "Authentication, then checkout into orders", u: 0.64 },
  { name: "Track", text: "Order tracking until it arrives", u: 0.89 },
];

// The cable's path: `u` runs along the screen, the result across it.
const curve = (u) => 0.4 + Math.sin(u * 7.1 + 0.4) * 0.13 + Math.sin(u * 3.1) * 0.05;

// On phones the cable runs down the left edge to leave room for the labels.
const PHONE_SHIFT = 0.27;

// Fibres are bound together at each step and fan out between them.
const spread = (u) => {
  const nearest = Math.min(...STEPS.map((s) => Math.abs(s.u - u)));
  return Math.min(1, nearest / 0.13) ** 1.6;
};

const random = seeded(12);
const FIBRES = Array.from({ length: 13 }, (_, i) => ({
  lane: (i / 12) * 2 - 1,
  wave: 5 + random() * 9,
  phase: random() * 6.28,
  speed: 0.12 + random() * 0.16,
}));

export default function ShieldKingStage({ ref, seek }) {
  const canvas = useRef(null);
  const progress = useRef(0);
  const [step, setStep] = useState(-1);

  useImperativeHandle(
    ref,
    () => ({
      update(p) {
        progress.current = p;
        const head = p * 1.06;
        setStep(STEPS.findLastIndex((s) => head >= s.u));
      },
    }),
    []
  );

  useEffect(() => {
    let head = 0;
    return runCanvas(canvas.current, (ctx, w, h, time, delta) => {
      head += (progress.current * 1.06 - head) * (1 - Math.exp(-delta * 9));
      const across = w >= 860;
      const long = across ? w : h;
      const wide = across ? h : w;
      const at = (fibre, u) => {
        const v = curve(u) + (fibre.lane * 0.06 + Math.sin(u * fibre.wave + fibre.phase + time * 0.35) * 0.034) * spread(u);
        return across ? [u * long, v * wide] : [(v - PHONE_SHIFT) * wide, u * long];
      };
      const trace = (fibre, from, to) => {
        ctx.beginPath();
        const steps = Math.max(2, Math.ceil((to - from) * 110));
        for (let i = 0; i <= steps; i++) ctx.lineTo(...at(fibre, mix(from, to, i / steps)));
        ctx.stroke();
      };

      ctx.lineCap = "round";
      for (const fibre of FIBRES) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${WHITE}, 0.09)`;
        trace(fibre, 0, 1);
        if (head <= 0.002) continue;
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `rgba(${VIOLET}, ${0.45 + 0.4 * (1 - Math.abs(fibre.lane))})`;
        trace(fibre, 0, Math.min(1, head));
        // Light running down the live part of the cable.
        const pulse = ((time * fibre.speed + fibre.phase) % 1) * Math.min(1, head);
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgba(${PALE}, 0.95)`;
        trace(fibre, Math.max(0, pulse - 0.03), pulse);
      }
      if (head > 0.002 && head < 1) {
        const [x, y] = at({ lane: 0, wave: 0, phase: 0 }, head);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 90);
        glow.addColorStop(0, `rgba(${PALE}, 0.5)`);
        glow.addColorStop(1, `rgba(${VIOLET}, 0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(x - 90, y - 90, 180, 180);
      }
    });
  }, []);

  return (
    <div className="absolute inset-0">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <ol>
        {STEPS.map((item, i) => {
          const lit = i <= step;
          return (
            <li key={item.name} className="flow-point" style={{ "--u": item.u, "--v": curve(item.u), "--v-phone": curve(item.u) - PHONE_SHIFT }}>
              <button
                type="button"
                onClick={() => seek(Math.min(1, item.u / 1.06 + 0.02))}
                className="group absolute -left-3 -top-3 text-left"
              >
                <span
                  className={clsx(
                    "block h-6 w-6 rounded-full border-2 transition-all duration-300",
                    lit ? "border-violet-pale bg-violet" : "border-[#5b5665] bg-ink group-hover:border-soft",
                    i === step && "scale-125"
                  )}
                />
                <span
                  className={clsx(
                    "absolute left-10 top-[-6px] w-[215px] transition-opacity short:top-[-4px] duration-500 wide:left-0 wide:top-[62px] wide:w-[230px]",
                    i === STEPS.length - 1 && "wide:left-auto wide:right-0 wide:text-right",
                    lit ? "opacity-100" : "opacity-45"
                  )}
                >
                  <span className="block text-[20px] font-bold tracking-[-0.03em] short:text-[17px] short:leading-[1.2] wide:text-[clamp(26px,2.5vw,40px)]">
                    {item.name}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-soft short:mt-0 short:text-[12px] short:leading-[1.3] wide:mt-1 wide:text-[15px]">
                    {item.text}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
