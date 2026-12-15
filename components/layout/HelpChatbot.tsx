"use client";

import { useEffect, useRef, useState } from "react";

const SAVED_QUESTIONS = [
  {
    question: "How do I add a medicine?",
    answer: "Open Medicines from the sidebar, then choose Add medicine and fill in the medicine details.",
  },
  {
    question: "How do I record stock and its expiry date?",
    answer: "Open Batches / Stock and choose Add batch. Select a medicine and supplier, then enter the batch number, quantity, and expiry date.",
  },
  {
    question: "Where can I see low-stock or near-expiry items?",
    answer: "The Dashboard shows near-expiry batches, expired stock, and medicines below their minimum stock level.",
  },
] as const;

type Message = { from: "bot" | "user"; text: string };

function getAnswer(question: string) {
  const normalized = question.trim().toLowerCase();
  const savedQuestion = SAVED_QUESTIONS.findIndex((item) => item.question.toLowerCase() === normalized);
  if (savedQuestion !== -1) return SAVED_QUESTIONS[savedQuestion].answer;

  if (/^(hi|hello|hey)\b/.test(normalized)) {
    return "Hello! I can help with medicines, stock batches, expiry dates, suppliers, and dashboard alerts.";
  }
  if (normalized.includes("supplier")) {
    return "Open Suppliers from the sidebar to view suppliers. Choose Add supplier to record a new one.";
  }
  if (normalized.includes("medicine")) {
    return SAVED_QUESTIONS[0].answer;
  }
  if (normalized.includes("batch") || normalized.includes("stock") || normalized.includes("expiry")) {
    return SAVED_QUESTIONS[1].answer;
  }
  if (normalized.includes("dashboard") || normalized.includes("near expiry") || normalized.includes("low stock")) {
    return SAVED_QUESTIONS[2].answer;
  }

  return "I can help with common tasks in ExpiryGuard. Try asking about medicines, stock batches, suppliers, or dashboard alerts, or choose one of the saved questions.";
}

export default function HelpChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: "Hi! I can help with common ExpiryGuard tasks. Ask a question or choose one of the saved questions below." },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  function sendMessage(rawQuestion: string) {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;

    setMessages((current) => [
      ...current,
      { from: "user", text: trimmed },
      { from: "bot", text: getAnswer(trimmed) },
    ]);
    setInput("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <section
          aria-label="ExpiryGuard help chatbot"
          className="mb-3 flex h-[min(32rem,calc(100dvh-7rem))] w-[min(22rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-teal-line bg-white shadow-xl"
        >
          <div className="flex items-center justify-between bg-teal-brand px-4 py-3 text-white">
            <div>
              <h2 className="font-bold">ExpiryGuard Help</h2>
              <p className="text-xs text-white/75">Quick answers to common questions</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg px-2 py-1 text-xl leading-none hover:bg-white/10"
              aria-label="Close help chat"
            >
              ×
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-teal-soft/40 p-3" role="log" aria-live="polite">
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.from}`}
                className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                  message.from === "user"
                    ? "ml-auto rounded-br-sm bg-teal-brand text-white"
                    : "rounded-bl-sm border border-teal-line bg-white text-ink"
                }`}
              >
                {message.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-teal-line p-3">
            <p className="mb-2 text-xs font-semibold text-muted">Saved questions</p>
            <div className="mb-3 flex flex-wrap gap-2">
              {SAVED_QUESTIONS.map((item) => (
                <button
                  key={item.question}
                  type="button"
                  onClick={() => sendMessage(item.question)}
                  className="rounded-full border border-teal-line px-3 py-1.5 text-left text-xs font-medium text-teal-brand hover:bg-teal-soft"
                >
                  {item.question}
                </button>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(input);
              }}
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask a question..."
                aria-label="Type a help question"
                className="min-w-0 flex-1 rounded-lg border border-teal-line px-3 py-2 text-sm outline-none focus:border-teal-brand focus:ring-2 focus:ring-teal-brand/15"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-lg bg-teal-brand px-3 py-2 text-sm font-semibold text-white hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close help chat" : "Open help chat"}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal-brand text-2xl text-white shadow-lg transition hover:bg-teal-dark focus:outline-none focus:ring-4 focus:ring-teal-brand/25"
      >
        {isOpen ? "×" : "?"}
      </button>
    </div>
  );
}
