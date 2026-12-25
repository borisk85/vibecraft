import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { siteConfig } from "@/lib/metadata";
import { MotionProvider } from "@/components/shared/MotionProvider";
import { Analytics } from "@/components/shared/Analytics";
import { ChatWidgetMount } from "@/components/shared/ChatWidgetMount";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Clarity } from "@/components/shared/Clarity";

/* Свои файлы вместо next/font/google: латиница, русский и казахский в одном файле
   на шрифт, жирность 400-700, 2 файла и 71 КБ вместо 5 и 132 КБ. Google отдает
   знак ₸ в отдельном подмножестве на 82 КБ, у нас он внутри Inter.
   Знака нет в файле — рисуется системным шрифтом. Состав и сборка: app/fonts/README.md.
   swap обязателен: с optional кириллица не успевала и текст рисовался
   запасным Arial (фикс от 21.07). */
const inter = localFont({
  src: "./fonts/inter.woff2",
  variable: "--font-inter",
  weight: "400 700",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono.woff2",
  variable: "--font-jetbrains-mono",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.author, url: siteConfig.url }],
  creator: siteConfig.author,
  openGraph: {
    type: "website",
    locale: "ru_KZ",
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  alternates: {
    canonical: siteConfig.url,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    yandex: "9196b415f8ba7deb",
    google: "o0DZ87t1PIZRkKzVSbQTJaRuepF9OgzuNgc4Gnx2oYQ",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://vibecraft.kz/#website",
  url: "https://vibecraft.kz",
  name: "Vibecraft",
  description: siteConfig.description,
  inLanguage: "ru-KZ",
  publisher: { "@type": "Organization", name: "Vibecraft", url: "https://vibecraft.kz" },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // .trim() критично: значение env-переменной может прийти с переносом строки,
  // и тогда незакрытая строка в инлайн-скрипте роняет его («Invalid token»).
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();

  return (
    <html
      lang="ru"
      className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      </head>
      <body className="min-h-screen bg-background text-foreground font-sans">
        <MotionProvider>{children}</MotionProvider>
        <ChatWidgetMount />
        <Analytics />
        <VercelAnalytics />
        <SpeedInsights />
        {clarityId && <Clarity id={clarityId} />}
      </body>
    </html>
  );
}
