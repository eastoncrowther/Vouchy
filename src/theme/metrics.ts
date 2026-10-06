/** Spacing scale (pt). Use these for all padding, margins and gaps. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

/** Corner radius scale (pt). */
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/** Fixed component dimensions (pt). */
export const sizes = {
  /** Minimum interactive size (Apple HIG 44pt; Material asks for 48dp, met via hitSlop). */
  touchTarget: 44,
  icon: { sm: 16, md: 20, lg: 24, xl: 28, hero: 56 },
  control: { sm: 36, md: 48, lg: 56 },
  featuredCard: { width: 280, imageHeight: 168 },
  listCard: { thumbnail: 96 },
  hero: { height: 320 },
  emptyState: { iconContainer: 96, icon: 40, maxTextWidth: 300 },
  skeletonLine: { sm: 12, md: 16, lg: 22 },
  hairline: 1,
  /** Height of the top scrim gradient behind header buttons on the hero image. */
  heroScrim: 140,
  /** Scroll distance over which the detail header fades in. */
  headerFadeDistance: 60,
} as const;

export const opacity = {
  pressed: 0.7,
  disabled: 0.4,
  /** Lowest point of the skeleton pulse. */
  skeletonDim: 0.45,
} as const;

export const motion = {
  pressScale: 0.97,
  duration: { fast: 120, normal: 220, slow: 900 },
  /** Simulated network latency range for the mock repository (ms). */
  mockLatency: { min: 350, max: 750 },
} as const;

/** Cap on Dynamic Type / font scale for dense, fixed-height UI like chips and badges. */
export const maxFontScale = {
  compact: 1.3,
  default: 2,
} as const;
