"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { mix, seeded, smooth } from "../../motion/gsap";
import { PALE, VIOLET, WHITE, runCanvas } from "../../motion/canvas";

const COUNT = 90;
const BURST = 12;
const LANES = [-0.24, 0, 0.24];
const STOPS = [
  { name: "Queued", u: 0.1, v: 0.02 },
  { name: "Redis", u: 0.42, v: 0.16 },
  { name: "BullMQ workers", u: 0.6, v: 0.02 },
  { name: "Delivered", u: 0.86, v: 0.02 },
];

const random = seeded(41);
const makeMail = (i) => ({
  i,
  su: 0.02 + random() * 0.17,
  sv: 0.16 + random() * 0.74,
  lane: LANES[i % 3],
  wobble: random() * 6.28,
});
const MAILS = Array.from({ length: COUNT }, (_, i) => makeMail(i));

// One mail's place on the pipeline. `t` is 0 in the pile and 1 once delivered.
function locate(mail, t, slot, time) {
  const drift = Math.sin(time * 0.9 + mail.wobble);
  if (t <= 0) return [mail.su + drift * 0.004, mail.sv + Math.cos(time * 0.7 + mail.wobble) * 0.012];
  if (t < 0.2) {
    const k = smooth(0, 0.2, t);
    return [mix(mail.su, 0.25, k), mix(mail.sv, 0.5, k)];
  }
  if (t < 0.42) return [mix(0.25, 0.42, (t - 0.2) / 0.22), 0.5];
  if (t < 0.52) return [mix(0.42, 0.52, (t - 0.42) / 0.1), 0.5 + mail.lane * smooth(0.42, 0.52, t)];
  if (t < 0.72) return [mix(0.52, 0.69, (t - 0.52) / 0.2), 0.5 + mail.lane];
  const k = smooth(0.72, 1, t);
  return [mix(0.69, slot[0], k), mix(0.5 + mail.lane, slot[1], k)];
}

function envelope(ctx, x, y, size, angle, stroke, fill) {
  const w = size;
  const h = size * 0.66;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.rect(-w / 2, -h / 2, w, h);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(0, h * 0.12);
  ctx.lineTo(w / 2, -h / 2);
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.restore();
}

export default function AlienMailStage({ ref }) {
  const canvas = useRef(null);
  const progress = useRef(0);
  const extra = useRef([]);
  const count = useRef(null);
  const [added, setAdded] = useState(0);

  useImperativeHandle(
    ref,
    () => ({
      update(p) {
        progress.current = p;
      },
    }),
    []
  );

  const queueMore = () => {
    const from = extra.current.length;
    extra.current.push(
      ...Array.from({ length: BURST }, (_, i) => ({ ...makeMail(COUNT + from + i), t: -i * 0.07 }))
    );
    setAdded(from + BURST);
  };

  useEffect(() => {
    let eased = 0;
    let shown = "";
    return runCanvas(canvas.current, (ctx, w, h, time, delta) => {
      eased += (progress.current - eased) * (1 - Math.exp(-delta * 9));
      const across = w >= 860;
      const long = across ? w : h;
      const wide = across ? h : w;
      const toScreen = ([u, v]) => (across ? [u * long, v * wide] : [v * wide, u * long]);
      const size = across ? Math.max(15, w * 0.0135) : 13;

      // Delivered mail stacks up in a tidy block at the end of the line.
      const total = COUNT + extra.current.length;
      const columns = across ? Math.max(9, Math.ceil(total / 15)) : long < 280 ? 20 : 15;
      const rows = Math.ceil(total / columns);
      const slotFor = (i) => {
        const c = i % columns;
        const r = Math.floor(i / columns);
        return across
          ? [0.77 + (c / Math.max(1, columns - 1)) * 0.2, 0.16 + (r / Math.max(1, rows - 1)) * 0.68]
          : [0.78 + (r / Math.max(1, rows - 1)) * 0.19, 0.05 + (c / Math.max(1, columns - 1)) * 0.9];
      };

      ctx.lineWidth = 1;
      const rail = (points, alpha) => {
        ctx.beginPath();
        points.forEach((p) => ctx.lineTo(...toScreen(p)));
        ctx.strokeStyle = `rgba(${WHITE}, ${alpha})`;
        ctx.stroke();
      };
      rail([[0.25, 0.5], [0.42, 0.5]], 0.16);
      for (const lane of LANES) rail([[0.42, 0.5], [0.52, 0.5 + lane], [0.69, 0.5 + lane]], 0.16);

      // Redis: everything goes through this ring.
      const [rx, ry] = toScreen([0.42, 0.5]);
      const beat = 1 + Math.sin(time * 6) * 0.03 * (eased > 0.05 && eased < 0.98 ? 1 : 0);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = `rgba(${VIOLET}, 0.95)`;
      ctx.beginPath();
      ctx.ellipse(rx, ry, (across ? 15 : 42) * beat, (across ? 52 : 13) * beat, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Workers light up while a mail is in their lane.
      const busy = [0, 0, 0];
      let delivered = 0;
      ctx.lineWidth = 1.1;
      const drawMail = (mail, t) => {
        if (t >= 1) delivered += 1;
        if (t > 0.52 && t < 0.72) busy[mail.i % 3] = 1;
        const [x, y] = toScreen(locate(mail, t, slotFor(mail.i), time));
        const done = smooth(0.72, 0.95, t);
        const started = smooth(0, 0.15, t);
        const angle = (1 - started) * (mail.wobble - 3.14) * 0.35;
        const stroke = done > 0.5 ? `rgba(${PALE}, 0.95)` : `rgba(${WHITE}, ${mix(0.4, 0.9, started)})`;
        envelope(ctx, x, y, size, angle, stroke, done > 0 ? `rgba(${VIOLET}, ${done * 0.55})` : "#0a0a0a");
      };
      for (const mail of MAILS) drawMail(mail, eased * 2.02 - (mail.i / COUNT) * 1.0);
      for (const mail of extra.current) {
        mail.t = Math.min(1, mail.t + delta * 0.42);
        drawMail(mail, mail.t);
      }

      LANES.forEach((lane, i) => {
        const [x, y] = toScreen([0.69, 0.5 + lane]);
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = busy[i] ? `rgb(${PALE})` : "#4a4653";
        ctx.fill();
      });

      const text = `${delivered} of ${total} delivered`;
      if (text !== shown && count.current) count.current.textContent = text;
      shown = text;
    });
  }, []);

  return (
    <div className="absolute inset-0">
      {/* Phones keep a row under the pipeline for the controls. */}
      <div className="absolute inset-x-0 bottom-[60px] top-0 wide:bottom-0">
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      </div>
      {STOPS.map((stop) => (
        <span
          key={stop.name}
          className="flow-point hidden -translate-x-1/2 whitespace-nowrap text-[15px] font-semibold wide:block"
          style={{ "--u": stop.u, "--v": stop.v }}
        >
          {stop.name}
        </span>
      ))}
      <div className="absolute bottom-0 left-0 flex items-center gap-5 wide:bottom-1 wide:left-[26%] wide:gap-6">
        <button type="button" onClick={queueMore} className="btn-violet !min-h-[44px] !px-5 !text-[14px]">
          Queue {BURST} more
        </button>
        <span className="font-mono text-[12px] text-soft wide:text-[13px]">
          <span ref={count}>0 of {COUNT} delivered</span>
        </span>
        <span className="sr-only" role="status">
          {added > 0 ? `${added} extra mails queued` : ""}
        </span>
      </div>
    </div>
  );
}
