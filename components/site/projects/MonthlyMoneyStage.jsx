"use client";

import { useImperativeHandle, useRef, useState } from "react";
import clsx from "clsx";
import { gsap, seeded } from "../../motion/gsap";

// Sample entries in the shape MonthlyMoney shows on its own landing page.
const GROUPS = [
  { name: "Family & people", total: 10600, entries: [["Home", 8000], ["Brother", 2600]] },
  {
    name: "Quick-commerce",
    total: 2846,
    entries: [["Groceries", 986], ["Cat litter", 527], ["Milk", 502], ["Cat food", 432], ["Ghee", 399]],
  },
  { name: "Local kirana", total: 1150, entries: [["Atta", 420], ["Dal", 310], ["Soap", 240], ["Eggs", 180]] },
  { name: "Streaming", total: 199, entries: [["Monthly plan", 199]] },
];
const MAX = GROUPS[0].total;
const number = (n) => Math.round(n).toLocaleString("en-IN");
// The rupee sign comes from a fallback font that draws it larger than the digits.
const Rupee = () => <span className="mr-[0.08em] text-[0.8em]">₹</span>;

export default function MonthlyMoneyStage({ ref }) {
  const root = useRef(null);
  const [picked, setPicked] = useState(null);

  useImperativeHandle(
    ref,
    () => ({
      timeline({ wide }) {
        const el = root.current;
        const q = gsap.utils.selector(el);
        const random = seeded(77);
        const tl = gsap.timeline({ defaults: { ease: "none" } });

        const entries = q(".entry");
        const spots = entries.map(() => ({ x: random(), y: random(), r: random() * 70 - 35, s: wide ? 1.3 + random() * 1.3 : 0.95 + random() * 0.6 }));
        tl.from(
          entries,
          {
            x: (i, item) => spots[i].x * (el.clientWidth - item.offsetWidth * 1.4) - item.offsetLeft,
            y: (i, item) => spots[i].y * (el.clientHeight - 30) - item.offsetTop,
            rotation: (i) => spots[i].r,
            scale: (i) => spots[i].s,
            duration: 0.42,
            ease: "power2.inOut",
            stagger: 0.035,
          },
          0.06
        );
        tl.from(q(".group-head"), { opacity: 0, y: 14, duration: 0.14, stagger: 0.1 }, 0.3);
        tl.from(q(".bar"), { scaleX: 0, duration: 0.3, stagger: 0.1, ease: "power2.out" }, 0.4);
        q(".total").forEach((node, i) => {
          const count = { value: 0 };
          tl.to(
            count,
            {
              value: GROUPS[i].total,
              duration: 0.3,
              ease: "power1.out",
              onUpdate: () => {
                node.textContent = number(count.value);
              },
            },
            0.4 + i * 0.1
          );
        });
        return tl;
      },
    }),
    []
  );

  return (
    <div ref={root} className="absolute inset-0 flex flex-col justify-center gap-[clamp(14px,3.6vh,38px)] short:gap-1.5">
      {GROUPS.map((group, i) => (
        <div
          key={group.name}
          className={clsx("transition-opacity duration-300", picked !== null && picked !== i && "opacity-20")}
          onMouseEnter={() => setPicked(i)}
          onMouseLeave={() => setPicked(null)}
        >
          <button
            type="button"
            aria-pressed={picked === i}
            onFocus={() => setPicked(i)}
            onBlur={() => setPicked(null)}
            className="group-head flex w-full items-baseline justify-between gap-4 text-left"
          >
            <span className="text-[17px] font-semibold short:text-[15px] short:leading-tight wide:text-[24px]">{group.name}</span>
            <span className="font-mono text-[17px] tabular-nums short:text-[15px] short:leading-tight wide:text-[24px]">
              <Rupee />
              <span className="total">{number(group.total)}</span>
            </span>
          </button>
          <div className="mt-2 h-[3px] short:mt-1 wide:mt-3">
            <div
              className="bar h-full origin-left bg-violet"
              style={{ width: `${Math.max(3, (group.total / MAX) * 100)}%` }}
            />
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-0.5 short:mt-1 short:gap-x-4 short:gap-y-0 wide:mt-3 wide:gap-x-7">
            {group.entries.map(([name, amount]) => (
              <li key={name} className="entry font-mono text-[12px] text-soft short:text-[11px] short:leading-[1.45] wide:text-[15px]">
                {name}{" "}
                <span className="text-violet-pale">
                  <Rupee />
                  {number(amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="text-[12px] text-muted short:text-[11px] wide:text-[13px]">Sample entries, sorted by merchant as you scroll.</p>
    </div>
  );
}
