"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import {
  Sparkles,
  X,
  Send,
  Trash2,
  Copy,
  Check,
  CornerDownLeft,
  ExternalLink,
  Bot,
  User,
  ArrowUpRight,
} from "lucide-react";

const STORAGE_SESSION_KEY = "mizna_portfolio_ai_session_id";
const STORAGE_HISTORY_KEY = "mizna_portfolio_ai_chat_history";

// Quick starter prompt pills with Gen-Z vibe
const QUICK_PROMPTS = [
  { label: "⚡ Core Tech Stack", text: "What is your primary tech stack and tools?" },
  { label: "🚀 Production Projects", text: "Tell me about your featured projects like AlienMail and ShieldKing." },
  { label: "💼 Work at A2D Eats", text: "What is your professional work experience at A2D Eats Pvt. Ltd.?" },
  { label: "🎓 Education & CGPA", text: "What is your educational background and college scores?" },
  { label: "📬 How to Hire / Contact", text: "How can I contact or hire you for full-stack engineering?" },
];

export default function AiChatSpotlight() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize or restore session & chat from localStorage
  useEffect(() => {
    try {
      let storedSession = localStorage.getItem(STORAGE_SESSION_KEY);
      if (!storedSession) {
        storedSession = `session_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        localStorage.setItem(STORAGE_SESSION_KEY, storedSession);
      }
      setSessionId(storedSession);

      const storedHistory = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (storedHistory) {
        const parsed = JSON.parse(storedHistory);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      // Ignore localStorage errors (e.g. private browsing quota)
    }
  }, []);

  // Persist messages whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(messages));
      } catch {
        // quota exceeded fallback
      }
    }
  }, [messages]);

  // Keyboard shortcut listener: Cmd+K / Ctrl+K & Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Toggle on Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      // Close on Escape
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, isOpen]);

  // Handle Send
  const handleSend = async (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    const userMessage = {
      id: `msg_${Date.now()}_user`,
      role: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          history: newMessages.map((m) => ({ role: m.role, content: m.content })),
          sessionId,
        }),
      });

      const data = await res.json();
      const aiReply =
        data?.reply ||
        "I'm here! Feel free to ask anything about Mizna's full-stack projects, stack, or experience.";

      const aiMessage = {
        id: `msg_${Date.now()}_ai`,
        role: "assistant",
        content: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      const errMessage = {
        id: `msg_${Date.now()}_err`,
        role: "assistant",
        content:
          "✦ **Let's connect!** You can reach Mizna directly at [miznaansari@gmail.com](mailto:miznaansari@gmail.com) or explore his projects on the [/projects](/projects) page!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errMessage]);
    } finally {
      setLoading(false);
    }
  };

  // Reset / Clear chat
  const handleResetChat = () => {
    const newSession = `session_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    setSessionId(newSession);
    setMessages([]);
    try {
      localStorage.removeItem(STORAGE_HISTORY_KEY);
      localStorage.setItem(STORAGE_SESSION_KEY, newSession);
    } catch {
      // ignore
    }
    inputRef.current?.focus();
  };

  // Copy message to clipboard
  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Simple rich text formatting for markdown elements
  const formatText = (content) => {
    const lines = content.split("\n");
    return lines.map((line, idx) => {
      // Empty line
      if (!line.trim()) {
        return <div key={idx} className="h-2" />;
      }

      // Bullet points
      const isBullet = line.trim().startsWith("- ") || line.trim().startsWith("* ");
      const formattedLine = line.replace(/^[\s]*[-*]\s+/, "");

      // Replace markdown links [title](url) and bold **text**
      const parseInline = (str) => {
        const parts = [];
        // Regex to match links and bold
        const regex = /(\[.*?\]\(.*?\)|\*\*.*?\*\*)/g;
        let lastIndex = 0;
        let match;

        while ((match = regex.exec(str)) !== null) {
          if (match.index > lastIndex) {
            parts.push(str.substring(lastIndex, match.index));
          }
          const token = match[0];
          if (token.startsWith("**") && token.endsWith("**")) {
            parts.push(
              <strong key={match.index} className="font-bold text-gray-950">
                {token.slice(2, -2)}
              </strong>
            );
          } else if (token.startsWith("[") && token.includes("](")) {
            const split = token.indexOf("](");
            const label = token.slice(1, split);
            const url = token.slice(split + 2, -1);
            parts.push(
              <a
                key={match.index}
                href={url}
                target={url.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 text-blue-600 font-semibold hover:underline"
              >
                <span>{label}</span>
                {url.startsWith("http") && <ExternalLink className="w-3 h-3 inline ml-0.5" />}
              </a>
            );
          }
          lastIndex = regex.lastIndex;
        }

        if (lastIndex < str.length) {
          parts.push(str.substring(lastIndex));
        }

        return parts.length > 0 ? parts : str;
      };

      if (isBullet) {
        return (
          <li key={idx} className="ml-4 list-disc text-gray-700 leading-relaxed text-sm my-0.5">
            {parseInline(formattedLine)}
          </li>
        );
      }

      return (
        <p key={idx} className="text-gray-800 text-sm leading-relaxed my-1">
          {parseInline(line)}
        </p>
      );
    });
  };

  return (
    <>
      {/* =========================================================================
          1. FLOATING SPOTLIGHT TRIGGER (BOTTOM-RIGHT) - STRICT FLAT DESIGN
      ========================================================================= */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 h-12 px-4 rounded-md bg-blue-600 text-white border-2 border-blue-700 hover:bg-blue-700 transition-all duration-150 cursor-pointer active:scale-95"
          title="Open AI Assistant (⌘K)"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <Sparkles className="w-4 h-4 text-white shrink-0" />
          <span className="text-sm font-bold tracking-tight">Ask AI</span>

        </button>
      </div>

      {/* =========================================================================
          2. MACBOOK SPOTLIGHT / RAYCAST CENTER MODAL - FLAT DESIGN
      ========================================================================= */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden animate-in fade-in duration-150">
          {/* Backdrop */}
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-gray-950/60 backdrop-blur-sm transition-opacity cursor-pointer"
          />

          {/* Central Spotlight Window (Flat Design with Sharp Borders) */}
          <div className="relative w-full max-w-2xl bg-white border-2 border-gray-900 rounded-lg flex flex-col overflow-hidden max-h-[85vh] sm:max-h-[80vh] z-10 animate-in zoom-in-95 duration-150">
            {/* Top Bar / Spotlight Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-900 tracking-tight">
                      AI Assistant
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Online
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Instant answers about Mizna&apos;s projects, stack &amp; experience
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {messages.length > 0 && (
                  <button
                    onClick={handleResetChat}
                    className="p-1.5 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-200 transition-colors cursor-pointer text-xs flex items-center gap-1 font-medium"
                    title="Clear Conversation & Start New Session"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                )}

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-200 transition-colors cursor-pointer"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Spotlight Search Input (Prominent at top) */}
            <div className="p-4 bg-white border-b border-gray-100">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="relative flex items-center gap-2 bg-gray-50 border-2 border-gray-200 focus-within:border-blue-600 rounded-md px-3 py-2 transition-all"
              >
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 ml-1" />
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask anything... (e.g. What did you build at A2D Eats?)"
                  className="w-full bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none font-medium"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className={clsx(
                    "p-2 rounded-md transition-all flex items-center justify-center cursor-pointer",
                    input.trim() && !loading
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  )}
                  title="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            {/* Chat Body & Message Feed */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* If no messages yet, show Gen-Z Quick Starters */}
              {messages.length === 0 && (
                <div className="py-6 px-2 text-center">
                  <div className="w-12 h-12 rounded-md bg-blue-50 text-blue-600 mx-auto flex items-center justify-center mb-3">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 tracking-tight">
                    What would you like to explore?
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                    Click any quick question below or type your own question in the search bar above.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2 mt-6 max-w-lg mx-auto">
                    {QUICK_PROMPTS.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(q.text)}
                        className="px-3 py-2 rounded-md bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 transition-all cursor-pointer text-left flex items-center gap-1.5"
                      >
                        <span>{q.label}</span>
                        <ArrowUpRight className="w-3 h-3 text-gray-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Message History */}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={clsx(
                    "flex flex-col",
                    msg.role === "user" ? "items-end" : "items-start"
                  )}
                >
                  {/* Sender tag */}
                  <div className="flex items-center gap-1.5 mb-1 text-[11px] font-semibold text-gray-400 px-1">
                    {msg.role === "user" ? (
                      <>
                        <span>You</span>
                        <User className="w-3 h-3" />
                      </>
                    ) : (
                      <>
                        <Bot className="w-3 h-3 text-blue-600" />
                        <span className="text-blue-600 font-bold">AI Response</span>
                      </>
                    )}
                    <span>• {msg.timestamp}</span>
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={clsx(
                      "relative text-sm rounded-md transition-all",
                      msg.role === "user"
                        ? "bg-blue-600 text-white px-4 py-2.5 max-w-[85%]"
                        : "bg-gray-50 border border-gray-200 text-gray-900 p-4 max-w-[95%] sm:max-w-[90%]"
                    )}
                  >
                    {msg.role === "user" ? (
                      <p className="text-sm font-medium leading-relaxed">{msg.content}</p>
                    ) : (
                      <div>
                        <div className="space-y-1">{formatText(msg.content)}</div>

                        {/* Copy Button */}
                        <div className="mt-3 pt-2.5 border-t border-gray-200/60 flex items-center justify-end">
                          <button
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span className="text-emerald-600">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy Answer</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Loading Indicator */}
              {loading && (
                <div className="flex items-start gap-2 animate-pulse">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-md p-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                      <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                      <span className="text-xs font-semibold text-gray-500 ml-2">
                        Analyzing portfolio &amp; responding...
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Spotlight Footer hint */}
            <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500">
              <div className="flex items-center gap-2">
                <span>Press</span>
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-gray-300 font-mono text-[10px] text-gray-700">
                  Esc
                </kbd>
                <span>to close</span>
              </div>
              <div className="flex items-center gap-2">
                <span>Press</span>
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-gray-300 font-mono text-[10px] text-gray-700 flex items-center gap-1">
                  <CornerDownLeft className="w-2.5 h-2.5" /> Enter
                </kbd>
                <span>to send</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
