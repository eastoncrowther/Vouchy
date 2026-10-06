/**
 * Color tokens. Every text/background pairing used in the app is listed in
 * `contrastPairs` below and verified against WCAG AA by `npm run check:contrast`.
 *
 * Note: the brand green (`primary`) is a *fill* color. It does not meet AA as
 * text on white, so green text and icons use `primaryText` instead.
 */
export type ColorScheme = 'light' | 'dark';

export interface Palette {
  /** App background behind everything. */
  background: string;
  /** Subtle grouped surface: search field, unselected chips, sections. */
  surface: string;
  /** Raised surface: cards, sheets. */
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  border: string;
  /** Brand fill: primary buttons, selected chips. */
  primary: string;
  /** Pressed state for brand fills. */
  primaryPressed: string;
  /** Soft brand background: badges, info panels. */
  primaryTint: string;
  /** Brand-colored text/icons on background, surface or tint. */
  primaryText: string;
  /** Text/icons placed on `primary` or `primaryPressed`. */
  onPrimary: string;
  /** Secondary highlight for "Free" style badges. */
  accentTint: string;
  accentText: string;
  skeleton: string;
  /** Foreground drawn on top of photos (header icons over the hero). */
  onImage: string;
  /** Gradient scrim behind `onImage` content. */
  imageScrim: string;
  ripple: string;
  shadow: string;
}

const brand = {
  green500: '#3DBE7A',
  green600: '#2A9A5E',
  green700: '#1E7A48',
  green950: '#04220F',
  green50: '#E8F7EF',
} as const;

export const palettes: Record<ColorScheme, Palette> = {
  light: {
    background: '#FFFFFF',
    surface: '#F7F8F7',
    surfaceElevated: '#FFFFFF',
    text: '#111827',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    primary: brand.green500,
    primaryPressed: brand.green600,
    primaryTint: brand.green50,
    primaryText: brand.green700,
    onPrimary: brand.green950,
    accentTint: '#FEF3C7',
    accentText: '#92400E',
    skeleton: '#ECEFEC',
    onImage: '#FFFFFF',
    imageScrim: 'rgba(0, 0, 0, 0.45)',
    ripple: 'rgba(17, 24, 39, 0.12)',
    shadow: '#0B1F14',
  },
  dark: {
    background: '#0B0F0D',
    surface: '#151A17',
    surfaceElevated: '#1C2320',
    text: '#F3F4F6',
    textSecondary: '#9CA3AF',
    border: '#2A322E',
    primary: '#4ED38B',
    primaryPressed: brand.green500,
    primaryTint: '#173323',
    primaryText: '#6EE7A8',
    onPrimary: brand.green950,
    accentTint: '#3A2E12',
    accentText: '#FCD34D',
    skeleton: '#232A26',
    onImage: '#FFFFFF',
    imageScrim: 'rgba(0, 0, 0, 0.55)',
    ripple: 'rgba(243, 244, 246, 0.16)',
    shadow: '#000000',
  },
};

type PaletteKey = keyof Palette;

/** Foreground/background combinations that appear in the UI. */
export const contrastPairs: readonly (readonly [fg: PaletteKey, bg: PaletteKey])[] = [
  ['text', 'background'],
  ['text', 'surface'],
  ['text', 'surfaceElevated'],
  ['text', 'primaryTint'],
  ['textSecondary', 'background'],
  ['textSecondary', 'surface'],
  ['textSecondary', 'surfaceElevated'],
  ['primaryText', 'background'],
  ['primaryText', 'surface'],
  ['primaryText', 'surfaceElevated'],
  ['primaryText', 'primaryTint'],
  ['onPrimary', 'primary'],
  ['onPrimary', 'primaryPressed'],
  ['accentText', 'accentTint'],
];
