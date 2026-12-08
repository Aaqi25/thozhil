/**
 * THOZHIL Motion & Smooth Scroll Configuration
 * Lenis smooth-scroll settings and restrained transition curve/durations.
 */

export const MOTION_CONFIG = {
  lenis: {
    lerp: 0.24,
    duration: 0.55,
    smoothWheel: true,
    syncTouch: false,
    touchMultiplier: 1.5,
    wheelMultiplier: 1.0,
    infinite: false,
  },

  easing: {
    quintOut: [0.22, 1, 0.36, 1],
  },

  timing: {
    fast: 0.16,
    normal: 0.22,
    slow: 0.42,
    stagger: 0.05,
  },
};

export default MOTION_CONFIG;
