"use client";

import React, { useState } from "react";
import { DiagnosisResult, FollowUpMessage } from "@/lib/types";
import { Loader2, MessageCircleQuestion, Send, Sparkles } from "lucide-react";

interface FollowUpChatProps {
  diagnosis: DiagnosisResult;
  apiKey: string;
}

const SUGGESTED_QUESTIONS = [
  "جربت الخطوات والمشكلة لسه موجودة، أعمل إيه؟",
  "إزاي أتأكد من الفني إن القطعة دي هي اللي بايظة؟",
  "هل التكلفة ممكن تزيد عن الرقم ده؟",
];

export function FollowUpChat({ diagnosis, apiKey }: FollowUpChatProps) {
  const [messages, setMessages] = useState<FollowUpMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    const userMsg: FollowUpMessage = { role: "user", text: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setError(null);
    setIsSending(true);

    try {
      const res = await fetch("/api/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diagnosis,
          messages,
          question: trimmed,
          apiKey: apiKey || undefined,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "تعذر إرسال سؤالك حاليًا.");
      }

      setMessages([...nextHistory, { role: "assistant", text: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-4 print:hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <MessageCircleQuestion className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
              اسأل المساعد الفني عن الحالة دي
            </h3>
            <p className="text-xs text-slate-500">
              عندك سؤال بعد ما جربت الخطوات أو قبل ما تكلم الصنايعي؟
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
          <Sparkles className="w-3 h-3 text-amber-500" />
          متابعة
        </span>
      </div>

      {/* Quick Suggestions */}
      {messages.length === 0 && (
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendQuestion(q)}
              disabled={isSending}
              className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer text-right"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Conversation Thread */}
      {messages.length > 0 && (
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                msg.role === "user"
                  ? "bg-slate-900 text-white mr-6"
                  : "bg-emerald-50 border border-emerald-200/70 text-slate-800 ml-4"
              }`}
            >
              {msg.text}
            </div>
          ))}
          {isSending && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-100 text-slate-600 text-xs font-semibold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              جاري التفكير في إجابة مخصصة...
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب سؤالك هنا (مثلاً: هل ينفع أستخدم بديل؟)"
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-900 outline-none px-3.5 py-2.5 text-xs sm:text-sm"
        />
        <button
          type="submit"
          disabled={!input.trim() || isSending}
          className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
          aria-label="إرسال السؤال"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
