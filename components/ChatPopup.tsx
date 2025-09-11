"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X } from "lucide-react";

type Message = {
  from: "user" | "assistant";
  text: string;
};

export default function ChatPopup() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const sendPrompt = async () => {
    const prompt = input.trim();
    if (!prompt) return;

    setMessages((msgs) => [...msgs, { from: "user", text: prompt }]);
    setInput("");
    setLoading(true);

    const resp = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    if (!resp.body) {
      setMessages((msgs) => [
        ...msgs,
        { from: "assistant", text: "Lỗi: không nhận được dữ liệu" },
      ]);
      setLoading(false);
      return;
    }

    const reader = resp.body.getReader();
    let partial = "";
    setMessages((msgs) => [...msgs, { from: "assistant", text: "" }]);

    const readStream = async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = new TextDecoder().decode(value);
        partial += chunk;
        setMessages((msgs) => {
          const copy = [...msgs];
          copy[copy.length - 1] = { from: "assistant", text: partial };
          return copy;
        });
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }
      setLoading(false);
    };

    readStream();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendPrompt();
    }
  };

  // Pop-up button
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg"
      >
        <MessageSquare />
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 w-96 h-[500px] bg-white shadow-2xl rounded-2xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3 bg-blue-600 text-white">
        <h2 className="font-semibold">🩺 Trợ lý Huyết Áp</h2>
        <button onClick={() => setOpen(false)}>
          <X />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-3 overflow-y-auto bg-gray-50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`mb-3 flex ${
              msg.from === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-3 py-2 rounded-xl max-w-[70%] text-sm ${
                msg.from === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-black"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t flex">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Nhập câu hỏi..."
          className="flex-1 border rounded-md px-3 py-2 text-sm"
          disabled={loading}
        />
        <button
          onClick={sendPrompt}
          disabled={loading}
          className="ml-2 px-4 py-2 rounded-md bg-blue-600 text-white text-sm"
        >
          {loading ? "..." : "Gửi"}
        </button>
      </div>
    </div>
  );
}
