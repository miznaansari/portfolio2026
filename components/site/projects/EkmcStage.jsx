"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import clsx from "clsx";
import { mix } from "../../motion/gsap";
import { PALE, VIOLET, WHITE, runCanvas } from "../../motion/canvas";

const COUNT = 16;
const DOWN_AT = 0.3;
const BACK_AT = 0.68;
const RAILS = { api: 0.13, local: 0.5, terminal: 0.87 };
const bornAt = (i) => 0.03 + (i / COUNT) * 0.9;

// Every order has one wire: terminal, to this device, to the backend.
export default function EkmcStage({ ref }) {
  const canvas = useRef(null);
  const orders = useRef(Array.from({ length: COUNT }, () => ({ made: false, synced: false, pos: 0 })));
  const net = useRef({ online: true, manual: false, link: 1 });
  const [online, setOnline] = useState(true);
  const [waiting, setWaiting] = useState(0);

  const publish = () => {
    setOnline(net.current.online);
    setWaiting(orders.current.filter((o) => o.made && !o.synced).length);
  };

  const flush = () => {
    if (!net.current.online) return;
    for (const order of orders.current) if (order.made) order.synced = true;
  };

  useImperativeHandle(
    ref,
    () => ({
      update(p) {
        // Leaving the scene hands control back to the scroll.
        if (p <= 0 || p >= 1) net.current.manual = false;
        if (net.current.manual) return;
        net.current.online = p < DOWN_AT || p >= BACK_AT;
        orders.current.forEach((order, i) => {
          const born = bornAt(i);
          order.made = p >= born;
          order.synced = order.made && (born < DOWN_AT || p >= BACK_AT);
        });
        setOnline(net.current.online);
        setWaiting(orders.current.filter((o) => o.made && !o.synced).length);
      },
    }),
    []
  );

  const toggle = () => {
    net.current.manual = true;
    net.current.online = !net.current.online;
    flush();
    publish();
  };

  const newOrder = () => {
    net.current.manual = true;
    let next = orders.current.find((o) => !o.made);
    if (!next) {
      next = orders.current.find((o) => o.synced);
      if (!next) return;
      next.pos = 0;
      next.synced = false;
    }
    next.made = true;
    flush();
    publish();
  };

  useEffect(
    () =>
      runCanvas(canvas.current, (ctx, w, h, time, delta) => {
        const ease = 1 - Math.exp(-delta * 5);
        net.current.link += ((net.current.online ? 1 : 0) - net.current.link) * (1 - Math.exp(-delta * 9));
        const { link } = net.current;
        const y = { api: h * RAILS.api, local: h * RAILS.local, terminal: h * RAILS.terminal };
        const ticket = { w: Math.min(26, (w / COUNT) * 0.52), h: Math.min(54, h * 0.115) };

        orders.current.forEach((order, i) => {
          const x = ((i + 0.5) / COUNT) * w;
          const goal = !order.made ? 0 : order.synced ? 2 : 1;
          order.pos += (goal - order.pos) * ease;

          // The wire. The upper half pulls apart when the network drops.
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(${WHITE}, 0.15)`;
          ctx.beginPath();
          ctx.moveTo(x, y.terminal);
          ctx.lineTo(x, y.local);
          ctx.stroke();
          const middle = (y.api + y.local) / 2;
          const cut = (1 - link) * (y.local - y.api) * 0.24 * (0.75 + 0.25 * Math.sin(i * 2.1));
          ctx.strokeStyle = link > 0.5 ? `rgba(${VIOLET}, ${0.25 + link * 0.35})` : "rgba(255, 138, 138, 0.45)";
          ctx.beginPath();
          ctx.moveTo(x, y.local);
          ctx.lineTo(x, middle + cut);
          ctx.moveTo(x, middle - cut);
          ctx.lineTo(x, y.api);
          ctx.stroke();

          if (link > 0.9 && order.made) {
            const t = (time * 0.5 + i * 0.137) % 1;
            ctx.fillStyle = `rgba(${PALE}, ${Math.sin(t * Math.PI)})`;
            ctx.fillRect(x - 1, mix(y.local, y.api, t) - 7, 2, 14);
          }

          if (order.pos > 0.02) {
            const lower = Math.min(1, order.pos);
            const upper = Math.max(0, order.pos - 1);
            const top = mix(mix(y.terminal, y.local, lower), y.api, upper);
            ctx.globalAlpha = Math.min(1, order.pos * 4);
            ctx.fillStyle = upper > 0.5 ? "#17141c" : `rgb(${VIOLET})`;
            ctx.strokeStyle = upper > 0.5 ? `rgba(${PALE}, 0.8)` : `rgb(${PALE})`;
            ctx.beginPath();
            ctx.roundRect(x - ticket.w / 2, top, ticket.w, ticket.h, 3);
            ctx.fill();
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        });

        for (const rail of Object.values(y)) {
          ctx.fillStyle = `rgba(${WHITE}, 0.75)`;
          ctx.fillRect(0, rail - 1, w, 2);
        }
      }),
    []
  );

  const status = online
    ? "Online. Orders go straight to the backend."
    : waiting === 0
      ? "Offline. The next order will be saved on this device."
      : `Offline. ${waiting} ${waiting === 1 ? "order" : "orders"} saved on this device.`;

  return (
    <div className="absolute inset-0 flex flex-col gap-3 short:gap-1 wide:gap-5">
      <div className="relative min-h-0 flex-1">
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        {[
          ["Backend API", RAILS.api],
          ["IndexedDB, on this device", RAILS.local],
          ["Terminal", RAILS.terminal],
        ].map(([label, at]) => (
          <span
            key={label}
            className="absolute left-0 -translate-y-full pb-1.5 text-[13px] font-semibold wide:pb-2 wide:text-[16px]"
            style={{ top: `${at * 100}%` }}
          >
            <span className="bg-ink pr-2">{label}</span>
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 short:gap-y-0">
        <button
          type="button"
          role="switch"
          aria-checked={online}
          aria-label="Network"
          onClick={toggle}
          className="flex min-h-[44px] items-center gap-3 text-[14px] font-semibold wide:text-[15px]"
        >
          <span
            aria-hidden="true"
            className={clsx(
              "relative h-7 w-12 rounded-full transition-colors duration-300",
              online ? "bg-violet-deep" : "bg-[#4a4653]"
            )}
          >
            <span
              className={clsx(
                "absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform duration-300",
                online && "translate-x-5"
              )}
            />
          </span>
          Network {online ? "on" : "off"}
        </button>
        <button type="button" onClick={newOrder} className="line-link text-[14px] font-semibold wide:text-[15px]">
          New order
        </button>
        <p role="status" className={clsx("text-[13px] wide:text-[15px]", online ? "text-soft" : "text-alert")}>
          {status}
        </p>
      </div>
    </div>
  );
}
