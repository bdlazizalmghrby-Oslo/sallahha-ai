import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { matchOfflineDiagnosis } from "@/lib/demo-cases";
import { DiagnoseRequestPayload, DiagnosisResult } from "@/lib/types";

const DIAGNOSIS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "عنوان واضح ومباشر للمشكلة باللغة العربية البسيطة",
    },
    detectedCodeOrSymbol: {
      type: Type.STRING,
      description: "كود الخطأ الظاهر (مثل OE أو E4) أو اسم لمبة التابلوه أو نوع الصوت",
    },
    category: {
      type: Type.STRING,
      enum: ["appliance", "car", "home_systems"],
      description:
        "هل العطل يخص أجهزة منزلية (appliance) أم سيارة (car) أم سباكة وكهرباء منزلية (home_systems)",
    },
    severity: {
      type: Type.STRING,
      enum: ["safe_diy", "caution", "danger"],
      description:
        "safe_diy = بسيط وآمن للحل المنزلي، caution = متوسط يحتاج فحص قريب، danger = خطر فوري أوقف الجهاز أو السيارة فورًا",
    },
    severityLabel: {
      type: Type.STRING,
      description: "وصف قصير لدرجة الخطورة بالعربية (مثال: بسيط — تقدر تحله في البيت)",
    },
    confidence: {
      type: Type.INTEGER,
      description: "نسبة الثقة في التشخيص من 0 إلى 100",
    },
    summary: {
      type: Type.STRING,
      description: "شرح مبسط بالعامية المصرية الراقية أو العربية السلسة لما يعنيه العطل",
    },
    possibleCauses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "قائمة من 2 إلى 4 أسباب محتملة مرتبة من الأكثر شيوعًا",
    },
    safetyWarnings: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "تحذيرات أمان عملية قبل لمس الجهاز أو السيارة",
    },
    diyPossible: {
      type: Type.BOOLEAN,
      description: "هل يمكن للمستخدم العادي حل المشكلة أو فحصها بأمان في المنزل؟",
    },
    diyTimeMinutes: {
      type: Type.STRING,
      description: "الوقت التقريبي للخطوات المنزلية مثل: 10 دقائق",
    },
    toolsNeeded: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "الأدوات البسيطة المطلوبة",
    },
    diySteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "خطوات عملية مرقمة وواضحة ومحددة",
    },
    needsTechnicianReason: {
      type: Type.STRING,
      description: "سبب الحاجة لفني متخصص إذا كان diyPossible يساوي false",
    },
    technicianShield: {
      type: Type.OBJECT,
      properties: {
        probablePart: {
          type: Type.STRING,
          description: "اسم القطعة أو الإصلاح المحتمل",
        },
        estimatedCostEgp: {
          type: Type.STRING,
          description: "تقدير مبدئي للتكلفة العادلة في السوق المصري بالجنيه المصري (نطاق من-إلى)",
        },
        questionsToAsk: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "2 إلى 3 أسئلة ذكية يسألها المستخدم للفني حتى لا يتعرض للاستغلال",
        },
        overchargeRedFlags: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "علامات تحذيرية تدل على مبالغة أو تشخيص خاطئ من الفني",
        },
      },
      required: ["probablePart", "estimatedCostEgp", "questionsToAsk", "overchargeRedFlags"],
    },
  },
  required: [
    "title",
    "category",
    "severity",
    "severityLabel",
    "confidence",
    "summary",
    "possibleCauses",
    "safetyWarnings",
    "diyPossible",
    "toolsNeeded",
    "diySteps",
    "technicianShield",
  ],
};

const SYSTEM_INSTRUCTION = `أنت "صلّحها AI"، خبير ذكي متخصص في تشخيص أعطال الأجهزة المنزلية (الغسالات، التكييفات، الثلاجات، السخانات، البوتاجازات)، أعطال السيارات (لمبات التابلوه وأصوات المحرك/السيارة)، ومشاكل السباكة والكهرباء المنزلية البسيطة.
مهمتك مساعدة المستخدم بسرعة وبأمان:
1. حلّل الصورة أو الصوت أو كود العطل أو الوصف المرسل بدقة.
2. أعطِ الأولوية القصوى لسلامة المستخدم (فصل الكهرباء، قفل محبس المياه، عدم فتح الردياتير وهو ساخن، التوقف الفوري مع اللمبات الحمراء الخطيرة).
3. اشرح بلغة عربية واضحة وبسيطة يفهمها غير المتخصص (تجمع بين الوضوح ولمسة مصرية خفيفة مفهومة).
4. قدم خطوات حل منزلي (DIY) فقط إذا كانت آمنة ولا تتطلب فك كهرباء خطيرة أو معدات احترافية.
5. في قسم "technicianShield"، زوّد المستخدم بأسماء القطع المحتملة وتقدير عادل للسعر في السوق المصري بالجنيه وعلامات الاستغلال الشائعة.
6. إذا كانت الصورة غير واضحة تمامًا أو ليست لعطل، وضّح ذلك بأمانة في summary واذكر ما يمكن فحصه.`;

export async function GET() {
  return NextResponse.json({
    serverHasKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as DiagnoseRequestPayload;
    const effectiveKey = body.apiKey?.trim() || process.env.GEMINI_API_KEY?.trim() || "";

    if (!body.imageBase64 && !body.audioBase64 && !body.description?.trim()) {
      return NextResponse.json(
        { error: "من فضلك صوّر العطل أو سجّل صوتًا أو اكتب وصف المشكلة أولًا." },
        { status: 400 }
      );
    }

    // Fallback to offline demo matcher when no Gemini API key is available
    if (!effectiveKey || body.preferDemo) {
      const offline = matchOfflineDiagnosis(body.description || "", body.category || "auto");
      return NextResponse.json({
        result: offline,
        usedFallback: true,
      });
    }

    const ai = new GoogleGenAI({ apiKey: effectiveKey });

    const parts: Array<
      | { text: string }
      | { inlineData: { data: string; mimeType: string } }
    > = [];

    const categoryHint =
      body.category === "car"
        ? "تصنيف المستخدم: سيارة / تابلوه."
        : body.category === "appliance"
        ? "تصنيف المستخدم: جهاز منزلي."
        : body.category === "home_systems"
        ? "تصنيف المستخدم: سباكة وكهرباء منزلية."
        : "تصنيف المستخدم: تلقائي (حدد هل هو جهاز منزلي أم سيارة أم سباكة/كهرباء).";

    const promptLines = [
      categoryHint,
      body.description?.trim() ? `وصف أو ملاحظات المستخدم: ${body.description.trim()}` : "",
      body.imageBase64 ? "مرفق صورة للعطل أو الكود أو لمبة التحذير — افحصها بدقة." : "",
      body.audioBase64 ? "مرفق تسجيل صوتي لصوت الجهاز أو الموتور — استمع لطبيعة الصوت وحلله." : "",
      "أرجع التشخيص الكامل بصيغة JSON المطابقة للمخطط المطلوب.",
    ]
      .filter(Boolean)
      .join("\n");

    parts.push({ text: promptLines });

    if (body.imageBase64 && body.imageMimeType) {
      parts.push({
        inlineData: {
          data: body.imageBase64,
          mimeType: body.imageMimeType,
        },
      });
    }

    if (body.audioBase64 && body.audioMimeType) {
      parts.push({
        inlineData: {
          data: body.audioBase64,
          mimeType: body.audioMimeType,
        },
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: DIAGNOSIS_SCHEMA,
        temperature: 0.3,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("لم يتم استلام رد من الذكاء الاصطناعي.");
    }

    const parsed = JSON.parse(rawText) as Omit<DiagnosisResult, "id" | "source" | "createdAt">;

    const result: DiagnosisResult = {
      ...parsed,
      id: `diag-${Date.now()}`,
      source: "gemini",
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ result, usedFallback: false });
  } catch (err) {
    console.error("Diagnose API error:", err);
    const message =
      err instanceof Error ? err.message : "حدث خطأ غير متوقع أثناء الاتصال بالذكاء الاصطناعي.";

    if (message.toLowerCase().includes("api key") || message.includes("401") || message.includes("403")) {
      return NextResponse.json(
        { error: "مفتاح Gemini API غير صحيح أو منتهي الصلاحية. تأكد منه في الإعدادات." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: `تعذر إتمام التحليل عبر Gemini: ${message}` },
      { status: 500 }
    );
  }
}
