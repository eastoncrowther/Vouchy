import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import { DealCard } from '@/components/deals/DealCard';
import { HomeHeader } from '@/components/home/HomeHeader';
import { NearbyListSeparator, NearbyListStatus } from '@/components/home/NearbyListStatus';
import type { CategoryFilter, DealWithBusiness } from '@/data/models';
import { useCategories, useDealsByCategory, useFeaturedDeals } from '@/hooks/useDeals';
import { useTheme } from '@/theme';
import { greeting } from '@/utils/formatters';

/** Placeholder until location services arrive in a later phase. */
const LOCATION_NAME = 'Willow Bend';

export default function HomeScreen() {
  const { colors, spacing } = useTheme();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [refreshing, setRefreshing] = useState(false);

  const categories = useCategories();
  const featured = useFeaturedDeals();
  const nearby = useDealsByCategory(category);

  // Hide the pull-to-refresh spinner once the feed has reloaded.
  if (refreshing && nearby.status !== 'loading') setRefreshing(false);

  const refresh = () => {
    setRefreshing(true);
    categories.reload();
    featured.reload();
    nearby.reload();
  };

  const openDeal = (deal: DealWithBusiness) =>
    router.push({ pathname: '/deal/[id]', params: { id: deal.id } });

  const selectedName =
    category === 'all' ? null : categories.data?.find((c) => c.id === category)?.name;

  return (
    <>
      <Stack.Screen options={{ title: greeting() }} />
      <FlatList
        data={nearby.data ?? []}
        keyExtractor={(deal) => deal.id}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: spacing.lg }}>
            <DealCard deal={item} onPress={openDeal} />
          </View>
        )}
        ItemSeparatorComponent={NearbyListSeparator}
        ListHeaderComponent={
          <HomeHeader
            locationName={LOCATION_NAME}
            // Without categories we still offer "All" rather than spinning forever.
            categories={categories.status === 'error' ? [] : categories.data}
            selectedCategory={category}
            onSelectCategory={setCategory}
            featuredDeals={featured.data}
            showFeatured={featured.status !== 'error'}
            onPressDeal={openDeal}
            nearbyTitle={selectedName ? `Nearby: ${selectedName}` : 'Nearby deals'}
          />
        }
        ListEmptyComponent={
          <NearbyListStatus
            status={nearby.status}
            onRetry={nearby.reload}
            onShowAll={() => setCategory('all')}
          />
        }
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primaryText}
            colors={[colors.primaryText]}
            progressBackgroundColor={colors.surfaceElevated}
          />
        }
      />
    </>
  );
}
