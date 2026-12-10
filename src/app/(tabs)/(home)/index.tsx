import { router, Stack } from 'expo-router';
import { useState } from 'react';

import { DealFeed } from '@/components/deals/DealFeed';
import { HomeHeader } from '@/components/home/HomeHeader';
import type { CategoryFilter, DealWithBusiness } from '@/data/models';
import { useCategories, useDeals, useFeaturedDeals } from '@/hooks/useDeals';
import { useOfferFilters } from '@/hooks/useOfferFilters';
import { useSearchOrigin } from '@/state/SearchOriginProvider';
import { greeting } from '@/utils/formatters';

export default function HomeScreen() {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const offerFilters = useOfferFilters();
  const { offer, openNow } = offerFilters;

  const origin = useSearchOrigin();
  const categories = useCategories();
  const featured = useFeaturedDeals();
  const nearby = useDeals({ category, foodType: 'all', offer, openNow });

  const isFiltering = category !== 'all' || offerFilters.isActive;

  const refreshHeader = () => {
    origin.refresh();
    categories.reload();
    featured.reload();
  };

  const selectCategory = (next: CategoryFilter) => {
    if (next !== 'food') {
      setCategory(next);
      return;
    }
    // Food has its own types, so it opens a screen and takes the active offer filters along.
    router.push({
      pathname: '/food',
      params: { ...(offer && { offer }), ...(openNow && { openNow: 'true' }) },
    });
  };

  const showAll = () => {
    setCategory('all');
    offerFilters.clear();
  };

  const openDeal = (deal: DealWithBusiness) =>
    router.push({ pathname: '/deal/[id]', params: { id: deal.id } });

  const selectedName =
    category === 'all' ? null : categories.data?.find((c) => c.id === category)?.name;

  return (
    <>
      <Stack.Screen options={{ title: greeting() }} />
      <DealFeed
        deals={nearby}
        onPressDeal={openDeal}
        onRefresh={refreshHeader}
        showAllLabel="Show all deals"
        onShowAll={showAll}
        header={
          <HomeHeader
            locationName={origin.areaName}
            // Without categories we still offer "All" rather than spinning forever.
            categories={categories.status === 'error' ? [] : categories.data}
            selectedCategory={category}
            onSelectCategory={selectCategory}
            offerFilters={offerFilters}
            featuredDeals={featured.data}
            // Hidden while filtering so the results sit right below the filters.
            showFeatured={!isFiltering && featured.status !== 'error'}
            onPressDeal={openDeal}
            nearbyTitle={selectedName ? `Nearby: ${selectedName}` : 'Nearby deals'}
          />
        }
      />
    </>
  );
}
