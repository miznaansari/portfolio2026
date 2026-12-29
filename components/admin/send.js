// Calls an admin route. On failure it throws an Error with a message fit to show, and
// `fields` when the server names the fields that need a fix.
export async function send(path, { method = "POST", body } = {}) {
  let res;
  try {
    const form = body instanceof FormData;
    res = await fetch(`/admin/api/${path}`, {
      method,
      headers: form || !body ? undefined : { "Content-Type": "application/json" },
      body: form ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error("No connection. Check your internet and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  throw Object.assign(new Error(data.error || "The server could not finish this. Try again in a moment."), {
    fields: data.fields,
  });
}
