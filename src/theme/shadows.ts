import { Platform, type ViewStyle } from 'react-native';

import { type ColorScheme, palettes } from './colors';

export type ShadowLevel = 'none' | 'sm' | 'md' | 'lg';
type ShadowStyle = Pick<
  ViewStyle,
  'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'elevation'
>;

const iosLevels: Record<ShadowLevel, Omit<ShadowStyle, 'shadowColor' | 'elevation'>> = {
  none: { shadowOpacity: 0, shadowRadius: 0, shadowOffset: { width: 0, height: 0 } },
  sm: { shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  md: { shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  lg: { shadowOpacity: 0.12, shadowRadius: 24, shadowOffset: { width: 0, height: 8 } },
};

/** Material elevation levels (dp). */
const androidLevels: Record<ShadowLevel, number> = { none: 0, sm: 1, md: 3, lg: 6 };

/**
 * Platform-appropriate elevation: soft layered shadows on iOS, Material
 * `elevation` on Android. Dark mode relies on surface color + borders instead,
 * since shadows read poorly on dark backgrounds.
 */
export function createShadows(scheme: ColorScheme): Record<ShadowLevel, ShadowStyle> {
  const shadowColor = palettes[scheme].shadow;
  const build = (level: ShadowLevel): ShadowStyle => {
    if (scheme === 'dark') return { elevation: 0, shadowOpacity: 0 };
    return Platform.OS === 'ios'
      ? { shadowColor, ...iosLevels[level] }
      : { shadowColor, elevation: androidLevels[level] };
  };
  return { none: build('none'), sm: build('sm'), md: build('md'), lg: build('lg') };
}
