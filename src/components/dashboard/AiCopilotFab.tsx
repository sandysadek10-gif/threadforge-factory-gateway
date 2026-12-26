import { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send, Bot, Loader2 } from "lucide-react";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

type Props = {
  context?: {
    totalOrders?: number;
    alerts?: number;
    onTime?: number;
  };
};

const QUICK_PROMPTS = [
  "Summarize active alerts",
  "Why did production dip on Dec 13?",
  "What is the best plan right now?",
];

export function AiCopilotFab({ context }: Props) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hey Sherlock! I'm your THREADFORGE AI copilot. Ask me about metrics, alerts, or optimization plans.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8002/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, context }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: "assistant", text: data.reply || "Analysis complete." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          text: "Cannot reach the backend right now. Make sure auth_server.py is running on port 8002.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[460px] w-[340px] sm:w-[370px] flex-col overflow-hidden rounded-2xl border border-gold/40 bg-[#0b1220]/95 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0f172a] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-full bg-gold/20 text-gold">
                <Bot className="size-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-white">THREADFORGE AI Copilot</h3>
                <p className="text-[10px] text-emerald-400">Connected to dashboard</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-gold text-[#0b1220] font-medium"
                      : "border border-white/10 bg-white/5 text-slate-200"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-slate-300">
                  <Loader2 className="size-3.5 animate-spin text-gold" /> Thinking...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-white/10 px-3 pt-2.5 pb-1">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[10px] text-gold transition hover:bg-gold/20"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about the factory..."
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-gold/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex size-9 items-center justify-center rounded-xl bg-gold text-[#0b1220] transition hover:bg-gold/90 disabled:opacity-40"
              aria-label="Send"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="group relative flex size-14 items-center justify-center rounded-full border border-gold/60 bg-gradient-to-br from-[#d9b36c] to-[#b88a3b] text-[#0b1220] shadow-[0_0_25px_rgba(217,179,108,0.45)] transition-transform hover:scale-110 active:scale-95"
        aria-label="Open AI Copilot"
      >
        <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
        </span>
        {open ? <X className="size-6" /> : <Sparkles className="size-6 transition-transform group-hover:rotate-12" />}
      </button>
    </div>
  );
}