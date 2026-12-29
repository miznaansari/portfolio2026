"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/portfolio-data";
import { ScrollSmoother, gsap, prefersStill } from "../../motion/gsap";
import { CORE_REST, core } from "../../motion/core";
import Answer, { plainText, projectsIn } from "./Answer";

const REST = { amp: 0.26, freq: 1.2, twist: 0.5 };

// `look` is the shape the object takes while the question is hovered.
const QUESTIONS = [
  { text: "What has Mizna built?", look: { amp: 0.22, freq: 2.1, twist: 1.1 } },
  { text: "What stack does Mizna work with?", look: { amp: 0.06, cube: 0.7, band: 0.09, twist: 0.2 } },
  { text: "What does Mizna do at A2D Eats?", look: { amp: 0.1, twist: 2.2, squash: 1.3 } },
  { text: "Where did Mizna study?", look: { amp: 0.05, band: 0.12, squash: 0.9, twist: 0 } },
  { text: "How do I hire Mizna?", look: { amp: 0.14, split: 0.75, twist: 0 } },
];

const aboutProject = (project) => [
  { text: `What is ${project.title}?`, look: project.core },
  { text: `What is ${project.title} built with?`, look: project.core },
];

function questionsFor(project, asked) {
  const pool = [...(project ? aboutProject(project) : []), ...QUESTIONS];
  return pool.filter((q) => !asked.has(q.text));
}

// Works out where the object has to go to fill the empty part of the panel.
// Spiky and split shapes reach further out, so they get a smaller scale.
function fit(stage, { spike = 0, split = 0 }) {
  const box = stage.getBoundingClientRect();
  const width = window.innerWidth;
  const height = window.innerHeight;
  const radius = Math.min(box.width * 0.29, box.height * 0.36);
  const shrink = Math.min(1, 0.45 + (width / height) * 0.5);
  return {
    x: ((box.left + box.width / 2) / width) * 2 - 1,
    y: 1 - ((box.top + box.height / 2) / height) * 2,
    scale: (radius * 4) / height / shrink / (1 + spike * 0.75 + split * 0.12),
    opacity: box.height < 60 ? 0 : 1,
  };
}

// Question and answer pairs, so each one can be laid out as a unit.
function exchangesOf(messages) {
  const out = [];
  for (const message of messages) {
    if (message.role === "user") out.push({ id: message.id, question: message.content, answer: null });
    else if (out.length) out[out.length - 1].answer = message;
  }
  return out;
}

function CopyButton({ text }) {
  const [state, setState] = useState("Copy");
  useEffect(() => {
    if (state === "Copy") return undefined;
    const timer = setTimeout(() => setState("Copy"), 1800);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard.writeText(plainText(text)).then(
          () => setState("Copied"),
          () => setState("Could not copy")
        )
      }
      className="min-h-[44px] text-[15px] text-muted transition-colors hover:text-fg"
    >
      <span aria-live="polite">{state}</span>
    </button>
  );
}

export default function AskDialog({ chat, topic, origin, closing, onClose, onClosed, onVisit }) {
  const { messages, loading, freshId, ask, retry, reset } = chat;
  const root = useRef(null);
  const backdrop = useRef(null);
  const panel = useRef(null);
  const stage = useRef(null);
  const talk = useRef(null);
  const input = useRef(null);
  const [draft, setDraft] = useState("");
  const [hovered, setHovered] = useState(null);

  const exchanges = exchangesOf(messages);
  const latest = exchanges[exchanges.length - 1];
  const mentioned = latest?.answer ? projectsIn(latest.answer.content) : [];
  // The project this moment is about: what was just answered, or the chapter it was opened from.
  const subject = latest ? (mentioned.length === 1 ? mentioned[0] : null) : topic;
  const shape = hovered?.look ?? subject?.core ?? REST;
  const captioned = loading ? null : hovered ? hovered.project : subject;
  const asked = new Set(messages.map((m) => m.content));
  const questions = questionsFor(subject ?? topic, asked);

  const look = (project) => setHovered(project && { look: project.core, project });
  const send = (text) => {
    setHovered(null);
    setDraft("");
    ask(text);
  };

  /* ---------- Opening and closing ---------- */
  useLayoutEffect(() => {
    document.documentElement.dataset.asking = "";
    const context = gsap.context(() => {
      if (prefersStill()) return;
      gsap
        .timeline()
        .fromTo(
          backdrop.current,
          { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` },
          { clipPath: `circle(${origin.reach}px at ${origin.x}px ${origin.y}px)`, duration: 0.75, ease: "power3.inOut" }
        )
        .fromTo(".ask-rise", { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power4.out", stagger: 0.05 }, 0.32)
        // The bar sits where the page's own header was, so it waits for the backdrop to get there.
        .fromTo(".ask-bar", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, 0.66);
    }, root);
    return () => {
      delete document.documentElement.dataset.asking;
      context.revert();
    };
  }, [origin]);

  useEffect(() => {
    if (!closing) return undefined;
    if (prefersStill()) {
      onClosed();
      return undefined;
    }
    const tl = gsap
      .timeline({ onComplete: onClosed })
      .to(panel.current, { opacity: 0, duration: 0.18, ease: "none" })
      .to(backdrop.current, { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)`, duration: 0.5, ease: "power3.inOut" }, 0.04);
    return () => tl.kill();
  }, [closing, onClosed, origin]);

  // While open, the page behind can't scroll, be clicked or be tabbed into.
  useEffect(() => {
    if (closing) return undefined;
    const own = root.current.parentElement;
    const others = [...document.body.children].filter((el) => el !== own && !el.inert);
    others.forEach((el) => {
      el.inert = true;
    });
    const smoother = ScrollSmoother.get();
    smoother?.paused(true);
    document.body.style.overflow = "hidden";
    // Focusing the field on a phone would open the keyboard over the suggestions.
    const target = window.matchMedia("(pointer: fine)").matches ? input.current : panel.current;
    target.focus({ preventScroll: true });
    return () => {
      others.forEach((el) => {
        el.inert = false;
      });
      document.body.style.overflow = "";
      smoother?.paused(false);
    };
  }, [closing]);

  // Keep the field above the phone keyboard.
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return undefined;
    const follow = () => {
      if (view.scale > 1.01) return;
      panel.current.style.height = `${view.height}px`;
      panel.current.style.top = `${view.offsetTop}px`;
    };
    follow();
    view.addEventListener("resize", follow);
    view.addEventListener("scroll", follow);
    return () => {
      view.removeEventListener("resize", follow);
      view.removeEventListener("scroll", follow);
    };
  }, []);

  /* ---------- The object ---------- */
  useEffect(() => {
    if (closing) return undefined;
    let current = shape;
    const place = () => core.hold({ ...CORE_REST, ...current, ...fit(stage.current, current) });
    place();
    const resize = new ResizeObserver(place);
    resize.observe(stage.current);

    // Thinking: it runs through the six project shapes as if looking them up.
    let timer = 0;
    if (loading && !prefersStill()) {
      let i = 0;
      const next = () => {
        current = projects[i++ % projects.length].core;
        core.kick(0.08);
        place();
      };
      next();
      timer = setInterval(next, 420);
    }
    return () => {
      clearInterval(timer);
      resize.disconnect();
    };
  }, [closing, loading, shape]);

  useEffect(() => {
    if (closing) core.release();
    return () => core.release();
  }, [closing]);

  /* ---------- The conversation ---------- */
  const count = exchanges.length;
  const seen = useRef(null);
  useLayoutEffect(() => {
    const box = talk.current;
    const first = seen.current === null;
    seen.current = count;
    if (!count) {
      box.scrollTop = 0;
      return;
    }
    // Bring the new question to the top, so the answer is read from its first line.
    const top = box.querySelector("[data-exchange]:last-of-type").offsetTop - 28;
    box.scrollTo({ top, behavior: first || prefersStill() ? "auto" : "smooth" });
  }, [count]);

  const status = loading ? "Thinking" : latest?.answer?.id === freshId && latest?.answer ? plainText(latest.answer.content) : "";

  return (
    <div ref={root}>
      <div ref={backdrop} className="fixed inset-0 z-50 bg-pit" />

      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="ask-title" tabIndex={-1} className="ask-panel">
        <div className="ask-bar gutter flex items-center justify-between">
          <h2 id="ask-title" className="text-[16px] font-bold tracking-[-0.03em]">
            Ask about Mizna
          </h2>
          <div className="flex items-center gap-7">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  reset();
                  setHovered(null);
                  if (window.matchMedia("(pointer: fine)").matches) input.current.focus();
                }}
                className="min-h-[44px] text-[15px] text-soft transition-colors hover:text-fg"
              >
                New chat
              </button>
            )}
            <button type="button" onClick={onClose} title="Esc" className="-mr-2 min-h-[44px] px-2 text-[15px] font-semibold">
              Close
            </button>
          </div>
        </div>

        <div ref={stage} aria-hidden="true" className="ask-stage" />

        <div className="ask-caption gutter self-end pb-12">
          {captioned && (
            <p key={captioned.id} className="unclip">
              <span className="block text-[clamp(28px,3vw,46px)] font-extrabold leading-none tracking-[-0.045em]">{captioned.title}</span>
              <span className="mt-3 block text-[16px] text-violet-pale">{captioned.subtitle}</span>
            </p>
          )}
        </div>

        <div ref={talk} className={clsx("ask-talk gutter", !count && "flex flex-col wide:justify-end")}>
          {count === 0 && (
            <div>
              <p className="ask-rise text-[clamp(34px,5.2vw,80px)] font-extrabold leading-[0.98] tracking-[-0.05em]">
                {topic ? `Ask me about ${topic.id === "ekmc" ? "EKMC" : topic.title}` : "What do you want to know?"}
              </p>
              <ul className="mt-6 wide:mt-10">
                {questions.slice(0, 5).map((q) => (
                  <li key={q.text} className="ask-rise border-t border-[#3a3642]">
                    <button
                      type="button"
                      onClick={() => send(q.text)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered({ look: q.look })}
                      onPointerLeave={() => setHovered(null)}
                      onFocus={() => setHovered({ look: q.look })}
                      onBlur={() => setHovered(null)}
                      className="group flex min-h-[52px] w-full items-center justify-between gap-4 text-left text-[17px] text-soft transition-colors hover:text-fg wide:min-h-[60px] wide:text-[21px]"
                    >
                      <span className="transition-transform duration-300 ease-out group-hover:translate-x-2 motion-reduce:transform-none">
                        {q.text}
                      </span>
                      <ArrowRight
                        size={20}
                        aria-hidden="true"
                        className="shrink-0 text-violet transition-transform duration-300 ease-out group-hover:-translate-x-2 motion-reduce:transform-none"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {exchanges.map(({ id, question, answer }, i) => {
            const last = i === count - 1;
            const about = answer ? projectsIn(answer.content) : [];
            return (
              <section key={id} data-exchange className={clsx("pb-14", last && "min-h-[calc(100%-28px)]")}>
                <h3 className="max-w-[44rem] break-words text-[clamp(25px,2.9vw,44px)] font-bold leading-[1.1]">{question}</h3>

                {!answer && last && loading && (
                  <p aria-hidden="true" className="mt-6 text-[17px] text-violet-pale motion-safe:animate-pulse">
                    Thinking
                  </p>
                )}

                {answer && (
                  <div className="mt-5 wide:mt-7">
                    <Answer
                      content={answer.content}
                      fresh={answer.id === freshId}
                      onLook={look}
                      onVisit={onVisit}
                      onLeave={onClose}
                    />
                    <div className="mt-5 flex flex-wrap items-center gap-x-7">
                      {answer.failed ? (
                        last && (
                          <button type="button" onClick={retry} className="line-link text-[16px] font-semibold">
                            Ask again
                          </button>
                        )
                      ) : (
                        <>
                          {about.length === 1 && (
                            <>
                              <button type="button" onClick={() => onVisit(about[0])} className="line-link text-[16px] font-semibold">
                                Show me {about[0].title}
                              </button>
                              <a
                                href={about[0].liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="line-link inline-flex items-center gap-1 text-[16px] font-semibold"
                              >
                                Live site <ArrowUpRight size={17} aria-hidden="true" />
                                <span className="sr-only">(opens in a new tab)</span>
                              </a>
                            </>
                          )}
                          <CopyButton text={answer.content} />
                        </>
                      )}
                    </div>

                    {last && !answer.failed && questions.length > 0 && (
                      <ul aria-label="More questions" className="mt-8 max-w-[40rem]">
                        {questions.slice(0, 3).map((q) => (
                          <li key={q.text} className="border-t border-line">
                            <button
                              type="button"
                              onClick={() => send(q.text)}
                              className="min-h-[48px] w-full text-left text-[16px] text-soft transition-colors hover:text-violet-pale"
                            >
                              {q.text}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.trim() && !loading) send(draft);
          }}
          className="ask-form gutter flex items-end gap-4 pb-6 pt-2 wide:pb-12"
        >
          <label htmlFor="ask-input" className="sr-only">
            Your question
          </label>
          <input
            ref={input}
            id="ask-input"
            type="text"
            value={draft}
            maxLength={500}
            autoComplete="off"
            enterKeyHint="send"
            placeholder="Type a question"
            onChange={(e) => {
              setDraft(e.target.value);
              if (!prefersStill()) core.kick(0.07);
            }}
            className="field min-w-0 flex-1"
          />
          <button
            type="submit"
            aria-label="Ask"
            aria-disabled={!draft.trim() || loading}
            className={clsx(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors",
              draft.trim() && !loading ? "bg-violet-deep text-white hover:bg-[#9d3df5]" : "bg-[#24212b] text-muted"
            )}
          >
            <ArrowUp size={21} aria-hidden="true" />
          </button>
        </form>

        <p role="status" className="sr-only">
          {status}
        </p>
      </div>
    </div>
  );
}
