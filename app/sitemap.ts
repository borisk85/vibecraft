import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/metadata";
import { servicePages } from "@/lib/services-pages";
import { posts } from "@/lib/blog-posts";
import { postModified } from "@/lib/blog-date";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const visible = posts.filter((p) => !p.hidden);
  // Дата страниц услуг меняется руками вместе с ценами и текстом. Время сборки
  // сюда не ставить: при каждом деплое все страницы выглядели бы обновленными.
  const pagesUpdated = siteConfig.pagesUpdated;
  const blogUpdated = visible
    .map((p) => postModified(p) ?? "")
    .sort()
    .at(-1);

  return [
    {
      url: base,
      lastModified: pagesUpdated,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...servicePages.map((p) => ({
      url: `${base}/uslugi/${p.slug}`,
      lastModified: pagesUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    {
      url: `${base}/calculator`,
      lastModified: pagesUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${base}/blog`,
      lastModified: blogUpdated || pagesUpdated,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    // Сами статьи. Без них в карте сайта Google находит их только по внутренним
    // ссылкам, а проверка метаданных (она берет адреса из sitemap) статьи вообще
    // не видела (22.07: 8 адресов на сайт с блогом).
    ...visible.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: postModified(p),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
