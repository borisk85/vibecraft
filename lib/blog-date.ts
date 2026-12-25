import type { Post } from "@/lib/blog-posts";

/*
  Дата статьи хранится строкой по-русски («22 июля 2026»), так ее видит читатель.
  Поисковикам в sitemap и JSON-LD нужен ISO 8601: русскую строку они не разбирают.
*/
const MONTHS = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

export function toIsoDate(ruDate: string): string | undefined {
  const m = ruDate.trim().match(/^(\d{1,2})\s+([а-я]+)\s+(\d{4})$/i);
  if (!m) return undefined;
  const month = MONTHS.indexOf(m[2].toLowerCase());
  if (month < 0) return undefined;
  return `${m[3]}-${String(month + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}

/** Дата последней правки: updated, а если статью не меняли, дата публикации. */
export function postModified(post: Post): string | undefined {
  return toIsoDate(post.updated ?? post.date);
}
