import { type ColorScheme, type Palette, palettes } from './colors';
import { maxFontScale, motion, opacity, radius, sizes, spacing } from './metrics';
import { createShadows } from './shadows';
import { typography } from './typography';

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
  spacing: typeof spacing;
  radius: typeof radius;
  sizes: typeof sizes;
  opacity: typeof opacity;
  motion: typeof motion;
  maxFontScale: typeof maxFontScale;
  typography: typeof typography;
  shadows: ReturnType<typeof createShadows>;
}

function createTheme(scheme: ColorScheme): Theme {
  return {
    scheme,
    colors: palettes[scheme],
    spacing,
    radius,
    sizes,
    opacity,
    motion,
    maxFontScale,
    typography,
    shadows: createShadows(scheme),
  };
}

export const themes: Record<ColorScheme, Theme> = {
  light: createTheme('light'),
  dark: createTheme('dark'),
};
