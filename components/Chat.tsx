"use client";

import { useState, useRef } from "react";

export default function Chat() {
  const [messages, setMessages] = useState<{ from: "user" | "assistant"; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function sendPrompt() {
    const prompt = input.trim();
    if (!prompt) return;

    setMessages((msgs) => [...msgs, { from: "user", text: prompt }]);
    setInput("");
    setLoading(true);

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!resp.body) throw new Error("No response body");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let partial = "";

      setMessages((msgs) => [...msgs, { from: "assistant", text: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        partial += decoder.decode(value);
        setMessages((msgs) => {
          const copy = [...msgs];
          copy[copy.length - 1] = { from: "assistant", text: partial };
          return copy;
        });
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    } catch {
      setMessages((msgs) => [...msgs, { from: "assistant", text: "Lỗi kết nối tới server" }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[80vh] border rounded-lg p-4 bg-white shadow">
      <div className="flex-1 overflow-y-auto space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`px-3 py-2 rounded-lg max-w-[70%] ${
                msg.from === "user" ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="mt-3 flex">
        <input
          className="flex-1 border rounded-md px-3 py-2"
          placeholder="Gõ câu hỏi về huyết áp..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendPrompt()}
          disabled={loading}
        />
        <button
          onClick={sendPrompt}
          className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-md"
          disabled={loading}
        >
          {loading ? "..." : "Gửi"}
        </button>
      </div>
    </div>
  );
}
