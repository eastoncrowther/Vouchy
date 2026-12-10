import { StyleSheet, View } from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
} from 'react-native-reanimated';

import { DealImage } from '@/components/deals/DealImage';
import type { RemoteImage } from '@/data/models';
import { useTheme } from '@/theme';

export interface DealHeroProps {
  image: RemoteImage | null;
  scrollY: SharedValue<number>;
}

/**
 * Full-bleed hero photo. Scrolls with a gentle parallax (content below must be
 * opaque to cover it) and stretches on overscroll; static with Reduce Motion.
 * A top scrim keeps the header's back button legible on bright photos.
 */
export function DealHero({ image, scrollY }: DealHeroProps) {
  const { colors, sizes, motion } = useTheme();
  const reduceMotion = useReducedMotion();
  const height = sizes.hero.height;

  const animatedStyle = useAnimatedStyle(() => {
    if (reduceMotion) return {};
    const y = scrollY.get();
    if (y < 0) {
      // Grow from the top edge so the photo fills the overscroll gap.
      return { transform: [{ translateY: y / 2 }, { scale: 1 - y / height }] };
    }
    return { transform: [{ translateY: y * motion.parallax }] };
  });

  return (
    <View style={{ height }}>
      <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
        <DealImage image={image} priority="high" style={StyleSheet.absoluteFill} />
      </Animated.View>
      <View
        pointerEvents="none"
        style={[
          styles.scrim,
          {
            height: sizes.heroScrim,
            experimental_backgroundImage: `linear-gradient(to bottom, ${colors.imageScrim}, transparent)`,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { position: 'absolute', top: 0, left: 0, right: 0 },
});
