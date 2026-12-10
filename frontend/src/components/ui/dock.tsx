'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import styles from './Dock.module.css';

export interface DockItem {
  icon?: React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;
  label: string;
  value?: string;
  onClick?: () => void;
}

interface DockProps {
  className?: string;
  items: DockItem[];
  activeValue?: string;
  variant?: 'paramanna' | 'renzen';
}

export default function Dock({
  items,
  className = '',
  activeValue,
  variant = 'paramanna',
}: DockProps) {
  const [internalActive, setInternalActive] = React.useState<string | null>(
    items[0]?.value ?? items[0]?.label ?? null
  );
  const [hovered, setHovered] = React.useState<number | null>(null);

  const currentActive = activeValue ?? internalActive;

  return (
    <div
      className={`${styles.dockOuter} ${variant === 'renzen' ? styles.dockRenzen : ''} ${className}`}
    >
      <motion.div
        animate={{ y: [0, -1.5, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className={styles.dockBar}
      >
        {items.map((item, i) => {
          const itemKey = item.value ?? item.label;
          const isActive = currentActive === itemKey;
          const isHovered = hovered === i;
          const IconComponent = item.icon;

          return (
            <motion.div
              key={itemKey}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              animate={{
                scale: isHovered ? 1.05 : 1,
                y: isHovered ? -1.5 : 0,
              }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className={styles.dockItemWrap}
            >
              <button
                type="button"
                aria-label={item.label}
                aria-pressed={isActive}
                onClick={() => {
                  setInternalActive(itemKey);
                  item.onClick?.();
                }}
                className={`${styles.dockBtn} ${isHovered ? styles.dockBtnHovered : ''} ${
                  isActive ? styles.dockBtnActive : ''
                }`}
              >
                {IconComponent ? (
                  <IconComponent
                    size={16}
                    strokeWidth={1.7}
                    className={`${styles.dockIcon} ${isActive ? styles.dockIconActive : ''}`}
                  />
                ) : null}
                <span className={styles.dockLabel}>{item.label}</span>

                {isHovered && (
                  <motion.span
                    layoutId={`dockGlow-${variant}`}
                    className={styles.glowRing}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                )}
              </button>

              {isActive && (
                <motion.div layoutId={`dockDot-${variant}`} className={styles.activeDot} />
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
