"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Mic,
  Square,
  Upload,
  Sparkles,
  Car,
  Wrench,
  Layers,
  X,
  RotateCcw,
  FileText,
  Volume2,
  Loader2,
  PlugZap,
} from "lucide-react";
import { DiagnosticCategory } from "@/lib/types";

export interface CapturePayload {
  category: DiagnosticCategory;
  description: string;
  imageBase64?: string;
  imageMimeType?: string;
  imagePreviewUrl?: string;
  audioBase64?: string;
  audioMimeType?: string;
  audioPreviewUrl?: string;
}

interface ScannerPanelProps {
  isAnalyzing: boolean;
  onDiagnose: (payload: CapturePayload) => void;
}

type InputTab = "photo" | "audio" | "text";

const QUICK_CHIPS = [
  { label: "كود OE غسالة LG", cat: "appliance" as DiagnosticCategory },
  { label: "لمبة Check Engine صفراء", cat: "car" as DiagnosticCategory },
  { label: "تسريب مياه تحت حوض المطبخ", cat: "home_systems" as DiagnosticCategory },
  { label: "مفتاح الأوتوماتيك بيفصل لوحده", cat: "home_systems" as DiagnosticCategory },
  { label: "التكييف بيجيب E1 ومبيبردش", cat: "appliance" as DiagnosticCategory },
];

async function compressImageFile(file: File | Blob): Promise<{
  base64: string;
  mimeType: string;
  previewUrl: string;
}> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = objectUrl;
    });

    const maxDim = 1280;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      if (width > height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context unavailable");
    }
    ctx.drawImage(img, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    const base64 = dataUrl.split(",")[1] || "";
    return {
      base64,
      mimeType: "image/jpeg",
      previewUrl: dataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = String(reader.result || "");
      resolve(res.split(",")[1] || "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function ScannerPanel({ isAnalyzing, onDiagnose }: ScannerPanelProps) {
  const [category, setCategory] = useState<DiagnosticCategory>("auto");
  const [activeTab, setActiveTab] = useState<InputTab>("photo");
  const [description, setDescription] = useState("");

  // Image state
  const [imageBase64, setImageBase64] = useState<string>();
  const [imageMimeType, setImageMimeType] = useState<string>();
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>();

  // Live Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Audio state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioBase64, setAudioBase64] = useState<string>();
  const [audioMimeType, setAudioMimeType] = useState<string>();
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string>();
  const [audioError, setAudioError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("المتصفح لا يدعم الكاميرا المباشرة. استخدم زر رفع صورة أو كاميرا الموبايل.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError("تعذر فتح الكاميرا (تأكد من منح الإذن أو استخدم زر رفع الصورة).");
    }
  };

  const captureFromCamera = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", 0.9)
    );
    stopCamera();
    if (blob) {
      const compressed = await compressImageFile(blob);
      setImageBase64(compressed.base64);
      setImageMimeType(compressed.mimeType);
      setImagePreviewUrl(compressed.previewUrl);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    const compressed = await compressImageFile(file);
    setImageBase64(compressed.base64);
    setImageMimeType(compressed.mimeType);
    setImagePreviewUrl(compressed.previewUrl);
    e.target.value = "";
  };

  const clearImage = () => {
    setImageBase64(undefined);
    setImageMimeType(undefined);
    setImagePreviewUrl(undefined);
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setAudioError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setAudioError("التسجيل الصوتي غير مدعوم هنا. يمكنك رفع ملف صوتي أو كتابة وصف الصوت.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const finalMime = recorder.mimeType || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: finalMime });
        const b64 = await blobToBase64(blob);
        const url = URL.createObjectURL(blob);
        setAudioBase64(b64);
        setAudioMimeType(finalMime);
        setAudioPreviewUrl(url);
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev + 1 >= 15) {
            stopRecording();
            return 15;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setAudioError("لم نتمكن من الوصول للميكروفون. تأكد من السماح بالمايك أو ارفع ملف صوت.");
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await blobToBase64(file);
    setAudioBase64(b64);
    setAudioMimeType(file.type || "audio/mpeg");
    setAudioPreviewUrl(URL.createObjectURL(file));
    e.target.value = "";
  };

  const clearAudio = () => {
    setAudioBase64(undefined);
    setAudioMimeType(undefined);
    setAudioPreviewUrl(undefined);
    setRecordSeconds(0);
  };

  const hasAnyInput = Boolean(imageBase64 || audioBase64 || description.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAnyInput || isAnalyzing) return;
    stopCamera();
    if (isRecording) stopRecording();
    onDiagnose({
      category,
      description: description.trim(),
      imageBase64,
      imageMimeType,
      imagePreviewUrl,
      audioBase64,
      audioMimeType,
      audioPreviewUrl,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-200/50 overflow-hidden"
    >
      {/* Category Selector */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-bold text-slate-500">نوع الفحص</span>
          <span className="text-[11px] text-slate-400">الخطوة 1 من 2</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: "auto" as DiagnosticCategory, label: "تلقائي", Icon: Layers },
            { id: "appliance" as DiagnosticCategory, label: "أجهزة منزلية", Icon: Wrench },
            { id: "car" as DiagnosticCategory, label: "السيارة", Icon: Car },
            { id: "home_systems" as DiagnosticCategory, label: "سباكة وكهرباء", Icon: PlugZap },
          ].map(({ id, label, Icon }) => {
            const selected = category === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setCategory(id)}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                  selected
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${selected ? "text-amber-400" : "text-slate-400"}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Input Mode Tabs */}
      <div className="px-4 pt-3">
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-100">
          {[
            { id: "photo" as InputTab, label: "صورة / كاميرا", Icon: Camera },
            { id: "audio" as InputTab, label: "صوت العطل", Icon: Mic },
            { id: "text" as InputTab, label: "كود / وصف", Icon: FileText },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            const hasContent =
              (id === "photo" && Boolean(imageBase64)) ||
              (id === "audio" && Boolean(audioBase64)) ||
              (id === "text" && Boolean(description.trim()));
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (id !== "photo") stopCamera();
                  setActiveTab(id);
                }}
                className={`relative py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
                {hasContent && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Input Area */}
      <div className="p-4 space-y-4">
        {activeTab === "photo" && (
          <div className="space-y-3">
            {imagePreviewUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950">
                <img
                  src={imagePreviewUrl}
                  alt="معاينة صورة العطل"
                  className="w-full max-h-72 object-contain mx-auto"
                />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-slate-950/50 flex flex-col items-center justify-center">
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-scan-beam shadow-[0_0_16px_#34d399]" />
                    <span className="px-3 py-1.5 rounded-full bg-slate-900/90 text-emerald-300 text-xs font-bold">
                      جاري قراءة الصورة وتشخيص العطل...
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute top-2.5 left-2.5 p-2 rounded-full bg-slate-900/80 text-white hover:bg-red-600 transition-colors cursor-pointer"
                  aria-label="حذف الصورة"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : isCameraActive ? (
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-64 object-cover"
                />
                {/* Scanner Frame Overlay */}
                <div className="pointer-events-none absolute inset-6 border-2 border-dashed border-emerald-400/70 rounded-2xl flex items-end justify-center pb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-950/70 text-[11px] text-emerald-300 font-semibold">
                    وجّه الكاميرا على اللمبة أو كود الخطأ
                  </span>
                </div>
                <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={captureFromCamera}
                    className="w-14 h-14 rounded-full bg-white border-4 border-emerald-500 shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                    aria-label="التقاط صورة"
                  >
                    <div className="w-10 h-10 rounded-full bg-emerald-500" />
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-3 py-2 rounded-xl bg-slate-900/80 text-white text-xs font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center mx-auto shadow-md">
                  <Camera className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">صوّر لمبة التابلوه أو شاشة العطل</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    مثلاً: شاشة الغسالة، ريموت/شاشة التكييف، أو علامة التحذير في السيارة
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-amber-400" />
                    افتح الكاميرا المباشرة
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="py-2.5 px-4 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-slate-600" />
                    اختر صورة من الجهاز
                  </button>
                </div>
                {cameraError && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    {cameraError}
                  </p>
                )}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        )}

        {activeTab === "audio" && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-center space-y-4">
            {audioPreviewUrl ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  <Volume2 className="w-4 h-4" />
                  تم تسجيل الصوت بنجاح ({recordSeconds || "ملف"} ث)
                </div>
                <audio controls src={audioPreviewUrl} className="w-full h-10" />
                <button
                  type="button"
                  onClick={clearAudio}
                  className="text-xs font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  تسجيل صوت جديد
                </button>
              </div>
            ) : isRecording ? (
              <div className="space-y-4 py-2">
                <div className="flex items-center justify-center gap-1.5 h-10">
                  {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                    <span
                      key={bar}
                      className="w-1.5 h-full rounded-full bg-red-500 animate-pulse-bar"
                      style={{ animationDelay: `${bar * 110}ms` }}
                    />
                  ))}
                </div>
                <div className="font-mono font-bold text-red-600 text-lg">
                  00:{String(recordSeconds).padStart(2, "0")} / 00:15
                </div>
                <p className="text-xs text-slate-600">قرّب الموبايل من مصدر الصوت (الموتور / الغسالة / التكييف)...</p>
                <button
                  type="button"
                  onClick={stopRecording}
                  className="py-2.5 px-6 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  إيقاف التسجيل
                </button>
              </div>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
                  <Mic className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">سمّعنا صوت الموتور أو الجهاز</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    سجّل 5–15 ثانية لصوت تكتكة، تصفير سير، خبط، أو طرمبة مابتسحبش
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                  <button
                    type="button"
                    onClick={startRecording}
                    className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Mic className="w-4 h-4 text-emerald-400" />
                    ابدأ التسجيل (حتى 15 ثانية)
                  </button>
                  <button
                    type="button"
                    onClick={() => audioInputRef.current?.click()}
                    className="py-2.5 px-4 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-slate-600" />
                    رفع ملف صوتي
                  </button>
                </div>
                {audioError && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    {audioError}
                  </p>
                )}
              </>
            )}
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              className="hidden"
            />
          </div>
        )}

        {activeTab === "text" && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    setDescription(chip.label);
                    setCategory(chip.cat);
                  }}
                  className="text-[11px] font-semibold px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                >
                  + {chip.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Description / Context Input (Always available so user can combine photo + model name) */}
        <div className="space-y-1.5">
          <label htmlFor="symptom-notes" className="block text-xs font-bold text-slate-600">
            {activeTab === "text"
              ? "اكتب كود الخطأ أو وصف المشكلة"
              : "إضافة تفصيل سريع (اختياري — مثال: موديل الغسالة أو نوع العربية)"}
          </label>
          <textarea
            id="symptom-notes"
            rows={activeTab === "text" ? 3 : 2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              activeTab === "text"
                ? "مثال: غسالة سامسونج بتظهر كود 5E والمياه مبتنزلش، أو عربية هيونداي فيها لمبة ABS منورة..."
                : "مثال: غسالة LG 7 كيلو، أو عربية نيسان صني 2019..."
            }
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 px-3.5 py-2.5 text-sm outline-none resize-none"
          />
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={!hasAnyInput || isAnalyzing}
          className="w-full py-3.5 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-slate-900/15 transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
              <span>جاري الفحص والتحليل...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>افحص العطل الآن</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
