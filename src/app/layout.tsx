import type { Metadata, Viewport } from "next";
import { Cairo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "صلّحها AI | صوّر العطل واعرف الحل فورًا",
  description:
    "مساعدك الذكي لفحص أعطال الأجهزة المنزلية ولمبات تابلوه السيارة بالصورة أو الصوت مع خطوات الحل المنزلي وتقدير التكلفة العادلة.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "صلّحها AI",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0F172A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans selection:bg-amber-200 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
