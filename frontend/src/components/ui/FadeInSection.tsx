'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { EASE_EDITORIAL } from '@/lib/motion';

interface FadeInSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  x?: number;
}

/** Slow left-to-right directional veil fade-in triggered smoothly as sections enter view. */
export default function FadeInSection({
  children,
  className,
  delay = 0,
  x = -42,
}: FadeInSectionProps) {
  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        x,
        clipPath: 'inset(0 32% 0 0)',
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        clipPath: 'inset(0 0% 0 0)',
      }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 1.05,
        delay,
        ease: EASE_EDITORIAL,
      }}
    >
      {children}
    </motion.div>
  );
}
