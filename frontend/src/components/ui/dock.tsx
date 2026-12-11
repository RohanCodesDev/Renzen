'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { EASE_EDITORIAL } from '@/lib/motion';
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
  layoutIdPrefix?: string;
}

export default function Dock({
  items,
  className = '',
  activeValue,
  variant = 'paramanna',
  layoutIdPrefix,
}: DockProps) {
  const [internalActive, setInternalActive] = React.useState<string | null>(
    items[0]?.value ?? items[0]?.label ?? null
  );

  const currentActive = activeValue ?? internalActive;

  return (
    <div
      className={`${styles.dockOuter} ${variant === 'renzen' ? styles.dockRenzen : ''} ${className}`}
    >
      <div className={styles.dockBar} role="tablist" aria-label="Category filter">
        {items.map((item) => {
          const itemKey = item.value ?? item.label;
          const isActive = currentActive === itemKey;
          const IconComponent = item.icon;

          return (
            <div key={itemKey} className={styles.dockItemWrap}>
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={item.label}
                onClick={() => {
                  setInternalActive(itemKey);
                  item.onClick?.();
                }}
                className={`${styles.dockBtn} ${isActive ? styles.dockBtnActive : ''}`}
              >
                {isActive && (
                  <motion.span
                    layoutId={layoutIdPrefix ?? `activeFilter-${variant}`}
                    transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                    className={styles.activePillBg}
                  />
                )}

                {IconComponent ? (
                  <IconComponent
                    size={16}
                    strokeWidth={1.7}
                    className={`${styles.dockIcon} ${isActive ? styles.dockIconActive : ''}`}
                  />
                ) : null}
                <span className={styles.dockLabel}>{item.label}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
