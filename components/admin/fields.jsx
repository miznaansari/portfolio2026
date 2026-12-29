"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ChevronLeft, Loader2, Plus, X } from "lucide-react";
import { SafeLink, useConsole } from "./Console";

export const fieldId = (name) => `f-${name}`;

// Everything an editor needs: the values, what is wrong with them, whether they are saved,
// and saving itself. `check` returns { errors, ok }, `save` gets the values.
export function useEditor({ start, check, save }) {
  const { admin, say, setUnsaved } = useConsole();
  const [values, setValues] = useState(start);
  const [saved, setSaved] = useState(start);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const changed = JSON.stringify(values) !== JSON.stringify(saved);

  useEffect(() => {
    setUnsaved(changed && admin.canEdit);
    const warn = (event) => changed && admin.canEdit && event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      setUnsaved(false);
    };
  });

  const set = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };
  const point = (found) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    document.getElementById(fieldId(first))?.focus();
  };
  const submit = async () => {
    if (busy || !admin.canEdit) return;
    const { errors: found, ok } = check(values);
    if (!ok) {
      point(found);
      return;
    }
    setBusy(true);
    try {
      await save(values);
      setSaved(values);
      setErrors({});
    } catch (error) {
      if (error.fields) point(error.fields);
      say(error.message, { bad: true });
    }
    setBusy(false);
  };

  useEffect(() => {
    const onKey = (event) => {
      if (event.key.toLowerCase() !== "s" || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      submit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const undo = () => {
    setValues(saved);
    setErrors({});
  };
  return { values, set, setValues, errors, changed, busy, submit, undo };
}

export function Field({ name, label, hint, error, children, className }) {
  return (
    <div className={className}>
      <label htmlFor={fieldId(name)} className="mb-2 block text-[14px] font-semibold text-muted">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${fieldId(name)}-note`} className="mt-2 text-[14px] text-alert">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${fieldId(name)}-note`} className="mt-2 text-[14px] text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

// For browsers that cannot grow a text box on their own.
function useGrow(value) {
  const box = useRef(null);
  useLayoutEffect(() => {
    if (CSS.supports("field-sizing", "content")) return;
    box.current.style.height = "auto";
    box.current.style.height = `${box.current.scrollHeight}px`;
  }, [value]);
  return box;
}

// Text that grows with what is typed. `single` keeps it to one paragraph.
export function Words({ editor, name, label, hint, limit, single, className, wrap, ...props }) {
  const value = editor.values[name];
  const box = useGrow(value);
  const error = editor.errors[name];
  const left = limit - value.length;

  return (
    <Field
      name={name}
      label={label}
      error={error}
      className={wrap}
      hint={limit && left < limit * 0.15 ? (left < 0 ? `${-left} characters too long` : `${left} characters left`) : hint}
    >
      <textarea
        ref={box}
        id={fieldId(name)}
        rows={1}
        value={value}
        onChange={(event) => editor.set(name, single ? event.target.value.replace(/\s*\n\s*/g, " ") : event.target.value)}
        onKeyDown={single ? (event) => event.key === "Enter" && event.preventDefault() : undefined}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error || hint ? `${fieldId(name)}-note` : undefined}
        className={clsx("inplace", className)}
        {...props}
      />
    </Field>
  );
}

// One sentence per box. Enter starts the next one, Backspace in an empty box removes it,
// and pasting several lines fills several boxes.
export function Points({ editor, name, label, placeholder }) {
  const points = editor.values[name].length ? editor.values[name] : [""];
  const error = editor.errors[name];
  const [focus, setFocus] = useState(null);

  const put = (next, at) => {
    editor.set(name, next);
    if (at !== undefined) setFocus({ at });
  };
  const change = (i, text) => {
    const lines = text.split(/\n+/);
    put(points.toSpliced(i, 1, ...lines), lines.length > 1 ? i + lines.length - 1 : undefined);
  };
  const onKeyDown = (event, i) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (points[i].trim()) put(points.toSpliced(i + 1, 0, ""), i + 1);
    } else if (event.key === "Backspace" && !points[i] && points.length > 1) {
      event.preventDefault();
      put(points.toSpliced(i, 1), Math.max(0, i - 1));
    }
  };

  return (
    <Field name={name} label={label} error={error}>
      <ul className="space-y-5">
        {points.map((point, i) => (
          <Point
            key={i}
            id={i ? undefined : fieldId(name)}
            number={i + 1}
            value={point}
            focus={focus?.at === i ? focus : null}
            onChange={(text) => change(i, text)}
            onKeyDown={(event) => onKeyDown(event, i)}
            onRemove={points.length > 1 ? () => put(points.toSpliced(i, 1)) : null}
            invalid={Boolean(error)}
            placeholder={i ? "Another point" : placeholder}
          />
        ))}
      </ul>
      <button type="button" onClick={() => put([...points, ""], points.length)} className="btn-text mt-2">
        <Plus size={17} aria-hidden="true" /> Add a point
      </button>
    </Field>
  );
}

function Point({ id, number, value, focus, onChange, onKeyDown, onRemove, invalid, placeholder }) {
  const box = useGrow(value);
  useEffect(() => {
    if (focus) box.current.focus();
  }, [focus, box]);
  return (
    <li className="flex items-start gap-4">
      <span aria-hidden="true" className="mt-[0.8em] h-[3px] w-4 shrink-0 bg-violet" />
      <textarea
        ref={box}
        id={id}
        rows={1}
        value={value}
        aria-label={`Point ${number}`}
        aria-invalid={invalid ? "true" : undefined}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className="inplace min-w-0 flex-1 text-[18px] font-light leading-[1.5] wide:text-[20px]"
      />
      {onRemove && (
        <button type="button" onClick={onRemove} data-danger="" className="btn-icon -mt-1.5 shrink-0" aria-label={`Remove point ${number}`}>
          <X size={17} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

// A list of short names. Enter or a comma adds one, Backspace in the empty box removes one.
export function Tags({ editor, name, label, suggestions = [], placeholder }) {
  const [draft, setDraft] = useState("");
  const items = editor.values[name];
  const error = editor.errors[name];
  const has = (item) => items.some((other) => other.toLowerCase() === item.toLowerCase());
  const matches = draft.trim()
    ? suggestions.filter((s) => s.toLowerCase().includes(draft.trim().toLowerCase()) && !has(s)).slice(0, 5)
    : [];

  const add = (text) => {
    const next = text.split(",").map((part) => part.trim()).filter((part) => part && !has(part));
    if (next.length) editor.set(name, [...items, ...new Set(next)]);
    setDraft("");
  };
  const onKeyDown = (event) => {
    if ((event.key === "Enter" || event.key === ",") && draft.trim()) {
      event.preventDefault();
      add(draft);
    } else if (event.key === "Enter") {
      event.preventDefault();
    } else if (event.key === "Backspace" && !draft && items.length) {
      editor.set(name, items.slice(0, -1));
    }
  };

  return (
    <Field name={name} label={label} error={error}>
      <div className="flex flex-wrap items-center gap-2">
        {items.map((item) => (
          <span key={item} className="flex items-center rounded-md bg-[#1c1a21] pl-3 font-mono text-[14px] text-soft">
            {item}
            <button
              type="button"
              onClick={() => editor.set(name, items.filter((other) => other !== item))}
              aria-label={`Remove ${item}`}
              className="grid h-9 w-9 place-items-center text-muted hover:text-alert"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          id={fieldId(name)}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => draft.trim() && !matches.length && add(draft)}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? `${fieldId(name)}-note` : undefined}
          className="inplace min-w-[150px] max-w-[220px] flex-1 !p-0 !pb-1.5 pt-1.5 font-mono text-[14px]"
        />
      </div>
      {matches.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-x-5">
          {matches.map((match) => (
            <button key={match} type="button" onClick={() => add(match)} className="btn-text font-mono !text-[14px] !font-normal">
              + {match}
            </button>
          ))}
        </div>
      )}
    </Field>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Month and year, kept as "2026-06". Half-picked values stay as they are ("2026-", "-06").
export function Month({ editor, name, label, disabled }) {
  const [year = "", month = ""] = editor.values[name].split("-");
  const error = editor.errors[name];
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 16 }, (_, i) => String(thisYear + 1 - i));
  const put = (y, m) => editor.set(name, y || m ? `${y}-${m}` : "");
  const common = { disabled, "aria-invalid": error ? "true" : undefined, className: "inplace text-[17px] disabled:opacity-40" };

  return (
    <Field name={name} label={label} error={error}>
      <div className="grid grid-cols-[3fr_2fr] gap-5">
        <select id={fieldId(name)} value={month} onChange={(event) => put(year, event.target.value)} {...common}>
          <option value="">Month</option>
          {MONTHS.map((text, i) => (
            <option key={text} value={String(i + 1).padStart(2, "0")}>
              {text}
            </option>
          ))}
        </select>
        <select aria-label={`${label}, year`} value={year} onChange={(event) => put(event.target.value, month)} {...common}>
          <option value="">Year</option>
          {years.map((text) => (
            <option key={text}>{text}</option>
          ))}
        </select>
      </div>
    </Field>
  );
}

export function Switch({ on, onChange, label, busy, disabled, className, labelClass }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      onClick={() => onChange(!on)}
      className={clsx("group inline-flex min-h-[44px] items-center gap-3 text-left text-[15px] disabled:opacity-60", className)}
    >
      <span
        aria-hidden="true"
        className={clsx("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-violet-deep" : "bg-[#3a3642]")}
      >
        <span
          className={clsx("absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform", on && "translate-x-5")}
        />
      </span>
      <span className={labelClass}>{label}</span>
    </button>
  );
}

export function BackLink({ href, children }) {
  return (
    <SafeLink href={href} className="btn-text -ml-1">
      <ChevronLeft size={18} aria-hidden="true" />
      {children}
    </SafeLink>
  );
}

// Fixed to the bottom of both editors.
export function SaveBar({ editor, isNew, noun }) {
  const { admin } = useConsole();
  const { values, set, changed, busy, submit, undo } = editor;
  return (
    <div className="gutter fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink pb-[env(safe-area-inset-bottom)]">
      <div className="flex min-h-[76px] items-center justify-between gap-5">
        <Switch
          on={values.isPublished}
          onChange={(value) => set("isPublished", value)}
          label={values.isPublished ? "On the site" : "Hidden"}
        />
        <div className="flex items-center gap-6">
          {!admin.canEdit && <p className="hidden text-[14px] text-muted wide:block">Demo account: saving is off</p>}
          {admin.canEdit && !isNew && (
            <p role="status" className="hidden text-[14px] text-muted wide:block">
              {changed ? "Unsaved changes" : "All changes saved"}
            </p>
          )}
          {changed && !isNew && (
            <button type="button" onClick={undo} className="btn-text">
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={!admin.canEdit || busy || (!changed && !isNew)}
            className="btn-violet"
          >
            {busy && <Loader2 size={17} className="animate-spin" aria-hidden="true" />}
            {isNew ? `Add ${noun}` : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
