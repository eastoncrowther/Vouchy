import { ActivityIndicator, StyleSheet, View } from 'react-native';

import {
  Icon,
  type IconName,
  PressableFeedback,
  Text,
  type TextColor,
} from '@/components/primitives';
import { type Palette, useTheme } from '@/theme';
import type { HapticKind } from '@/utils/haptics';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  /** Extra context for screen readers, e.g. "Redeem 2-for-1 tacos". */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  haptic?: HapticKind;
}

const variantColors: Record<
  ButtonVariant,
  { background: keyof Palette | null; foreground: TextColor }
> = {
  primary: { background: 'primary', foreground: 'onPrimary' },
  secondary: { background: 'primaryTint', foreground: 'primaryText' },
  ghost: { background: null, foreground: 'primaryText' },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  haptic = 'light',
}: ButtonProps) {
  const { colors, spacing, radius, sizes, opacity } = useTheme();
  const { background, foreground } = variantColors[variant];
  const inactive = disabled || loading;

  return (
    <PressableFeedback
      onPress={onPress}
      disabled={inactive}
      haptic={haptic}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={[
        styles.base,
        {
          minHeight: size === 'lg' ? sizes.control.lg : sizes.control.md,
          paddingHorizontal: size === 'lg' ? spacing.xxl : spacing.xl,
          borderRadius: radius.pill,
          backgroundColor: background ? colors[background] : undefined,
          opacity: disabled ? opacity.disabled : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
      ]}
    >
      <View style={[styles.content, { gap: spacing.sm }]}>
        {loading ? (
          <ActivityIndicator color={colors[foreground]} accessibilityElementsHidden />
        ) : (
          <>
            {icon ? <Icon name={icon} size={sizes.icon.md} color={foreground} /> : null}
            <Text variant="label" color={foreground} numberOfLines={1}>
              {title}
            </Text>
          </>
        )}
      </View>
    </PressableFeedback>
  );
}

const styles = StyleSheet.create({
  base: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
