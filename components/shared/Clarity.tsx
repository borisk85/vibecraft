"use client";

import { useEffect } from "react";

/*
  Microsoft Clarity. Грузится по первому действию посетителя (скролл, касание,
  клавиша, мышь) или через 10 секунд. Раньше стартовал сразу после загрузки и
  забирал около 240 мс главного потока на телефоне (Lighthouse 26.12.2026).
*/
export function Clarity({ id }: { id: string }) {
  useEffect(() => {
    const events = ["scroll", "pointerdown", "pointermove", "keydown"] as const;
    let done = false;
    const load = () => {
      if (done) return;
      done = true;
      cleanup();
      const w = window as unknown as {
        clarity?: ((...a: unknown[]) => void) & { q?: unknown[] };
      };
      if (!w.clarity) {
        const queue: ((...a: unknown[]) => void) & { q?: unknown[] } = (
          ...a: unknown[]
        ) => {
          (queue.q = queue.q || []).push(a);
        };
        w.clarity = queue;
      }
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.clarity.ms/tag/${id}`;
      document.head.appendChild(s);
    };
    const timer = window.setTimeout(load, 10000);
    const cleanup = () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, load));
    };
    events.forEach((e) =>
      window.addEventListener(e, load, { passive: true, once: true }),
    );
    return cleanup;
  }, [id]);

  return null;
}
