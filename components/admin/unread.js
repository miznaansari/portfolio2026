import { useSyncExternalStore } from "react";

// Which messages were opened on this device. Everything from before the first visit
// counts as read.
const KEY = "admin.read";
const listeners = new Set();
let state = null;

const keep = (next) => {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private windows can refuse storage. The marks then last until the tab closes.
  }
};

function load() {
  if (state) return state;
  try {
    state = JSON.parse(localStorage.getItem(KEY));
  } catch {
    state = null;
  }
  if (!state?.since) keep({ since: new Date().toISOString(), ids: [] });
  return state;
}

const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export function useUnread(messages) {
  const read = useSyncExternalStore(subscribe, load, () => null);
  if (!read) return new Set();
  return new Set(messages.filter((m) => m.createdAt > read.since && !read.ids.includes(m.id)).map((m) => m.id));
}

export function markRead(id) {
  const { since, ids } = load();
  if (ids.includes(id)) return;
  keep({ since, ids: [id, ...ids].slice(0, 300) });
  listeners.forEach((notify) => notify());
}
