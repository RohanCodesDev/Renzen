export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const SPRING_DEPTH = {
  stiffness: 190,
  damping: 26,
  mass: 0.85,
} as const;

export const TRANSITION_EDITORIAL = {
  duration: 0.65,
  ease: EASE_EDITORIAL,
} as const;

export const TRANSITION_VEIL = {
  duration: 0.72,
  ease: EASE_EDITORIAL,
} as const;

export const TRANSITION_FILTER = {
  duration: 0.38,
  ease: EASE_EDITORIAL,
} as const;
