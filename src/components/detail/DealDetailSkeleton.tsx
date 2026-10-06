import { View } from 'react-native';

import { Skeleton } from '@/components/ui';
import { useTheme } from '@/theme';

/** Loading placeholder mirroring the detail layout: hero, heading and two sections. */
export function DealDetailSkeleton() {
  const { colors, spacing, sizes, radius } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Skeleton height={sizes.hero.height} borderRadius={0} />
      <View style={{ padding: spacing.lg, gap: spacing.md }}>
        <Skeleton width="25%" height={sizes.skeletonLine.md} borderRadius={radius.pill} />
        <Skeleton width="50%" height={sizes.skeletonLine.md} />
        <Skeleton width="85%" height={sizes.skeletonLine.lg} />
        <Skeleton width="70%" height={sizes.skeletonLine.lg} />
        <Skeleton height={sizes.skeletonLine.sm} />
        <Skeleton width="80%" height={sizes.skeletonLine.sm} />
      </View>
    </View>
  );
}
