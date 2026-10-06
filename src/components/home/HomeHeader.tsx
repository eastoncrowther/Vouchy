import { StyleSheet, View } from 'react-native';

import { CategoryChipList } from '@/components/deals/CategoryChipList';
import { FeaturedCarousel } from '@/components/deals/FeaturedCarousel';
import { Icon, Text } from '@/components/primitives';
import { SearchBar, SectionHeader } from '@/components/ui';
import type { Category, CategoryFilter, DealWithBusiness } from '@/data/models';
import { useTheme } from '@/theme';

export interface HomeHeaderProps {
  locationName: string;
  categories: Category[] | undefined;
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  featuredDeals: DealWithBusiness[] | undefined;
  /** False when featured deals failed to load; the section is hidden. */
  showFeatured: boolean;
  onPressDeal: (deal: DealWithBusiness) => void;
  nearbyTitle: string;
}

/** Everything above the "Nearby deals" feed on Home. */
export function HomeHeader({
  locationName,
  categories,
  selectedCategory,
  onSelectCategory,
  featuredDeals,
  showFeatured,
  onPressDeal,
  nearbyTitle,
}: HomeHeaderProps) {
  const { spacing, sizes } = useTheme();
  return (
    <View style={{ gap: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.md }}>
      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
        <View style={[styles.row, { gap: spacing.xs }]}>
          <Icon name="nearMe" size={sizes.icon.sm} color="primaryText" />
          <Text variant="callout" color="textSecondary">
            Deals near {locationName}
          </Text>
        </View>
        <SearchBar />
      </View>

      <CategoryChipList
        categories={categories}
        selected={selectedCategory}
        onSelect={onSelectCategory}
      />

      {showFeatured ? (
        <View style={{ gap: spacing.sm }}>
          <SectionHeader title="Featured" subtitle="Hand-picked offers this week" />
          <FeaturedCarousel deals={featuredDeals} onPressDeal={onPressDeal} />
        </View>
      ) : null}

      <SectionHeader title={nearbyTitle} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
