"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { AlertDialog } from "radix-ui";
import { X } from "lucide-react";

const Context = createContext(null);
export const useConsole = () => useContext(Context);

// What every admin page shares: who is signed in, short notices, yes/no questions, and
// the guard against leaving with unsaved text.
export function ConsoleProvider({ admin, children }) {
  const [notice, setNotice] = useState(null);
  const [question, setQuestion] = useState(null);
  const unsaved = useRef(false);

  useEffect(() => {
    if (!notice || notice.bad) return undefined;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const say = (text, { bad = false } = {}) => setNotice({ text, bad });
  const ask = (details) => new Promise((resolve) => setQuestion({ ...details, resolve }));
  const answer = (value) => {
    question?.resolve(value);
    setQuestion(null);
  };
  const setUnsaved = (value) => {
    unsaved.current = value;
  };
  const mayLeave = async () => {
    if (!unsaved.current) return true;
    const leave = await ask({
      title: "Leave without saving?",
      text: "Your changes on this page will be lost.",
      yes: "Leave",
      no: "Keep editing",
    });
    if (leave) unsaved.current = false;
    return leave;
  };
  const hasUnsaved = () => unsaved.current;

  return (
    <Context.Provider value={{ admin, say, ask, setUnsaved, hasUnsaved, mayLeave }}>
      {children}

      <div role="status" className="gutter pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center wide:justify-end">
        {notice && (
          <div className="panel rise-in pointer-events-auto flex max-w-[34rem] items-center gap-3 py-1 pl-5 pr-1">
            <p className={notice.bad ? "py-2.5 text-[15px] text-alert" : "py-2.5 text-[15px]"}>{notice.text}</p>
            <button type="button" className="btn-icon shrink-0" onClick={() => setNotice(null)} aria-label="Dismiss">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <AlertDialog.Root open={Boolean(question)} onOpenChange={(open) => !open && answer(false)}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="veil" />
          <AlertDialog.Content className="panel fixed left-1/2 top-1/2 z-50 w-[min(28rem,calc(100vw-40px))] -translate-x-1/2 -translate-y-1/2 p-7">
            <AlertDialog.Title className="text-[24px] font-bold leading-tight">{question?.title}</AlertDialog.Title>
            <AlertDialog.Description className="mt-3 text-[16px] leading-relaxed text-soft">
              {question?.text}
            </AlertDialog.Description>
            <div className="mt-7 flex flex-wrap items-center justify-end gap-x-7 gap-y-2">
              <AlertDialog.Cancel className="btn-text">{question?.no ?? "Cancel"}</AlertDialog.Cancel>
              <button
                type="button"
                onClick={() => answer(true)}
                className="min-h-[48px] rounded-lg bg-alert px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-[#ffa3a3]"
              >
                {question?.yes}
              </button>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </Context.Provider>
  );
}

// A link that asks first when the page has unsaved text.
export function SafeLink({ href, ...props }) {
  const router = useRouter();
  const { hasUnsaved, mayLeave } = useConsole();
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        if (!hasUnsaved()) return;
        event.preventDefault();
        mayLeave().then((leave) => leave && router.push(href));
      }}
      {...props}
    />
  );
}
