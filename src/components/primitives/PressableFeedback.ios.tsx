import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/theme';
import { triggerHaptic } from '@/utils/haptics';

import type { PressableFeedbackProps } from './PressableFeedback.types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * iOS press feedback: a subtle scale + dim (or dim only with Reduce Motion),
 * plus optional haptics.
 */
export function PressableFeedback({
  style,
  haptic,
  borderlessRipple: _borderlessRipple,
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  ...rest
}: PressableFeedbackProps) {
  const { motion, opacity } = useTheme();
  const reduceMotion = useReducedMotion();
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - pressed.get() * (1 - opacity.pressed),
    transform: [{ scale: reduceMotion ? 1 : 1 - pressed.get() * (1 - motion.pressScale) }],
  }));

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={(event) => {
        pressed.set(withTiming(1, { duration: motion.duration.fast }));
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        pressed.set(withTiming(0, { duration: motion.duration.normal }));
        onPressOut?.(event);
      }}
      onPress={(event) => {
        if (haptic) triggerHaptic(haptic);
        onPress?.(event);
      }}
      style={[style, animatedStyle]}
      {...rest}
    />
  );
}
