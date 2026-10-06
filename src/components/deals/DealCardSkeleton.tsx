import { StyleSheet, View } from 'react-native';

import { Card, Skeleton } from '@/components/ui';
import { useTheme } from '@/theme';

export interface DealCardSkeletonProps {
  variant?: 'featured' | 'list';
}

/** Loading placeholder matching `DealCard`'s footprint to avoid layout shift. */
export function DealCardSkeleton({ variant = 'list' }: DealCardSkeletonProps) {
  const { spacing, radius, sizes } = useTheme();
  const lines = (
    <>
      <Skeleton width="30%" height={sizes.skeletonLine.md} borderRadius={radius.pill} />
      <Skeleton width="90%" height={sizes.skeletonLine.lg} />
      <Skeleton width="60%" height={sizes.skeletonLine.sm} />
      <Skeleton width="45%" height={sizes.skeletonLine.sm} />
    </>
  );

  if (variant === 'featured') {
    return (
      <Card style={{ width: sizes.featuredCard.width }} elevation="sm">
        <Skeleton height={sizes.featuredCard.imageHeight} borderRadius={0} />
        <View style={{ padding: spacing.lg, gap: spacing.sm }}>{lines}</View>
      </Card>
    );
  }

  return (
    <Card elevation="sm" contentStyle={[styles.row, { padding: spacing.md, gap: spacing.md }]}>
      <Skeleton
        width={sizes.listCard.thumbnail}
        height={sizes.listCard.thumbnail}
        borderRadius={radius.md}
      />
      <View style={[styles.flex, { gap: spacing.sm }]}>{lines}</View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
});
