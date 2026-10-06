import { FlatList, View } from 'react-native';

import type { DealWithBusiness } from '@/data/models';
import { useTheme } from '@/theme';

import { DealCard } from './DealCard';
import { DealCardSkeleton } from './DealCardSkeleton';

const SKELETON_COUNT = 2;

export interface FeaturedCarouselProps {
  deals: DealWithBusiness[] | undefined;
  onPressDeal: (deal: DealWithBusiness) => void;
}

/** Snapping horizontal carousel of large deal cards. */
export function FeaturedCarousel({ deals, onPressDeal }: FeaturedCarouselProps) {
  const { spacing, sizes } = useTheme();
  const itemSpan = sizes.featuredCard.width + spacing.md;
  // Vertical padding keeps card shadows from being clipped by the scroll view.
  const contentStyle = {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  };

  if (!deals) {
    return (
      <View style={[{ flexDirection: 'row' }, contentStyle]}>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <DealCardSkeleton key={index} variant="featured" />
        ))}
      </View>
    );
  }

  return (
    <FlatList
      horizontal
      data={deals}
      keyExtractor={(deal) => deal.id}
      renderItem={({ item }) => <DealCard deal={item} variant="featured" onPress={onPressDeal} />}
      getItemLayout={(_, index) => ({
        length: itemSpan,
        offset: spacing.lg + itemSpan * index,
        index,
      })}
      snapToInterval={itemSpan}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={contentStyle}
      accessibilityLabel="Featured deals"
    />
  );
}
