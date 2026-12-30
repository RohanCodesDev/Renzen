'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { EASE_EDITORIAL } from '@/lib/motion';

interface FadeInSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Smooth opacity fade-in triggered gently as sections enter view. */
export default function FadeInSection({
  children,
  className,
  delay = 0,
}: FadeInSectionProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.7,
        delay,
        ease: EASE_EDITORIAL,
      }}
    >
      {children}
    </motion.div>
  );
}
