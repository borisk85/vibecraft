"use client";

import { useEffect } from "react";

/*
  Убирает хеш из URL, когда пользователь скроллит обратно к Hero.
  Без этого: кликнули по "Кейсы" → URL стал /#cases → проскроллили
  наверх → URL остался /#cases, хотя визуально юзер на главной.
  IntersectionObserver на #hero → replaceState без хеша, когда Hero
  виден >90% (юзер реально на самом верху). Порог именно 90%, а не 50%:
  при клике на близкую к верху секцию Hero еще оставался бы в кадре на
  50%, и ссылка на секцию мгновенно схлопывалась бы в чистый /. С 90%
  прямые якорные ссылки живут, а «грязь» при возврате наверх убирается.
*/
export function HashCleaner() {
  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    const target = window.location.hash.slice(1);
    if (!target) {
      window.scrollTo(0, 0);
    }

    // Прямая ссылка на раздел: основной шрифт меняет высоту текста выше, и страница
    // уезжала до 136px мимо. Доводим до раздела, если посетитель еще ничего не трогал.
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const release = () => {
      inputs.forEach((e) => window.removeEventListener(e, cancel));
    };
    let touched = false;
    function cancel() {
      touched = true;
      release();
    }
    if (target) {
      inputs.forEach((e) =>
        window.addEventListener(e, cancel, { passive: true }),
      );
      document.fonts.ready.then(() => {
        release();
        if (!touched) document.getElementById(target)?.scrollIntoView();
      });
    }

    const hero = document.getElementById("hero");
    if (!hero) return release;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && window.location.hash) {
            history.replaceState(
              null,
              "",
              window.location.pathname + window.location.search,
            );
          }
        }
      },
      { threshold: 0.9 },
    );

    observer.observe(hero);
    return () => {
      cancel();
      observer.disconnect();
    };
  }, []);

  return null;
}
