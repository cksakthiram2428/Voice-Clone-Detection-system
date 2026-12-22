/**
 * Unified VoxShield Motion System
 * GPU-friendly transform/opacity choreography with consistent easing and timing.
 */

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT_SMOOTH: [number, number, number, number] = [0.4, 0, 0.2, 1];

export const DURATION = {
  fast: 0.16,
  base: 0.24,
  page: 0.28,
  chart: 0.52
} as const;

export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.85
};

export const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: DURATION.page, ease: EASE_OUT_EXPO }
};

export const STAGGER_CONTAINER = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02
    }
  }
};

export const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: EASE_OUT_EXPO }
  }
};
