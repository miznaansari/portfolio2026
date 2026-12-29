"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import clsx from "clsx";
import { SplitText, gsap, prefersStill } from "../../motion/gsap";

const TALK = [
  { me: true, text: "What is this one?" },
  { text: "Real-time messaging, built on the MERN stack." },
  { me: true, text: "So MongoDB, Express, React and Node?" },
  { text: "All four. Join a room and you are connected instantly." },
  { me: true, text: "And accounts?" },
  { text: "User authentication, live message feeds, and it works on any screen." },
];
const REPLIES = [
  { ask: "When was it built?", answer: "January 2025." },
  { ask: "Can I try it?", answer: "Yes, it is live at chatwithfriend.vercel.app." },
];

export default function ChatStage({ ref }) {
  const root = useRef(null);
  const timer = useRef(null);
  const [extra, setExtra] = useState([]);
  const [asked, setAsked] = useState([]);
  const [typing, setTyping] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      timeline() {
        const messages = gsap.utils.toArray(".talk", root.current);
        const log = root.current.querySelector(".log");
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        // When the talk is taller than the screen allows, it starts at the top and moves
        // up as new messages arrive. When everything fits, this is always 0.
        const shift = (message) => () => {
          const spare = log.offsetHeight - log.parentElement.clientHeight;
          return Math.max(0, Math.min(spare, log.offsetHeight - message.offsetTop - message.offsetHeight));
        };
        tl.set(log, { y: shift(messages[0]) }, 0);
        messages.forEach((message, i) => {
          if (i) tl.to(log, { y: shift(message), duration: 0.05 }, i * 0.155 - 0.02);
          const split = SplitText.create(message, { type: "words,chars", aria: "auto" });
          tl.from(message, { y: 24, duration: 0.05 }, i * 0.155);
          tl.from(split.chars, { opacity: 0, duration: 0.004, stagger: { amount: 0.115 } }, i * 0.155);
        });
        tl.from(".replies", { opacity: 0, y: 14, duration: 0.05 }, 0.88);
        return tl;
      },
    }),
    []
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  const send = (index) => {
    const reply = REPLIES[index];
    setAsked((list) => [...list, index]);
    setExtra((list) => [...list, { me: true, text: reply.ask }]);
    setTyping(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        setTyping(false);
        setExtra((list) => [...list, { text: reply.answer }]);
      },
      prefersStill() ? 0 : 900
    );
  };

  const look = (me) =>
    clsx(
      "max-w-[88%] text-[17px] font-semibold leading-[1.28] tracking-[-0.02em] wide:max-w-[80%] wide:text-[clamp(20px,2.05vw,33px)]",
      me ? "self-end text-right text-violet-pale" : "self-start text-fg"
    );

  return (
    <div ref={root} className="absolute inset-0 flex flex-col justify-end gap-4 short:gap-2 wide:gap-7">
      <div
        className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden"
        style={{ maskImage: "linear-gradient(transparent, #000 7%)" }}
      >
        <div className="log relative flex shrink-0 flex-col gap-2.5 pt-3 wide:gap-4 wide:pt-0">
          {TALK.map((message) => (
            <p key={message.text} className={clsx("talk shrink-0", look(message.me))}>
              {message.text}
            </p>
          ))}
          <div aria-live="polite" className="flex shrink-0 flex-col gap-2.5 empty:hidden wide:gap-4">
            {extra.map((message, i) => (
              <p key={i} className={look(message.me)}>
                {message.text}
              </p>
            ))}
            {typing && (
              <p className="flex gap-1.5 self-start py-2" aria-label="Typing">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-2 animate-pulse rounded-full bg-soft"
                    style={{ animationDelay: `${i * 0.18}s` }}
                  />
                ))}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="replies flex min-h-[44px] flex-wrap items-center gap-x-7 gap-y-1 border-t border-line pt-3">
        {asked.length === REPLIES.length ? (
          <p className="text-[14px] text-muted">That is the whole story. The live app has the rest.</p>
        ) : (
          REPLIES.map((reply, i) =>
            asked.includes(i) ? null : (
              <button
                key={reply.ask}
                type="button"
                disabled={typing}
                onClick={() => send(i)}
                className="line-link min-h-[36px] text-[14px] font-semibold text-violet-pale disabled:opacity-40 wide:text-[16px]"
              >
                {reply.ask}
              </button>
            )
          )
        )}
      </div>
    </div>
  );
}
