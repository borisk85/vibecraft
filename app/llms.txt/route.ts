import { siteConfig } from "@/lib/metadata";
import { services } from "@/components/sections/Services";
import { servicePages } from "@/lib/services-pages";
import { SUPPORT_PLANS } from "@/lib/parse-smeta";
import { posts } from "@/lib/blog-posts";

/*
  llms.txt для ИИ-поисковиков. Собирается из тех же данных, что и сайт:
  отдельный файл в public с июня по декабрь 2026 разошелся с прайсом и услугами.
*/
export const dynamic = "force-static";

export function GET() {
  const base = siteConfig.url;
  const serviceLines = services.map((s) => {
    const page = servicePages.find((p) => p.serviceTitle === s.title);
    const name = page ? `[${s.title}](${base}/uslugi/${page.slug})` : s.title;
    return `- ${name}: ${s.price}, срок ${s.duration}. ${s.description}`;
  });
  const support = SUPPORT_PLANS.map((p) => `${p.name}: ${p.price}`).join("; ");
  const articles = posts
    .filter((p) => !p.hidden)
    .map((p) => `- [${p.title}](${base}/blog/${p.slug}): ${p.excerpt}`);

  const body = `# Vibecraft: ИИ-разработка и автоматизации в Казахстане

> Vibecraft делает ботов, ИИ-агентов, ИИ-сайты, автоматизации, MVP веб- и мобильных приложений для малого и среднего бизнеса в Казахстане. Работает один разработчик, Борис Комаров, Алматы. Срок проекта 1-2 недели, исходный код после сдачи остается у клиента.

## Услуги и цены

Цены указаны «от», в тенге. Точная сумма считается после разбора задачи.

${serviceLines.join("\n")}
- Поддержка готового проекта. ${support}

## Условия

- Оплата: 50% до начала работ, 50% после итогового демо перед сдачей
- Kaspi для частных клиентов, счет, акт и ЭСФ для ТОО
- 14 дней бесплатных правок после сдачи
- Публикация приложений в App Store и Google Play не входит

## Страницы

- [Главная](${base}): услуги, проекты, процесс работы, ответы на вопросы, форма заявки
- [Калькулятор стоимости](${base}/calculator): смета по описанию задачи обычным текстом
- [Блог](${base}/blog): статьи про ботов, ИИ, сайты и автоматизации для бизнеса в Казахстане

## Статьи

${articles.join("\n")}

## Контакты

- Telegram: ${siteConfig.contacts.telegram}
- Email: ${siteConfig.contacts.email}
- Город: ${siteConfig.location.city}, ${siteConfig.location.country}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
