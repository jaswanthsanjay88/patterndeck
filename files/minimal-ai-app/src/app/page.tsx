"use client";

import { useState } from "react";

export default function Home() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([]);

  const tinyWords = [
    "interesting",
    "noted",
    "hmm",
    "sure",
    "okay",
    "got it",
    "right",
    "maybe",
    "I see",
    "alright",
  ];

  const aiReply = (text: string) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const pick = tinyWords[Math.floor(Math.random() * tinyWords.length)];
    if (words.length === 0) return "Say something!";
    return `You said "${words.join(" ")}". ${pick}.`;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = { role: "user" as const, text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: "ai", text: aiReply(input) }]);
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white dark:bg-zinc-800 rounded-xl shadow p-6 border border-zinc-200 dark:border-zinc-700">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-white mb-6">Mini AI</h1>

        <div className="space-y-3 mb-6 h-48 overflow-y-auto pr-2">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-full p-3 rounded-lg ${
                m.role === "user"
                  ? "bg-blue-600 text-white ml-auto rounded-tr-none"
                  : "bg-zinc-100 dark:bg-zinc-700 text-zinc-900 dark:text-white rounded-tl-none"
              }`}
            >
              {m.text}
            </div>
          ))}
          {loading && (
            <div className="bg-zinc-100 dark:bg-zinc-700 text-zinc-900 dark:text-white p-3 rounded-lg rounded-tl-none animate-pulse">
              AI is thinking…
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message…"
            className="flex-1 px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-50 hover:bg-blue-700 disabled:hover:bg-blue-600 transition"
          >
            Send
          </button>
        </form>

        <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400 text-center">
          Offline mock AI — no API keys, no network.
        </p>
      </div>
    </div>
  );
}
