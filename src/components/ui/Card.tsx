import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { PressableFeedback, type PressableFeedbackProps } from '@/components/primitives';
import { type ShadowLevel, useTheme } from '@/theme';

export interface CardProps extends Omit<PressableFeedbackProps, 'style'> {
  /** Outer style: sizing, margins. */
  style?: StyleProp<ViewStyle>;
  /** Inner style: padding, layout of children. */
  contentStyle?: StyleProp<ViewStyle>;
  elevation?: ShadowLevel;
}

/**
 * Rounded, elevated surface. The shadow lives on an outer view and the clip
 * on an inner one so images get rounded corners without losing the iOS shadow.
 * Becomes pressable when `onPress` is provided.
 */
export function Card({
  style,
  contentStyle,
  elevation = 'md',
  onPress,
  children,
  ...pressableProps
}: CardProps) {
  const { colors, radius, shadows, sizes, scheme } = useTheme();
  const shape = { borderRadius: radius.lg };
  const outer = [
    shape,
    shadows[elevation],
    { backgroundColor: colors.surfaceElevated },
    scheme === 'dark' && { borderWidth: sizes.hairline, borderColor: colors.border },
    style,
  ];
  const inner = [shape, styles.clip, contentStyle];

  if (!onPress) {
    return (
      <View style={outer}>
        <View style={inner}>{children}</View>
      </View>
    );
  }

  return (
    <View style={outer}>
      <PressableFeedback onPress={onPress} style={inner} {...pressableProps}>
        {children}
      </PressableFeedback>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
