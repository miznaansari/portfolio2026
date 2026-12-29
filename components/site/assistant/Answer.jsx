"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { projects } from "@/lib/portfolio-data";
import { gsap, prefersStill } from "../../motion/gsap";
import { core } from "../../motion/core";

// Longest first, so "EKMC Restaurant Terminal" is not cut short at "EKMC".
const NAMES = [...projects.map((p) => [p.title, p]), ["EKMC", projects.find((p) => p.id === "ekmc")]].sort(
  (a, b) => b[0].length - a[0].length
);
const BY_NAME = new Map(NAMES);
const NAME = new RegExp(`(${NAMES.map(([name]) => name).join("|")})`, "g");
const TOKEN = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g;
const SAFE_URL = /^(https?:\/\/|mailto:|\/(?!\/))/;

export const projectsIn = (text) => [...new Set((text.match(NAME) ?? []).map((name) => BY_NAME.get(name)))];

export const plainText = (text) =>
  text
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .replace(/\*+/g, "")
    .replace(/^\s*-\s+/gm, "");

// Every word gets its own span so the answer can light up word by word.
const words = (text) =>
  text.split(/(\s+)/).map((part, i) =>
    part.trim() ? (
      <span key={i} className="word">
        {part}
      </span>
    ) : (
      part
    )
  );

function Inline({ text, ...actions }) {
  const { onLook, onVisit, onLeave } = actions;
  // Hovering a project's name turns the object into that project.
  const lookAt = (project) => ({
    onPointerEnter: (e) => e.pointerType === "mouse" && onLook(project),
    onPointerLeave: () => onLook(null),
    onFocus: () => onLook(project),
    onBlur: () => onLook(null),
  });
  const named = (part, key) =>
    part.split(NAME).map((piece, i) => {
      const project = BY_NAME.get(piece);
      if (!project) return <span key={`${key}-${i}`}>{words(piece)}</span>;
      return (
        <button
          key={`${key}-${i}`}
          type="button"
          onClick={() => onVisit(project)}
          {...lookAt(project)}
          title={`Show me ${project.title}`}
          className="inline text-left font-semibold text-violet-pale underline decoration-violet/60 decoration-1 underline-offset-4 hover:decoration-violet-pale hover:decoration-2"
        >
          {words(piece)}
        </button>
      );
    });

  return text.split(TOKEN).map((token, i) => {
    const link = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const [, label, url] = link;
      const look = "font-semibold text-fg underline decoration-violet decoration-1 underline-offset-4 hover:text-violet-pale";
      if (!SAFE_URL.test(url)) return <span key={i}>{words(label)}</span>;
      if (url.startsWith("/")) {
        return (
          <Link key={i} href={url} onClick={onLeave} className={look}>
            {words(label)}
          </Link>
        );
      }
      const web = url.startsWith("http");
      const project = BY_NAME.get(label.trim());
      return (
        <a key={i} {...(project && lookAt(project))} href={url} target={web ? "_blank" : undefined} rel={web ? "noreferrer" : undefined} className={look}>
          {words(label)}
          {web && <span className="sr-only"> (opens in a new tab)</span>}
        </a>
      );
    }
    if (token.startsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-fg">
          <Inline text={token.slice(2, -2)} {...actions} />
        </strong>
      );
    }
    if (/^\*[^*]+\*$/.test(token)) return <span key={i}>{named(token.slice(1, -1), i)}</span>;
    return <span key={i}>{named(token, i)}</span>;
  });
}

// Turns the reply's markdown into paragraphs and lists.
function blocksOf(content) {
  const blocks = [];
  for (const raw of content.split("\n")) {
    const line = raw.trim();
    if (!line || /^[-*•]$/.test(line)) {
      blocks.push({ gap: true });
      continue;
    }
    const item = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
    const last = blocks[blocks.length - 1];
    if (item) {
      if (last?.items) last.items.push([item[1]]);
      else blocks.push({ items: [[item[1]]] });
    } else if (last?.items) {
      last.items[last.items.length - 1].push(line);
    } else {
      blocks.push({ text: line.replace(/^#+\s+/, "") });
    }
  }
  return blocks.filter((b) => !b.gap);
}

export default function Answer({ content, fresh, ...actions }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    if (!fresh || prefersStill()) return undefined;
    const spans = root.current.querySelectorAll(".word");
    let spoken = 0;
    const tween = gsap.fromTo(
      spans,
      { opacity: 0.08 },
      {
        opacity: 1,
        duration: 0.35,
        ease: "none",
        stagger: Math.min(0.03, 1.8 / spans.length),
        // The object shivers while it speaks.
        onUpdate() {
          if (this.time() - spoken < 0.11) return;
          spoken = this.time();
          core.kick(0.05);
        },
      }
    );
    return () => tween.revert();
  }, [fresh]);

  return (
    <div ref={root} className="max-w-[40rem] space-y-4 text-[16px] leading-[1.65] text-soft wide:text-[18px]">
      {blocksOf(content).map((block, i) =>
        block.items ? (
          <ul key={i} className="space-y-2.5">
            {block.items.map((lines, j) => (
              <li key={j} className="relative pl-6 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-3 before:bg-violet">
                {lines.map((line, k) => (
                  <span key={k} className="block">
                    <Inline text={line} {...actions} />
                  </span>
                ))}
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <Inline text={block.text} {...actions} />
          </p>
        )
      )}
    </div>
  );
}
