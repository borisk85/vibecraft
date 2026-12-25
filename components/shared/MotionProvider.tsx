"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";

/* Облегченный набор анимаций, без перетаскивания и layout. Компоненты берут motion
   из "framer-motion/m": обычный motion вернул бы всю библиотеку, strict роняет его
   с ошибкой. Набор грузится сразу: отложенный показывал второй блок с опозданием. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
