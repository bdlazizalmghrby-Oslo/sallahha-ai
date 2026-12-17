"use client";

import React, { useState } from "react";
import { KeyRound, ShieldCheck, Sparkles, X, ExternalLink, Trash2 } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  serverHasKey: boolean;
}

export function SettingsModal({
  isOpen,
  onClose,
  apiKey,
  onSaveApiKey,
  serverHasKey,
}: SettingsModalProps) {
  const [draftKey, setDraftKey] = useState(apiKey);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(draftKey.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in duration-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base">إعدادات الذكاء الاصطناعي</h2>
              <p className="text-xs text-slate-500">تفعيل التحليل الحقيقي بالصور والصوت</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200/70 text-slate-500 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div className="rounded-2xl p-3.5 bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-950 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-800">
              <Sparkles className="w-4 h-4" />
              <span>حالة التشغيل الحالية</span>
            </div>
            {serverHasKey ? (
              <p>مفتاح السيرفر (`GEMINI_API_KEY`) مُفعّل وجاهز. يمكنك ترك الخانة فارغة أو إدخال مفتاح خاص بك هنا.</p>
            ) : apiKey ? (
              <p>تم حفظ مفتاح Gemini الخاص بك في المتصفح بنجاح — التحليل الحقيقي للصور والصوت شغّال!</p>
            ) : (
              <p>
                التطبيق يعمل حاليًا في <strong>الوضع التجريبي (Demo Mode)</strong>. أضف مفتاح Gemini المجاني لتشخيص صورك وأصواتك الحقيقية فورًا.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="gemini-key-input" className="block text-sm font-bold text-slate-800">
              مفتاح Gemini API
            </label>
            <input
              id="gemini-key-input"
              type="password"
              dir="ltr"
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none text-sm font-mono"
            />
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                يُحفظ محليًا على جهازك فقط
              </span>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-amber-700 font-semibold hover:underline"
              >
                احصل على مفتاح مجاني
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              حفظ وتفعيل
            </button>
            {apiKey && (
              <button
                type="button"
                onClick={() => {
                  setDraftKey("");
                  onSaveApiKey("");
                  onClose();
                }}
                className="py-2.5 px-3.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                مسح
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
