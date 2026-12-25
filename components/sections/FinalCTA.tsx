"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import * as motion from "framer-motion/m";
import { ChevronDown } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { MotionSection } from "@/components/shared/MotionSection";
import { siteConfig } from "@/lib/metadata";
import { cn } from "@/lib/utils";

const projectTypes = [
  "Боты",
  "ИИ-агенты",
  "ИИ-сайты",
  "MVP веб-приложений",
  "MVP мобильных приложений",
  "Автоматизации",
  "Поддержка существующего проекта",
  "Другое",
];

const budgets = [
  "120 000 – 500 000 ₸",
  "500 000 – 1 200 000 ₸",
  "1 200 000 – 3 000 000 ₸",
  "от 3 000 000 ₸",
];

const supportBudgets = [
  "Почасовая поддержка: 13 000 ₸/час",
  "Базовый: 5 часов в месяц, 40 000 ₸",
  "Расширенный: 15 часов в месяц, 110 000 ₸",
];

const supportType = "Поддержка существующего проекта";

const sources = [
  "Google или поиск",
  "LinkedIn",
  "Instagram",
  "Рекомендация",
  "Другое",
];

export function FinalCTA() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [type, setType] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isSupport = type === supportType;
  const budgetOptions = isSupport ? supportBudgets : budgets;

  // Свои подсказки вместо браузерных: стандартный пузырь приходит на языке
  // браузера («Please fill out this field»), выглядит чужеродно на темной теме
  // и исчезает по клику. Поэтому форма с noValidate, а незаполненное поле
  // подсвечивается рамкой и подписью под ним.
  const requiredFields: Record<string, string> = {
    name: "Напишите, как к вам обращаться",
    contact: "Оставьте Telegram или email, иначе не смогу ответить",
    message: "Опишите задачу хотя бы в двух словах",
  };

  // Метки кампании и адрес, откуда пришел человек, видны только на входе:
  // до формы он доходит уже с чистым адресом. Запоминаем один раз за визит.
  useEffect(() => {
    try {
      if (sessionStorage.getItem("vc_visit")) return;
      const q = new URLSearchParams(window.location.search);
      const tags = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
        .map((k) => (q.get(k) ? k + "=" + q.get(k) : null))
        .filter(Boolean)
        .join(" ");
      sessionStorage.setItem(
        "vc_visit",
        JSON.stringify({
          tags,
          from: document.referrer || "",
          entry: window.location.pathname + window.location.search,
        }),
      );
    } catch {
      // приватный режим браузера: заявка уйдет без данных о визите
    }
  }, []);

  const clearError = (field: string) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    const found: Record<string, string> = {};
    for (const [field, text] of Object.entries(requiredFields)) {
      if (!String(data[field] ?? "").trim()) found[field] = text;
    }
    if (Object.keys(found).length) {
      setErrors(found);
      const first = form.elements.namedItem(
        Object.keys(found)[0],
      ) as HTMLElement | null;
      first?.focus();
      return;
    }

    setErrors({});
    setState("sending");

    try {
      let visit: Record<string, string> = {};
      try {
        visit = JSON.parse(sessionStorage.getItem("vc_visit") || "{}");
      } catch {
        visit = {};
      }
      const payload = {
        ...data,
        utm: visit.tags || "",
        referrer: visit.from || "",
        entry: visit.entry || "",
        page: window.location.pathname,
      };

      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Request failed");
      setState("sent");
      (e.target as HTMLFormElement).reset();
    } catch {
      setState("error");
    }
  };

  return (
    <MotionSection
      id="contact"
      className="relative overflow-hidden py-24 md:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow="Заявка"
          title="Опишите задачу, отвечу за 1–2 часа"
          description="Просмотрю ваш запрос и свяжусь с вами для уточнения деталей."
        />

        <div className="mx-auto mt-16 max-w-3xl rounded-3xl border border-border bg-card/60 p-8 backdrop-blur md:p-12">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field
                label="Имя"
                name="name"
                placeholder="Как к вам обращаться"
                required
                error={errors.name}
                onInput={() => clearError("name")}
              />
              <Field
                label="Telegram или email"
                name="contact"
                placeholder="@username или mail@example.kz"
                required
                error={errors.contact}
                onInput={() => clearError("contact")}
              />
            </div>

            <SelectField
              label="Тип проекта"
              name="type"
              options={projectTypes}
              value={type}
              onChange={setType}
            />
            <SelectField
              key={isSupport ? "support" : "default"}
              label={isSupport ? "Формат поддержки" : "Бюджет"}
              name="budget"
              options={budgetOptions}
            />
            <SelectField label="Как вы о нас узнали" name="source" options={sources} />

            <div className="flex flex-col gap-2">
              <label htmlFor="field-message" className="text-sm text-muted">
                Коротко о задаче
                <span className="text-accent-text"> *</span>
              </label>
              <textarea
                id="field-message"
                name="message"
                rows={4}
                onInput={() => clearError("message")}
                placeholder="Опишите задачу в нескольких предложениях"
                className={cn(
                  "resize-none rounded-lg border bg-background px-4 py-3 text-foreground placeholder:text-subtle focus:placeholder:text-transparent transition-colors duration-150 focus:outline-none focus-visible:outline-none",
                  errors.message
                    ? "border-error focus:border-error"
                    : "border-border focus:border-accent",
                )}
              />
              {errors.message ? (
                <p className="text-sm text-error">{errors.message}</p>
              ) : null}
            </div>

            <motion.button
              type="submit"
              disabled={state === "sending"}
              whileTap={{
                scale: 0.98,
                transition: { duration: 0.15, ease: "easeOut" },
              }}
              className={cn(
                "inline-flex h-12 items-center justify-center rounded-xl bg-gradient-accent px-6 text-base font-medium text-white shadow-[0_0_30px_-10px_rgb(139_92_246/0.5)] transition-shadow duration-200 hover:shadow-[0_0_40px_-8px_rgb(139_92_246/0.65)]",
                state === "sending" && "opacity-70",
              )}
            >
              {state === "sending" ? "Отправляю…" : "Отправить заявку"}
            </motion.button>

            {state === "sent" ? (
              <p className="text-center text-sm text-success">
                Спасибо. Отвечу в Telegram или на почту в ближайшее время.
              </p>
            ) : null}
            {state === "error" ? (
              <p className="text-center text-sm text-error">
                Не получилось отправить. Напишите напрямую в Telegram:{" "}
                <Link
                  href={siteConfig.contacts.telegram}
                  className="underline"
                >
                  {siteConfig.contacts.telegramHandle}
                </Link>
                .
              </p>
            ) : null}

            <p className="text-center text-sm text-muted">
              Не уверены в бюджете?{" "}
              Прикиньте стоимость в{" "}
              <Link
                href="/calculator"
                className="text-accent-text hover:underline"
              >
                калькуляторе
              </Link>{" "}
              за минуту.
            </p>
          </form>
        </div>
      </Container>
    </MotionSection>
  );
}

function Field({
  label,
  name,
  placeholder,
  required,
  error,
  onInput,
}: {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
  onInput?: () => void;
}) {
  const id = `field-${name}`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
        {required ? <span className="text-accent-text"> *</span> : null}
      </label>
      <input
        id={id}
        type="text"
        name={name}
        placeholder={placeholder}
        onInput={onInput}
        className={cn(
          "h-11 rounded-lg border bg-background px-4 text-foreground placeholder:text-subtle focus:placeholder:text-transparent transition-colors duration-150 focus:outline-none focus-visible:outline-none",
          error ? "border-error focus:border-error" : "border-border focus:border-accent",
        )}
      />
      {error ? <p className="text-sm text-error">{error}</p> : null}
    </div>
  );
}

function SelectField({
  label,
  name,
  options,
  value: controlledValue,
  onChange,
}: {
  label: string;
  name: string;
  options: string[];
  value?: string;
  onChange?: (value: string) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [innerValue, setInnerValue] = useState("");
  const value = controlledValue !== undefined ? controlledValue : innerValue;
  const setValue = (v: string) => {
    if (onChange) onChange(v);
    if (controlledValue === undefined) setInnerValue(v);
  };
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="flex flex-col gap-2">
      {/* htmlFor тут не ставим: клик по метке браузер переводил бы на кнопку
          и список открывался при клике мимо поля. Связь через aria-labelledby */}
      <span id={`${id}-label`} className="text-sm text-muted">
        {label}
      </span>
      <div ref={containerRef} className="relative">
        <button
          id={id}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label`}
          className="flex h-11 w-full items-center justify-between rounded-lg border border-border bg-background px-4 text-left text-foreground transition-colors duration-150 focus:border-accent focus:outline-none focus-visible:outline-none"
        >
          <span className={cn(value ? "text-foreground" : "text-subtle")}>
            {value || "Выберите"}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted transition-transform duration-150",
              open && "rotate-180",
            )}
          />
        </button>
        {open ? (
          <ul
            role="listbox"
            className="absolute left-0 right-0 top-full z-20 mt-2 max-h-60 overflow-auto rounded-lg border border-border bg-card py-1 shadow-lg shadow-black/40"
          >
            {options.map((opt) => (
              <li
                key={opt}
                role="option"
                aria-selected={value === opt}
                onClick={() => {
                  setValue(opt);
                  setOpen(false);
                }}
                className={cn(
                  "cursor-pointer px-4 py-2 text-sm transition-colors",
                  value === opt
                    ? "bg-surface text-foreground"
                    : "text-muted hover:bg-surface hover:text-foreground",
                )}
              >
                {opt}
              </li>
            ))}
          </ul>
        ) : null}
        <input type="hidden" name={name} value={value} />
      </div>
    </div>
  );
}
