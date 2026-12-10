'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { EASE_EDITORIAL } from '@/lib/motion';

interface FadeInSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export default function FadeInSection({
  children,
  className,
  delay = 0,
  y = 18,
}: FadeInSectionProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.55,
        delay,
        ease: EASE_EDITORIAL,
      }}
    >
      {children}
    </motion.div>
  );
}
