"use client";

import React from "react";
import { DiagnosisResult } from "@/lib/types";
import { History, Trash2, X, Car, Wrench, ChevronLeft, PlugZap } from "lucide-react";

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: DiagnosisResult[];
  onSelect: (item: DiagnosisResult) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  items,
  onSelect,
  onClearAll,
}: HistoryDrawerProps) {
  if (!isOpen) return null;

  const badgeStyle = (severity: DiagnosisResult["severity"]) => {
    if (severity === "danger") return "bg-red-100 text-red-700 border-red-200";
    if (severity === "caution") return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-emerald-100 text-emerald-800 border-emerald-200";
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-r border-slate-200">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-slate-800" />
            <h2 className="font-bold text-slate-900">سجل الفحوصات السابقة</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold">
              {items.length}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="p-2 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                مسح الكل
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-200/70 text-slate-500 cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 text-slate-400">
              <History className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-semibold text-slate-600 mb-1">مفيش فحوصات محفوظة لسه</p>
              <p className="text-xs">أي عطل هتفحصه هيتحفظ هنا تلقائيًا عشان ترجعله أو توريه للفني في أي وقت.</p>
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="w-full text-right p-3.5 rounded-2xl border border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-all flex items-start gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 mt-0.5">
                  {item.category === "car" ? (
                    <Car className="w-5 h-5 text-amber-400" />
                  ) : item.category === "home_systems" ? (
                    <PlugZap className="w-5 h-5 text-sky-400" />
                  ) : (
                    <Wrench className="w-5 h-5 text-emerald-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${badgeStyle(
                        item.severity
                      )}`}
                    >
                      {item.severity === "danger"
                        ? "خطر"
                        : item.severity === "caution"
                        ? "انتبه"
                        : "حل منزلي"}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString("ar-EG", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm truncate">{item.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{item.summary}</p>
                </div>
                <ChevronLeft className="w-4 h-4 text-slate-400 shrink-0 self-center" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
