import { Platform, type TextStyle } from 'react-native';

export type TextVariant =
  'largeTitle' | 'title' | 'headline' | 'body' | 'callout' | 'caption' | 'label' | 'badge';

type TypeStyle = Pick<TextStyle, 'fontSize' | 'lineHeight' | 'fontWeight' | 'letterSpacing'>;

/**
 * iOS follows the Human Interface Guidelines text styles (SF Pro);
 * Android follows the Material 3 type scale (Roboto). Both use the system font.
 */
const ios: Record<TextVariant, TypeStyle> = {
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: 0.37 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.26 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.43 },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400', letterSpacing: -0.43 },
  callout: { fontSize: 15, lineHeight: 20, fontWeight: '400', letterSpacing: -0.23 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0 },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600', letterSpacing: -0.23 },
  badge: { fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 0.2 },
};

const android: Record<TextVariant, TypeStyle> = {
  largeTitle: { fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: 0 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: 0 },
  headline: { fontSize: 16, lineHeight: 24, fontWeight: '600', letterSpacing: 0.15 },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400', letterSpacing: 0.5 },
  callout: { fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0.25 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0.4 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600', letterSpacing: 0.1 },
  badge: { fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 0.5 },
};

export const typography: Record<TextVariant, TypeStyle> = Platform.OS === 'ios' ? ios : android;
