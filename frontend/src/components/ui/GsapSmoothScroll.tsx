'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

function hasScrollableAncestor(el: HTMLElement | null): boolean {
  let node: HTMLElement | null = el;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2
    ) {
      return true;
    }
    node = node.parentElement;
  }
  return false;
}

function getTargetScrollTop(el: HTMLElement, offset = 84): number {
  const rect = el.getBoundingClientRect();
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  return Math.max(0, Math.min(maxScroll, rect.top + window.scrollY - offset));
}

export function gsapScrollToElement(el: HTMLElement, offset?: number) {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const resolvedOffset = offset ?? (window.innerWidth <= 900 ? 72 : 84);
  if (prefersReducedMotion) {
    el.scrollIntoView({ behavior: 'auto', block: 'start' });
    return;
  }
  const destY = getTargetScrollTop(el, resolvedOffset);
  gsap.to(window, {
    duration: 1.35,
    ease: 'power3.out',
    scrollTo: { y: destY, autoKill: true },
    onUpdate: () => ScrollTrigger.update(),
  });
}

/**
 * GSAP ticker + ScrollToPlugin smooth slow scrolling controller.
 * Preserves position:sticky navbars, Framer Motion useScroll, and native touch momentum
 * while giving desktop wheel and anchor links an unhurried, editorial glide.
 */
export default function GsapSmoothScroll() {
  const router = useRouter();

  useEffect(() => {
    if (router.pathname.startsWith('/admin')) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;

    // Prevent CSS scroll-behavior from fighting GSAP per-frame scroll updates
    html.style.scrollBehavior = 'auto';

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let lastWrittenY = window.scrollY;
    let isSettled = true;
    let isProgrammaticTween = false;
    let activeTween: gsap.core.Tween | null = null;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const normalizeWheelDelta = (e: WheelEvent): number => {
      if (e.deltaMode === 1) return e.deltaY * 32;
      if (e.deltaMode === 2) return e.deltaY * window.innerHeight * 0.85;
      return e.deltaY;
    };

    const stopActiveTween = () => {
      if (activeTween) {
        activeTween.kill();
        activeTween = null;
        isProgrammaticTween = false;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!isFinePointer || e.ctrlKey || e.metaKey) return;
      if (hasScrollableAncestor(e.target as HTMLElement | null)) return;

      e.preventDefault();
      stopActiveTween();

      const maxScroll = getMaxScroll();
      const step = normalizeWheelDelta(e) * 0.78;
      if (isSettled) {
        currentY = window.scrollY;
        targetY = currentY;
      }
      targetY = Math.max(0, Math.min(maxScroll, targetY + step));
      isSettled = false;
    };

    const onNativeScroll = () => {
      if (isProgrammaticTween) return;
      // Only treat scroll as external (scrollbar drag, PageDown, keyboard) if position differs from last GSAP write
      if (!isSettled && Math.abs(window.scrollY - lastWrittenY) <= 2.5) {
        return;
      }
      currentY = window.scrollY;
      targetY = window.scrollY;
      lastWrittenY = window.scrollY;
      isSettled = true;
    };

    const onResize = () => {
      const maxScroll = getMaxScroll();
      targetY = Math.min(targetY, maxScroll);
      currentY = Math.min(currentY, maxScroll);
      ScrollTrigger.refresh();
    };

    const tick = (_time: number, deltaTime: number) => {
      if (isProgrammaticTween) {
        ScrollTrigger.update();
        return;
      }
      if (isSettled) return;

      const maxScroll = getMaxScroll();
      if (targetY > maxScroll) targetY = maxScroll;

      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.45) {
        currentY = targetY;
        lastWrittenY = currentY;
        window.scrollTo(0, currentY);
        ScrollTrigger.update();
        isSettled = true;
        return;
      }

      // Weighted slow inertial curve (~5.2 damping constant for unhurried editorial glide)
      const dtSeconds = Math.min(0.05, Math.max(0.001, deltaTime / 1000));
      const lerpAlpha = 1 - Math.exp(-5.2 * dtSeconds);
      currentY += diff * lerpAlpha;
      lastWrittenY = currentY;

      window.scrollTo(0, currentY);
      ScrollTrigger.update();
    };

    const scrollSmoothToElement = (el: HTMLElement) => {
      stopActiveTween();
      const offset = window.innerWidth <= 900 ? 72 : 84;
      const destY = getTargetScrollTop(el, offset);
      const scrollProxy = { y: window.scrollY };
      isProgrammaticTween = true;
      isSettled = true;

      activeTween = gsap.to(scrollProxy, {
        y: destY,
        duration: 1.35,
        ease: 'power3.out',
        onUpdate: () => {
          currentY = scrollProxy.y;
          targetY = scrollProxy.y;
          lastWrittenY = scrollProxy.y;
          window.scrollTo(0, scrollProxy.y);
          ScrollTrigger.update();
        },
        onComplete: () => {
          currentY = destY;
          targetY = destY;
          lastWrittenY = destY;
          isProgrammaticTween = false;
          activeTween = null;
        },
      });
    };

    const onAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || !href.includes('#')) return;

      const [rawPath, hashId] = href.split('#');
      if (!hashId) return;

      const samePage =
        rawPath === '' ||
        rawPath === router.pathname ||
        rawPath === window.location.pathname;
      if (!samePage) return;

      const targetEl = document.getElementById(hashId);
      if (!targetEl) return;

      e.preventDefault();
      if (window.location.hash !== `#${hashId}`) {
        window.history.pushState(null, '', `#${hashId}`);
      }
      scrollSmoothToElement(targetEl);
    };

    gsap.ticker.add(tick);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('click', onAnchorClick);

    const onRouteDone = () => {
      stopActiveTween();
      currentY = window.scrollY;
      targetY = window.scrollY;
      lastWrittenY = window.scrollY;
      isSettled = true;
      setTimeout(() => ScrollTrigger.refresh(), 120);
    };
    router.events.on('routeChangeComplete', onRouteDone);

    return () => {
      stopActiveTween();
      gsap.ticker.remove(tick);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('click', onAnchorClick);
      router.events.off('routeChangeComplete', onRouteDone);
      html.style.scrollBehavior = prevScrollBehavior;
    };
  }, [router.pathname, router.events]);

  return null;
}
