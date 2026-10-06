"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  Mail,
  Phone,
  Trash2,
  Calendar,
  MessageSquare,
  Loader2,
  User,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function AdminContactMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [role, setRole] = useState("guest");
  const [canDelete, setCanDelete] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const loadMessages = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/admin/api/contact", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) {
        setMessages([]);
        return;
      }

      setMessages(Array.isArray(data?.messages) ? data.messages : []);
      setRole(data?.role || "guest");
      setCanDelete(Boolean(data?.canDelete));
    } catch {
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id, senderName) => {
    if (!window.confirm(`Delete message from "${senderName}"? This cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/admin/api/contact?id=${id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "Failed to delete message.");
        setDeletingId(null);
        return;
      }

      setMessages((prev) => prev.filter((m) => m.id !== id));
      setDeletingId(null);
    } catch {
      alert("Failed to delete message.");
      setDeletingId(null);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Top Banner */}
      <section className="bg-white border-b border-gray-200 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2">
                <MessageSquare className="w-3.5 h-3.5" /> Client Communications
              </div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                Inquiries &amp; Messages Inbox
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Direct client leads, contract proposals, and messages submitted through your portfolio contact portal.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={loadMessages}
                className="h-11 px-5 rounded-md border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Refresh Inbox
              </button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-gray-100">
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <span className="text-xs font-bold uppercase text-gray-500 block">Total Messages</span>
              <span className="text-2xl font-black text-gray-900">{messages.length}</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <span className="text-xs font-bold uppercase text-gray-500 block">Access Tier</span>
              <span className={clsx(
                "text-sm font-extrabold uppercase",
                canDelete ? "text-emerald-700" : "text-amber-700"
              )}>
                {role} {canDelete ? "• Admin" : "• Read Only"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {isLoading ? (
          <div className="bg-white border border-gray-200 rounded-lg p-16 text-center text-gray-600">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-3 text-blue-600" />
            <p className="text-sm font-semibold">Loading client messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-16 text-center">
            <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-gray-900">Inbox is Clear</h3>
            <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
              No inquiries logged yet. Messages submitted via the public contact form will appear here in real-time.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, idx) => {
              const isExpanded = expandedId === msg.id;

              return (
                <div
                  key={msg.id || idx}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:border-blue-300 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="w-10 h-10 rounded-md bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-base shrink-0">
                        {msg.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-gray-900">
                            {msg.name}
                          </h3>
                          {msg.subject && (
                            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-700">
                              {msg.subject}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1">
                          <a
                            href={`mailto:${msg.email}`}
                            className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>{msg.email}</span>
                          </a>
                          {msg.phone && (
                            <a
                              href={`tel:${msg.phone}`}
                              className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 font-medium"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>{msg.phone}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <span className="text-xs font-medium text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDate(msg.createdAt)}</span>
                      </span>

                      {canDelete && (
                        <button
                          onClick={() => handleDelete(msg.id, msg.name)}
                          disabled={deletingId === msg.id}
                          className="p-1.5 rounded hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                          title="Delete Message"
                        >
                          {deletingId === msg.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Message Body */}
                  <div className="pt-4">
                    <p className={clsx(
                      "text-sm text-gray-700 leading-relaxed font-sans",
                      !isExpanded && "line-clamp-2"
                    )}>
                      {msg.message}
                    </p>

                    {msg.message && msg.message.length > 140 && (
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : msg.id)}
                        className="mt-2 text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isExpanded ? "Collapse message" : "Read full message"}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}