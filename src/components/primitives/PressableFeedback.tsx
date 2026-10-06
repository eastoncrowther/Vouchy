import { Platform, Pressable } from 'react-native';

import { useTheme } from '@/theme';

import type { PressableFeedbackProps } from './PressableFeedback.types';

/** Android press feedback: a Material ripple drawn above the content. */
export function PressableFeedback({
  style,
  haptic: _haptic,
  borderlessRipple = false,
  ...rest
}: PressableFeedbackProps) {
  const { colors, opacity } = useTheme();
  return (
    <Pressable
      android_ripple={{ color: colors.ripple, borderless: borderlessRipple, foreground: true }}
      style={({ pressed }) => [
        style,
        // Ripples aren't drawn on web, so fall back to dimming there.
        Platform.OS === 'web' && pressed && { opacity: opacity.pressed },
      ]}
      {...rest}
    />
  );
}
