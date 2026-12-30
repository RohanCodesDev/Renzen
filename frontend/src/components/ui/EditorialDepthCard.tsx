'use client';

import { useEffect, useRef, type ReactNode } from 'react';

interface EditorialDepthCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  maxTilt?: number;
}

/**
 * High-FPS CSS-variable driven 3D depth tilt + studio light sheen.
 * Runs zero continuous animation loops or Framer springs on idle cards,
 * updates only on active fine-pointer mouse hover throttled by requestAnimationFrame.
 */
export default function EditorialDepthCard({
  children,
  className,
  glowColor = 'rgba(255, 232, 184, 0.24)',
  maxTilt = 3,
}: EditorialDepthCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const pendingCoordsRef = useRef<{ rx: number; ry: number; gx: number; gy: number } | null>(null);
  const isTouchOrReducedRef = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = !window.matchMedia('(pointer: fine)').matches;
    isTouchOrReducedRef.current = reduced || coarse;
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const flushStyles = () => {
    rafRef.current = null;
    const el = cardRef.current;
    const coords = pendingCoordsRef.current;
    if (!el || !coords) return;
    el.style.setProperty('--rx', `${coords.rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${coords.ry.toFixed(2)}deg`);
    el.style.setProperty('--gx', `${coords.gx.toFixed(1)}%`);
    el.style.setProperty('--gy', `${coords.gy.toFixed(1)}%`);
    el.style.setProperty('--go', '1');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isTouchOrReducedRef.current || e.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    pendingCoordsRef.current = {
      rx: -ny * (maxTilt * 2),
      ry: nx * (maxTilt * 2),
      gx: 15 + (nx + 0.5) * 70,
      gy: 15 + (ny + 0.5) * 70,
    };

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(flushStyles);
    }
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingCoordsRef.current = null;
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--go', '0');
  };

  return (
    <div
      ref={cardRef}
      className={className ? `editorial-depth-card ${className}` : 'editorial-depth-card'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ '--editorial-glow': glowColor } as React.CSSProperties}
    >
      {children}
      <div aria-hidden="true" className="editorial-depth-sheen" />
    </div>
  );
}
