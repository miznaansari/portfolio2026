"use client";

import { useRef, useState } from "react";
import { profile } from "@/lib/portfolio-data";

const SESSION_KEY = "mizna_portfolio_ai_session_id";
const HISTORY_KEY = "mizna_portfolio_ai_chat_history";
const KEEP = 40;

const newId = (kind) => `${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

// Storage can be blocked in private windows. The chat then lasts for the visit.
const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {}
  },
};

function savedHistory() {
  try {
    const saved = JSON.parse(storage.get(HISTORY_KEY));
    return Array.isArray(saved) ? saved.filter((m) => m?.id && m.role && typeof m.content === "string") : [];
  } catch {
    return [];
  }
}

export function useAssistant() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  // The answer that arrived just now: the only one that plays its reveal.
  const [freshId, setFreshId] = useState(null);
  const session = useRef(null);
  const run = useRef(0);

  const show = (next) => {
    setMessages(next);
    storage.set(HISTORY_KEY, next.length ? JSON.stringify(next.slice(-KEEP)) : null);
  };

  const newSession = () => {
    session.current = newId("session");
    storage.set(SESSION_KEY, session.current);
  };

  const restore = () => {
    if (session.current) return;
    session.current = storage.get(SESSION_KEY);
    if (!session.current) newSession();
    setMessages(savedHistory());
  };

  const ask = async (text, earlier = messages) => {
    const question = text.trim();
    if (!question || loading) return;
    const turn = ++run.current;
    const asked = [...earlier, { id: newId("user"), role: "user", content: question }];
    show(asked);
    setFreshId(null);
    setLoading(true);

    let answer;
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          history: earlier.filter((m) => !m.failed).map(({ role, content }) => ({ role, content })),
          sessionId: session.current,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error("No reply");
      answer = { id: newId("ai"), role: "assistant", content: data.reply };
    } catch {
      answer = {
        id: newId("ai"),
        role: "assistant",
        failed: true,
        content: `That question did not go through. Check your connection and ask again, or write to [${profile.email}](mailto:${profile.email}).`,
      };
    }

    // The visitor started a new chat while this one was on its way.
    if (turn !== run.current) return;
    show([...asked, answer]);
    setFreshId(answer.id);
    setLoading(false);
  };

  const retry = () => {
    const last = messages.findLastIndex((m) => m.role === "user");
    if (last >= 0) ask(messages[last].content, messages.slice(0, last));
  };

  const reset = () => {
    run.current += 1;
    newSession();
    setLoading(false);
    setFreshId(null);
    show([]);
  };

  return { messages, loading, freshId, restore, ask, retry, reset };
}
