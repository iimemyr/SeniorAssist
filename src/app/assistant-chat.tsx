
"use client";

import { useState } from "react";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

export default function AssistantChat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hello! I'm the SeniorAssist Information Assistant. Ask me about senior citizen IDs, social pension, medicine assistance, or service requirements.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const question = message.trim();
    if (!question || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", text: question },
    ]);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });

      const data = await response.json();

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: response.ok
            ? data.answer
            : data.answer || "Sorry, I couldn't process your question.",
        },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: "I couldn't connect right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900">
          SeniorAssist Information Assistant
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Get general guidance about senior citizen services.
        </p>
      </div>

      <div
        className="mb-4 flex max-h-96 min-h-48 flex-col gap-3 overflow-y-auto rounded-xl bg-gray-50 p-3"
        aria-live="polite"
      >
        {messages.map((item, index) => (
          <div
            key={index}
            className={`max-w-[90%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm ${
              item.role === "user"
                ? "self-end bg-blue-700 text-white"
                : "self-start border border-gray-200 bg-white text-gray-800"
            }`}
          >
            {item.text}
          </div>
        ))}

        {loading && (
          <p className="text-sm text-gray-500" role="status">
            Preparing an answer...
          </p>
        )}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Ask about senior citizen services..."
          aria-label="Your question"
          className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !message.trim()}
          className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send
        </button>
      </form>

      <p className="mt-3 text-xs text-gray-500">
        This prototype provides general guidance, not official eligibility
        decisions. Verify current requirements with the responsible office.
      </p>
    </section>
  );
}
