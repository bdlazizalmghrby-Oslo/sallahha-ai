import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { DiagnosisResult, FollowUpRequestPayload } from "@/lib/types";

function buildOfflineFollowUpReply(diagnosis: DiagnosisResult, question: string): string {
  const q = question.toLowerCase();

  if (q.includes("سعر") || q.includes("تكلف") || q.includes("غالي") || q.includes("فلوس")) {
    return `بخصوص التكلفة لحالة "${diagnosis.title}":\n• النطاق العادل المتوقع في السوق هو: ${diagnosis.technicianShield.estimatedCostEgp}.\n• القطعة أو الإجراء الأساسي: ${diagnosis.technicianShield.probablePart}.\n• نصيحة: اطلب تسعير القطعة منفصلًا عن المصنعية، ولو الفني طلب حاجة من غير فحص فعلي انتبه لده.`;
  }

  if (q.includes("اتأكد") || q.includes("أعرف") || q.includes("فني") || q.includes("صنايعي")) {
    const firstQuestion = diagnosis.technicianShield.questionsToAsk[0] || "اطلب منه يوريك نتيجة الفحص الأول.";
    const redFlag = diagnosis.technicianShield.overchargeRedFlags[0] || "تغيير قطع كاملة بالتخمين.";
    return `عشان تتأكد قبل ما تغيّر أي قطعة:\n1. اسأل الفني: "${firstQuestion}"\n2. القطعة المحتملة هي: ${diagnosis.technicianShield.probablePart}.\n3. علامة تحذير مهمة: ${redFlag}`;
  }

  return `لو الخطوات المبدئية ما حلتش المشكلة في "${diagnosis.title}":\n• السبب الأقرب وقتها بيكون في (${diagnosis.technicianShield.probablePart}).\n• لو المشكلة فيها كهرباء أو ضغط مياه/زيت عالي، بلاش تفك أجزاء داخلية زيادة، والتكلفة العادلة المتوقعة عند الفني هي: ${diagnosis.technicianShield.estimatedCostEgp}.\n\n💡 لتفعيل إجابات ذكية مخصصة لأي سؤال تفصيلي، أضف مفتاح Gemini API المجاني من الإعدادات.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as FollowUpRequestPayload;
    const question = body.question?.trim();

    if (!question || !body.diagnosis) {
      return NextResponse.json({ error: "السؤال أو بيانات التشخيص غير مكتملة." }, { status: 400 });
    }

    const effectiveKey = body.apiKey?.trim() || process.env.GEMINI_API_KEY?.trim() || "";

    if (!effectiveKey) {
      return NextResponse.json({
        reply: buildOfflineFollowUpReply(body.diagnosis, question),
        source: "demo",
      });
    }

    const ai = new GoogleGenAI({ apiKey: effectiveKey });

    const contextSummary = [
      `العطل المشخص: ${body.diagnosis.title}`,
      body.diagnosis.detectedCodeOrSymbol ? `الكود/العلامة: ${body.diagnosis.detectedCodeOrSymbol}` : "",
      `درجة الخطورة: ${body.diagnosis.severityLabel}`,
      `الملخص: ${body.diagnosis.summary}`,
      `الأسباب المحتملة: ${body.diagnosis.possibleCauses.join(" | ")}`,
      `القطعة المحتملة: ${body.diagnosis.technicianShield.probablePart}`,
      `التكلفة العادلة: ${body.diagnosis.technicianShield.estimatedCostEgp}`,
    ]
      .filter(Boolean)
      .join("\n");

    const historyText = (body.messages || [])
      .slice(-6)
      .map((m) => `${m.role === "user" ? "المستخدم" : "المساعد"}: ${m.text}`)
      .join("\n");

    const prompt = `سياق التشخيص الحالي:\n${contextSummary}\n\n${
      historyText ? `المحادثة السابقة:\n${historyText}\n\n` : ""
    }سؤال المستخدم الجديد: ${question}\n\nأجب باختصار ووضوح باللغة العربية السلسة مع مراعاة الأمان أولًا.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction:
          "أنت المساعد الفني في تطبيق صلّحها AI. تجيب عن أسئلة المتابعة بعد التشخيص بإجابات عملية قصيرة ومنظمة، مع وضع سلامة المستخدم وحمايته من الاستغلال في المقام الأول.",
        temperature: 0.4,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      throw new Error("لم يصل رد من النموذج.");
    }

    return NextResponse.json({ reply, source: "gemini" });
  } catch (err) {
    console.error("Follow-up API error:", err);
    const message = err instanceof Error ? err.message : "حدث خطأ أثناء الرد على سؤالك.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
