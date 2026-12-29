// Tried in this order until one answers.
const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash-lite",
  "gemini-1.5-flash",
];

// Returns { text } or { error }. Never throws, so callers can fall back.
export async function askGemini({ system, contents, config }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { error: "GEMINI_API_KEY is not set" };

  let error = null;
  for (const model of MODELS) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: config }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = (data?.candidates?.[0]?.content?.parts ?? [])
          .filter((part) => part.text && !part.thought)
          .map((part) => part.text)
          .join("")
          .trim();
        if (text) return { text };
      } else {
        const data = await res.json().catch(() => ({}));
        error = data?.error?.message || `HTTP ${res.status}`;
        // A rejected key fails the same way for every model, so stop trying.
        if (res.status === 401) break;
      }
    } catch (err) {
      error = err.message;
    }
  }
  return { error: error ?? "no answer" };
}
