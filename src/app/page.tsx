"use client";

import React, { useEffect, useState } from "react";
import {
  History,
  Settings,
  Sparkles,
  Wrench,
  ShieldCheck,
  Zap,
  AlertCircle,
  Play,
} from "lucide-react";
import { DEMO_CASES } from "@/lib/demo-cases";
import { DemoCase, DiagnosisResult } from "@/lib/types";
import { ScannerPanel, CapturePayload } from "@/components/ScannerPanel";
import { DiagnosisReport } from "@/components/DiagnosisReport";
import { DemoVisual } from "@/components/DemoVisual";
import { SettingsModal } from "@/components/SettingsModal";
import { HistoryDrawer } from "@/components/HistoryDrawer";

const STORAGE_KEY_API = "sallahha_gemini_api_key";
const STORAGE_KEY_HISTORY = "sallahha_history_v1";

export default function HomePage() {
  const [apiKey, setApiKey] = useState("");
  const [serverHasKey, setServerHasKey] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<DiagnosisResult | null>(null);
  const [history, setHistory] = useState<DiagnosisResult[]>([]);

  useEffect(() => {
    try {
      const savedKey = localStorage.getItem(STORAGE_KEY_API) || "";
      setApiKey(savedKey);

      const savedHistory = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory) as DiagnosisResult[]);
      }
    } catch {
      // ignore storage errors
    }

    fetch("/api/diagnose")
      .then((res) => res.json())
      .then((data: { serverHasKey?: boolean }) => {
        if (data.serverHasKey) setServerHasKey(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (activeResult) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [activeResult]);

  const persistHistory = (next: DiagnosisResult[]) => {
    setHistory(next);
    try {
      // Strip heavy inline base64 previews before persisting to keep localStorage fast
      const compact = next.slice(0, 20).map((item) => ({
        ...item,
        inputPreview: undefined,
      }));
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(compact));
    } catch {
      // ignore quota errors
    }
  };

  const handleSaveApiKey = (nextKey: string) => {
    setApiKey(nextKey);
    try {
      if (nextKey) localStorage.setItem(STORAGE_KEY_API, nextKey);
      else localStorage.removeItem(STORAGE_KEY_API);
    } catch {
      // ignore
    }
  };

  const handleDiagnose = async (payload: CapturePayload) => {
    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: payload.category,
          description: payload.description,
          imageBase64: payload.imageBase64,
          imageMimeType: payload.imageMimeType,
          audioBase64: payload.audioBase64,
          audioMimeType: payload.audioMimeType,
          apiKey: apiKey || undefined,
        }),
      });

      const data = (await res.json()) as { result?: DiagnosisResult; error?: string };
      if (!res.ok || !data.result) {
        throw new Error(data.error || "تعذر إتمام التشخيص. حاول مرة أخرى.");
      }

      const finalResult: DiagnosisResult = {
        ...data.result,
        inputPreview: payload.imagePreviewUrl,
      };

      setActiveResult(finalResult);
      persistHistory([finalResult, ...history]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunDemo = (demo: DemoCase) => {
    setErrorMsg(null);
    setIsAnalyzing(true);
    setTimeout(() => {
      const demoResult: DiagnosisResult = {
        ...demo.result,
        id: `demo-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setActiveResult(demoResult);
      persistHistory([demoResult, ...history]);
      setIsAnalyzing(false);
    }, 550);
  };

  const isLiveAiEnabled = Boolean(apiKey || serverHasKey);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 print:hidden">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveResult(null)}
            className="flex items-center gap-2.5 text-right cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center shadow-sm">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 text-base tracking-tight">صلّحها</span>
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 font-mono">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-none">فحص الأعطال بالصورة والصوت</p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className={`py-1.5 px-2.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                isLiveAiEnabled
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                  : "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLiveAiEnabled ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              <span className="hidden sm:inline">
                {isLiveAiEnabled ? "Gemini AI مُفعّل" : "وضع تجريبي"}
              </span>
              <Settings className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              aria-label="سجل الفحوصات"
            >
              <History className="w-4 h-4" />
              {history.length > 0 && (
                <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                  {history.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-5 space-y-6">
        {!activeResult && (
          <section className="text-center space-y-2.5 pt-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>التشخيص الذكي في أقل من 10 ثواني</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              صوّر العطل أو سمّعنا الصوت..
              <br />
              <span className="text-emerald-700">واعرف تحلّه بنفسك ولا تكلم فني؟</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              للأجهزة المنزلية (غسالات، تكييفات، ثلاجات) ولمبات تابلوه السيارة — مع دليل الأسعار العادلة عشان ما يتضحكش عليك.
            </p>
          </section>
        )}

        {errorMsg && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 text-red-900">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm space-y-1">
              <p className="font-bold">حدثت مشكلة أثناء الفحص</p>
              <p>{errorMsg}</p>
            </div>
          </div>
        )}

        {activeResult ? (
          <DiagnosisReport
            result={activeResult}
            apiKey={apiKey}
            onReset={() => setActiveResult(null)}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        ) : (
          <>
            <ScannerPanel isAnalyzing={isAnalyzing} onDiagnose={handleDiagnose} />

            {/* Value Props Strip */}
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { icon: Sparkles, label: "تشخيص بالصورة والصوت", color: "text-amber-600" },
                { icon: Wrench, label: "خطوات حل منزلي آمنة", color: "text-emerald-600" },
                { icon: ShieldCheck, label: "تقدير سعر يحميك", color: "text-slate-800" },
              ].map(({ icon: Icon, label, color }) => (
                <div
                  key={label}
                  className="rounded-2xl bg-white border border-slate-200/80 p-3 flex flex-col items-center gap-1.5"
                >
                  <Icon className={`w-4 h-4 ${color}`} />
                  <span className="text-[11px] font-bold text-slate-700 leading-tight">{label}</span>
                </div>
              ))}
            </div>

            {/* Instant Demo Mode Cases */}
            <section className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
                    جرّب أمثلة واقعية فورًا (Demo Mode)
                  </h2>
                  <p className="text-xs text-slate-500">
                    اضغط على أي حالة لتشاهد شكل التقرير والحل المنزلي وتقدير السعر
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEMO_CASES.map((demo) => (
                  <button
                    key={demo.id}
                    type="button"
                    onClick={() => handleRunDemo(demo)}
                    disabled={isAnalyzing}
                    className="group text-right rounded-2xl bg-white border border-slate-200 hover:border-slate-900 hover:shadow-md transition-all p-3 space-y-2.5 cursor-pointer disabled:opacity-60"
                  >
                    <div className="relative rounded-xl overflow-hidden">
                      <DemoVisual type={demo.visualType} className="w-full h-28 object-cover" />
                      <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-950/80 text-white backdrop-blur-xs">
                        {demo.badge}
                      </span>
                      <span className="absolute bottom-2 left-2 w-7 h-7 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                        <Play className="w-3.5 h-3.5 fill-current rotate-180" />
                      </span>
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm group-hover:text-emerald-700 transition-colors">
                        {demo.shortTitle}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">{demo.subtitle}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="max-w-2xl w-full mx-auto px-4 py-6 text-center text-[11px] text-slate-400 print:hidden">
        صلّحها AI • التشخيص الاسترشادي بالذكاء الاصطناعي لا يغني عن فحص المختص في الأعطال الكهربائية أو الميكانيكية الحرجة.
      </footer>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
        serverHasKey={serverHasKey}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        items={history}
        onSelect={(item) => setActiveResult(item)}
        onClearAll={() => persistHistory([])}
      />
    </div>
  );
}
