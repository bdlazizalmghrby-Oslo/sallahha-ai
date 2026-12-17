import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "صلّحها AI - فحص الأعطال بالذكاء الاصطناعي",
    short_name: "صلّحها AI",
    description:
      "صوّر لمبة تابلوه العربية أو كود عطل الغسالة والتكييف أو سجّل صوت الموتور واعرف التشخيص والحل المنزلي والتكلفة العادلة في ثوانٍ.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#0F172A",
    dir: "rtl",
    lang: "ar",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
