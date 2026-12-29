"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { projects } from "@/lib/portfolio-data";
import AskButton from "./site/assistant/AskButton";
import AskDialog from "./site/assistant/AskDialog";
import { useAssistant } from "./site/assistant/useAssistant";
import { chapters, goToChapter, whenChapterReady } from "./site/projects/chapters";

// The assistant: a button that knows which project is on screen, and a full-screen
// conversation where the site's 3D object does the answering.
export default function AiChatSpotlight() {
  const router = useRouter();
  const pathname = usePathname();
  const chat = useAssistant();
  const button = useRef(null);
  const [phase, setPhase] = useState("closed");
  const [opening, setOpening] = useState(null);

  const open = () => {
    const box = button.current.getBoundingClientRect();
    const x = box.left + 26;
    const y = box.top + box.height / 2;
    chat.restore();
    setOpening({
      topic: projects.find((p) => p.id === chapters.getActive()) ?? null,
      // The backdrop grows out of the orb until it reaches the far corner.
      origin: { x, y, reach: Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 20 },
    });
    setPhase("open");
  };

  const close = () => {
    setPhase((now) => (now === "open" ? "closing" : now));
    requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  };

  const closed = useCallback(() => setPhase("closed"), []);

  const visit = (project) => {
    close();
    if (pathname !== "/") router.push("/");
    // Next frame: by then the page has been unlocked and can scroll again.
    requestAnimationFrame(() => whenChapterReady(project.id, () => goToChapter(project.id)));
  };

  const onKey = useEffectEvent((e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (phase === "closed") open();
      else close();
    } else if (e.key === "Escape" && phase === "open") {
      e.preventDefault();
      close();
    }
  });
  useEffect(() => {
    const listen = (e) => onKey(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  return (
    <div>
      <AskButton ref={button} open={phase === "open"} onOpen={open} />
      {phase !== "closed" && (
        <AskDialog
          chat={chat}
          topic={opening.topic}
          origin={opening.origin}
          closing={phase === "closing"}
          onClose={close}
          onClosed={closed}
          onVisit={visit}
        />
      )}
    </div>
  );
}
