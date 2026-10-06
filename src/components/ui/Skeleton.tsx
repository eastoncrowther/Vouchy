import { useEffect } from 'react';
import { type DimensionValue } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/theme';

export interface SkeletonProps {
  width?: DimensionValue;
  height: DimensionValue;
  /** Corner radius; defaults to `radius.sm`. */
  borderRadius?: number;
}

/** Pulsing placeholder block shown while content loads. Static with Reduce Motion. */
export function Skeleton({ width = '100%', height, borderRadius }: SkeletonProps) {
  const { colors, radius, motion, opacity } = useTheme();
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    pulse.set(
      withRepeat(
        withTiming(opacity.skeletonDim, {
          duration: motion.duration.slow,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(pulse);
  }, [pulse, reduceMotion, motion.duration.slow, opacity.skeletonDim]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: pulse.get() }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width,
          height,
          borderRadius: borderRadius ?? radius.sm,
          backgroundColor: colors.skeleton,
        },
        animatedStyle,
      ]}
    />
  );
}
