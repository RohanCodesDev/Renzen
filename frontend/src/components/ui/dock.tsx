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
  const [hovered, setHovered] = React.useState<number | null>(null);
  const [attractOffset, setAttractOffset] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const currentActive = activeValue ?? internalActive;
  const baseLayoutId = layoutIdPrefix ?? `activeFilter-${variant}`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, idx: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setHovered(idx);
    setAttractOffset({
      x: Math.max(-1, Math.min(1, relX)) * 3,
      y: Math.max(-1, Math.min(1, relY)) * 2 - 1.5,
    });
  };

  return (
    <div
      className={`${styles.dockOuter} ${variant === 'renzen' ? styles.dockRenzen : ''} ${className}`}
    >
      <motion.div
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className={styles.dockBar}
        role="tablist"
        aria-label="Category filter"
        onMouseLeave={() => {
          setHovered(null);
          setAttractOffset({ x: 0, y: 0 });
        }}
      >
        {items.map((item, idx) => {
          const itemKey = item.value ?? item.label;
          const isActive = currentActive === itemKey;
          const isHovered = hovered === idx;
          const IconComponent = item.icon;

          return (
            <motion.div
              key={itemKey}
              onMouseEnter={(e) => handleMouseMove(e, idx)}
              onMouseMove={(e) => handleMouseMove(e, idx)}
              onMouseLeave={() => {
                setHovered(null);
                setAttractOffset({ x: 0, y: 0 });
              }}
              animate={{
                scale: isHovered ? 1.07 : 1,
                x: isHovered ? attractOffset.x : 0,
                y: isHovered ? attractOffset.y : 0,
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 20, mass: 0.8 }}
              className={styles.dockItemWrap}
            >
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
                {isHovered && !isActive && (
                  <motion.span
                    layoutId={`${baseLayoutId}-hover`}
                    transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                    className={styles.hoverPillBg}
                  />
                )}

                {isActive && (
                  <motion.span
                    layoutId={baseLayoutId}
                    transition={{
                      layout: { type: 'spring', stiffness: 140, damping: 24, mass: 1.15 },
                    }}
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
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
