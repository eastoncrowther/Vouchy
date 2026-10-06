import { useHeaderHeight } from 'expo-router/react-navigation';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useTheme } from '@/theme';

/**
 * Drives a transparent header over a hero image that fades to a solid bar
 * once the hero scrolls away. `solid` flips the header tint and title.
 */
export function useCollapsingHeader() {
  const { sizes } = useTheme();
  const headerHeight = useHeaderHeight();
  const scrollY = useSharedValue(0);
  const [solid, setSolid] = useState(false);

  const fadeEnd = sizes.hero.height - headerHeight;
  const fadeStart = fadeEnd - sizes.headerFadeDistance;

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });

  const progress = useDerivedValue(() =>
    interpolate(scrollY.get(), [fadeStart, fadeEnd], [0, 1], Extrapolation.CLAMP),
  );

  useAnimatedReaction(
    () => progress.get() > 0.5,
    (isSolid, wasSolid) => {
      if (isSolid !== wasSolid) scheduleOnRN(setSolid, isSolid);
    },
  );

  return { scrollY, onScroll, progress, solid };
}

/** Header background that fades in with `progress` (0 → 1). */
export function CollapsingHeaderBackground({ progress }: { progress: SharedValue<number> }) {
  const { colors, sizes } = useTheme();
  const animatedStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: colors.background,
          borderBottomWidth: sizes.hairline,
          borderBottomColor: colors.border,
        },
        animatedStyle,
      ]}
    />
  );
}
