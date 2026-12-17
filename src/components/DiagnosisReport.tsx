"use client";

import React, { useState } from "react";
import { DiagnosisResult } from "@/lib/types";
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Wrench,
  Clock,
  ShieldCheck,
  Copy,
  Check,
  RotateCcw,
  Car,
  Sparkles,
  MessageSquareWarning,
  Banknote,
  Hammer,
  PlugZap,
  Share2,
  Printer,
} from "lucide-react";
import { FollowUpChat } from "@/components/FollowUpChat";

interface DiagnosisReportProps {
  result: DiagnosisResult;
  apiKey: string;
  onReset: () => void;
  onOpenSettings: () => void;
}

export function DiagnosisReport({
  result,
  apiKey,
  onReset,
  onOpenSettings,
}: DiagnosisReportProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedCount = Object.values(checkedSteps).filter(Boolean).length;
  const totalSteps = result.diySteps.length;

  const severityConfig = {
    safe_diy: {
      bg: "bg-emerald-600",
      softBg: "bg-emerald-50 border-emerald-200",
      text: "text-emerald-950",
      Icon: CheckCircle2,
      pill: "bg-emerald-100 text-emerald-900",
    },
    caution: {
      bg: "bg-amber-500",
      softBg: "bg-amber-50 border-amber-200",
      text: "text-amber-950",
      Icon: AlertTriangle,
      pill: "bg-amber-100 text-amber-900",
    },
    danger: {
      bg: "bg-red-600",
      softBg: "bg-red-50 border-red-200",
      text: "text-red-950",
      Icon: ShieldAlert,
      pill: "bg-red-100 text-red-900",
    },
  }[result.severity];

  const SeverityIcon = severityConfig.Icon;

  const buildShareText = () =>
    [
      `🔧 تشخيص صلّحها AI: ${result.title}`,
      result.detectedCodeOrSymbol ? `الكود/العلامة: ${result.detectedCodeOrSymbol}` : "",
      `درجة الخطورة: ${result.severityLabel}`,
      `الملخص: ${result.summary}`,
      `القطعة المحتملة: ${result.technicianShield.probablePart}`,
      `التكلفة التقديرية: ${result.technicianShield.estimatedCostEgp}`,
      `أسئلة مهمة للفني:\n- ${result.technicianShield.questionsToAsk.join("\n- ")}`,
    ]
      .filter(Boolean)
      .join("\n\n");

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard might be blocked in non-HTTPS contexts
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <button
          type="button"
          onClick={onReset}
          className="py-2 px-3.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          فحص عطل جديد
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {result.source === "demo" ? (
            <button
              type="button"
              onClick={onOpenSettings}
              className="py-1.5 px-3 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              وضع تجريبي • فعّل Gemini AI
            </button>
          ) : (
            <span className="py-1.5 px-3 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-bold inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              تحليل Gemini AI مباشر
            </span>
          )}

          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            واتساب
          </a>

          <button
            type="button"
            onClick={handleCopySummary}
            className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "تم النسخ" : "نسخ"}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="p-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 cursor-pointer"
            aria-label="طباعة أو حفظ PDF"
            title="طباعة أو حفظ PDF"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Severity Hero Card */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-lg shadow-slate-200/50 overflow-hidden">
        <div className={`${severityConfig.bg} px-5 py-3.5 text-white flex items-center justify-between gap-3`}>
          <div className="flex items-center gap-2.5">
            <SeverityIcon className="w-6 h-6 shrink-0" />
            <span className="font-extrabold text-sm sm:text-base">{result.severityLabel}</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-xs shrink-0">
            دقة {result.confidence}%
          </span>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
              {result.category === "car" ? (
                <>
                  <Car className="w-3.5 h-3.5 text-amber-600" />
                  سيارات
                </>
              ) : result.category === "home_systems" ? (
                <>
                  <PlugZap className="w-3.5 h-3.5 text-sky-600" />
                  سباكة وكهرباء
                </>
              ) : (
                <>
                  <Wrench className="w-3.5 h-3.5 text-emerald-600" />
                  أجهزة منزلية
                </>
              )}
            </span>
            {result.detectedCodeOrSymbol && (
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900 text-amber-400">
                {result.detectedCodeOrSymbol}
              </span>
            )}
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-slate-900 leading-snug">{result.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed mt-2">{result.summary}</p>
          </div>

          {result.inputPreview && (
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 max-h-48">
              <img src={result.inputPreview} alt="صورة العطل" className="w-full max-h-48 object-contain" />
            </div>
          )}

          {/* Possible Causes */}
          <div className="pt-1">
            <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wide mb-2">
              الأسباب المحتملة
            </h3>
            <ul className="space-y-1.5">
              {result.possibleCauses.map((cause, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                  <span>{cause}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Safety Warnings */}
      {result.safetyWarnings.length > 0 && (
        <div className={`rounded-3xl border p-4 sm:p-5 space-y-2.5 ${severityConfig.softBg}`}>
          <div className="flex items-center gap-2 font-extrabold text-sm text-slate-900">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
            <span>تنبيهات أمان مهمة قبل ما تلمس حاجة</span>
          </div>
          <ul className="space-y-1.5">
            {result.safetyWarnings.map((warn, i) => (
              <li key={i} className={`text-sm font-medium flex items-start gap-2 ${severityConfig.text}`}>
                <span className="font-bold">•</span>
                <span>{warn}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* DIY Steps Checklist */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <Hammer className="w-5 h-5 text-emerald-600" />
              {result.diyPossible ? "خطوات الحل والفحص في البيت (DIY)" : "فحوصات الأمان المبدئية فقط"}
            </h3>
            {result.needsTechnicianReason && (
              <p className="text-xs text-red-700 font-semibold mt-1">{result.needsTechnicianReason}</p>
            )}
          </div>
          {result.diyTimeMinutes && (
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              {result.diyTimeMinutes}
            </span>
          )}
        </div>

        {result.toolsNeeded.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 ml-1">الأدوات:</span>
            {result.toolsNeeded.map((tool, i) => (
              <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                {tool}
              </span>
            ))}
          </div>
        )}

        {totalSteps > 0 && (
          <>
            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.round((completedCount / totalSteps) * 100)}%` }}
              />
            </div>

            <div className="space-y-2">
              {result.diySteps.map((step, i) => {
                const done = Boolean(checkedSteps[i]);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleStep(i)}
                    className={`w-full text-right p-3 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                      done
                        ? "bg-emerald-50/70 border-emerald-200 text-slate-500"
                        : "bg-slate-50/70 border-slate-200 hover:border-slate-300 text-slate-800"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                        done ? "bg-emerald-600 text-white" : "bg-slate-900 text-white"
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
                    </span>
                    <span className={`text-sm leading-relaxed ${done ? "line-through" : "font-medium"}`}>
                      {step}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Technician & Anti-Overcharge Shield */}
      <div className="rounded-3xl bg-slate-900 text-white p-5 space-y-4 shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base">درع الحماية قبل ما تكلم الفني</h3>
            <p className="text-xs text-slate-400">معلومات تحميك من التقدير المبالغ فيه أو تغيير قطع سليمة</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3.5 space-y-1">
            <div className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-amber-400" />
              القطعة أو الإجراء المحتمل
            </div>
            <p className="text-sm font-bold text-white leading-snug">
              {result.technicianShield.probablePart}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-3.5 space-y-1">
            <div className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
              <Banknote className="w-3.5 h-3.5 text-emerald-400" />
              التكلفة التقديرية العادلة
            </div>
            <p className="text-sm font-bold text-emerald-300 leading-snug">
              {result.technicianShield.estimatedCostEgp}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
            <MessageSquareWarning className="w-4 h-4" />
            أسئلة ذكية اسألها للصنايعي:
          </h4>
          <ul className="space-y-1.5">
            {result.technicianShield.questionsToAsk.map((q, i) => (
              <li key={i} className="text-xs sm:text-sm text-slate-200 flex items-start gap-2">
                <span className="text-amber-400 font-bold">؟</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>

        {result.technicianShield.overchargeRedFlags.length > 0 && (
          <div className="rounded-2xl bg-red-950/50 border border-red-500/30 p-3.5 space-y-1.5">
            <h4 className="text-xs font-bold text-red-300">علامات تحذير (انتبه لو الفني قالك كده):</h4>
            <ul className="space-y-1">
              {result.technicianShield.overchargeRedFlags.map((flag, i) => (
                <li key={i} className="text-xs text-red-100 flex items-start gap-2">
                  <span>•</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Follow-up Interactive Assistant */}
      <FollowUpChat diagnosis={result} apiKey={apiKey} />
    </div>
  );
}
