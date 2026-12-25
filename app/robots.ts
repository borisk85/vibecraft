import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/metadata";

// Служебные зоны закрыты всем. ИИ-краулеры перечислены поименно и открыты:
// через них сайт попадает в ответы ChatGPT, Claude, Perplexity и Google.
const PRIVATE = ["/api/", "/admin", "/login", "/auth/"];

const CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "YandexBot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: CRAWLERS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
