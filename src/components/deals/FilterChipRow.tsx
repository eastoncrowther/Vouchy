import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { Skeleton } from '@/components/ui';
import { useTheme } from '@/theme';

const SKELETON_CHIP_COUNT = 4;
const SKELETON_CHIP_WIDTH = 96;

export interface FilterChipRowProps {
  /** Shows placeholder chips instead of `children`. */
  loading?: boolean;
  children: ReactNode;
}

/**
 * Horizontally scrolling row of filter chips.
 * A ScrollView is right here: the rows are short and fixed, so virtualization adds nothing.
 */
export function FilterChipRow({ loading = false, children }: FilterChipRowProps) {
  const { spacing, radius, sizes } = useTheme();
  const contentStyle = { paddingHorizontal: spacing.lg, gap: spacing.sm };

  if (loading) {
    return (
      <View style={[{ flexDirection: 'row' }, contentStyle]}>
        {Array.from({ length: SKELETON_CHIP_COUNT }, (_, index) => (
          <Skeleton
            key={index}
            width={SKELETON_CHIP_WIDTH}
            height={sizes.control.sm}
            borderRadius={radius.pill}
          />
        ))}
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={contentStyle}
    >
      {children}
    </ScrollView>
  );
}
