"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { theme } from "@/config/theme";

/** Tune section-to-section entrance motion in config/theme.ts. */
export function SectionStage({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 30 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: theme.motion.revealDuration, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
