"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import clsx from "clsx";
import { ChevronLeft, Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import { useConsole } from "./Console";
import { send } from "./send";
import { markRead, useUnread } from "./unread";

// One time zone on the server and in the browser, so both write the same text.
const ZONE = "Asia/Kolkata";
const show = (iso, options) => new Date(iso).toLocaleString("en-GB", { timeZone: ZONE, ...options });
const day = (iso) => show(iso, { day: "numeric", month: "short", year: "numeric" });

function shortTime(iso, today) {
  if (day(iso) === day(today)) return show(iso, { hour: "2-digit", minute: "2-digit" });
  const sameYear = show(iso, { year: "numeric" }) === show(today, { year: "numeric" });
  return show(iso, { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) });
}

export default function Inbox({ initial, today }) {
  const { admin, say, ask } = useConsole();
  const [messages, setMessages] = useState(initial);
  const [query, setQuery] = useState("");
  const picked = useSearchParams().get("id");
  const unread = useUnread(messages);

  const words = query.trim().toLowerCase();
  const found = messages.filter(
    (m) => !words || [m.name, m.email, m.phone, m.subject, m.message].some((text) => text?.toLowerCase().includes(words))
  );
  // On wide screens the newest one is open from the start. Phones show the list first.
  const open = found.find((m) => m.id === picked) ?? found[0];
  const openId = open?.id;

  useEffect(() => {
    if (openId && (picked === openId || window.innerWidth >= 900)) markRead(openId);
  }, [openId, picked]);

  const pick = (id) => window.history.pushState(null, "", id ? `?id=${id}` : window.location.pathname);

  const remove = async (message) => {
    const sure = await ask({
      title: `Delete the message from ${message.name}?`,
      text: "It will be gone for good. This cannot be undone.",
      yes: "Delete message",
    });
    if (!sure) return;
    try {
      await send(`contact?id=${message.id}`, { method: "DELETE" });
      setMessages((prev) => prev.filter((m) => m.id !== message.id));
      pick(null);
      say("Message deleted.");
    } catch (error) {
      say(error.message, { bad: true });
    }
  };

  return (
    <>
      <div className={clsx("flex-wrap items-end justify-between gap-x-10 gap-y-6 wide:flex", picked ? "hidden" : "flex")}>
        <h1 className="text-[clamp(40px,5.4vw,80px)] font-extrabold leading-[0.95]">Messages</h1>
        {messages.length > 0 && (
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search messages"
            aria-label="Search messages"
            className="inplace !w-full text-[17px] wide:!w-[320px]"
          />
        )}
      </div>

      {messages.length === 0 && (
        <p className="mt-10 max-w-[34rem] text-[17px] leading-relaxed text-soft">
          No messages yet. When someone fills in the contact form on your site, it shows up here and in Discord.
        </p>
      )}
      {messages.length > 0 && found.length === 0 && (
        <p className="mt-10 text-[17px] text-soft">No message matches &ldquo;{query.trim()}&rdquo;.</p>
      )}

      {open && (
        <div className={clsx("grid grid-cols-[minmax(0,1fr)] gap-x-[4vw] wide:mt-12 wide:grid-cols-[minmax(300px,4fr)_minmax(0,8fr)]", !picked && "mt-8")}>
          <ul
            className={clsx(
              "wide:sticky wide:top-24 wide:block wide:max-h-[calc(100svh-120px)] wide:self-start wide:overflow-y-auto",
              picked && "hidden"
            )}
          >
            {found.map((m) => {
              const isNew = unread.has(m.id);
              return (
                <li key={m.id} className="border-t border-line">
                  <button
                    type="button"
                    onClick={() => pick(m.id)}
                    aria-current={m.id === openId ? "true" : undefined}
                    className={clsx(
                      "block w-full px-1 py-4 text-left transition-colors wide:px-4",
                      m.id === openId ? "wide:bg-[#1c1a21]" : "hover:bg-surface"
                    )}
                  >
                    <span className="flex items-baseline justify-between gap-4">
                      <span className={clsx("truncate text-[17px]", isNew ? "font-bold" : "font-semibold text-soft")}>
                        {isNew && <span className="mr-2.5 inline-block h-2 w-2 -translate-y-0.5 rounded-full bg-violet" />}
                        {m.name}
                        {isNew && <span className="sr-only"> (new)</span>}
                      </span>
                      <span className="shrink-0 text-[13px] text-muted">{shortTime(m.createdAt, today)}</span>
                    </span>
                    <span className="mt-1 block truncate text-[15px] text-muted">{m.subject || m.message || "Hidden in the demo"}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <article className={clsx("min-w-0 wide:block wide:border-t wide:border-line wide:pt-6", !picked && "hidden")}>
            <button type="button" onClick={() => pick(null)} className="btn-text -ml-1 mb-4 wide:!hidden">
              <ChevronLeft size={18} aria-hidden="true" /> All messages
            </button>
            <p className="text-[15px] text-muted">
              {show(open.createdAt, { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
            <h2 className="mt-3 text-[clamp(28px,3.4vw,52px)] font-bold leading-[1.05] [overflow-wrap:anywhere]">
              {open.subject || `Message from ${open.name}`}
            </h2>
            {open.hidden ? (
              <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed text-soft">
                What real visitors write, and how to reach them, is not shown in the demo account.
              </p>
            ) : (
              <>
                <p className="mt-4 text-[17px] text-soft [overflow-wrap:anywhere]">
                  {open.name}, {open.email}, {open.phone}
                </p>
                <p className="mt-8 max-w-[44rem] whitespace-pre-wrap text-[clamp(18px,1.5vw,22px)] font-light leading-relaxed [overflow-wrap:anywhere]">
                  {open.message}
                </p>
                <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-2">
                  <a
                    href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.subject || "Your message"}`)}`}
                    className="btn-violet"
                  >
                    <Mail size={18} aria-hidden="true" /> Reply by email
                  </a>
                  <a href={`https://wa.me/${open.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="btn-text">
                    <MessageCircle size={18} aria-hidden="true" /> WhatsApp
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                  <a href={`tel:${open.phone.replace(/\s/g, "")}`} className="btn-text">
                    <Phone size={18} aria-hidden="true" /> Call
                  </a>
                  {admin.canEdit && (
                    <button type="button" onClick={() => remove(open)} className="btn-text hover:!text-alert">
                      <Trash2 size={18} aria-hidden="true" /> Delete
                    </button>
                  )}
                </div>
              </>
            )}
          </article>
        </div>
      )}
    </>
  );
}
