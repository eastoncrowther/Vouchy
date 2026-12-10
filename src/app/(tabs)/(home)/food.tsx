import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DealFeed } from '@/components/deals/DealFeed';
import { FoodTypeChipList } from '@/components/deals/FoodTypeChipList';
import { OfferChipList } from '@/components/deals/OfferChipList';
import type { DealWithBusiness, FoodTypeFilter } from '@/data/models';
import { useDeals, useFoodTypes } from '@/hooks/useDeals';
import { useOfferFilters } from '@/hooks/useOfferFilters';
import { useSearchOrigin } from '@/state/SearchOriginProvider';
import { useTheme } from '@/theme';

export default function FoodScreen() {
  const { spacing } = useTheme();
  const params = useLocalSearchParams<{ offer?: string; openNow?: string }>();

  const [foodType, setFoodType] = useState<FoodTypeFilter>('all');
  // Start with whatever offer filters were on when Food was opened.
  const offerFilters = useOfferFilters({
    offer: params.offer === 'free' || params.offer === 'bogo' ? params.offer : null,
    openNow: params.openNow === 'true',
  });

  const origin = useSearchOrigin();
  const foodTypes = useFoodTypes();
  const deals = useDeals({
    category: 'food',
    foodType,
    offer: offerFilters.offer,
    openNow: offerFilters.openNow,
  });

  const showAll = () => {
    setFoodType('all');
    offerFilters.clear();
  };

  const refreshHeader = () => {
    origin.refresh();
    foodTypes.reload();
  };

  const openDeal = (deal: DealWithBusiness) =>
    router.push({ pathname: '/deal/[id]', params: { id: deal.id } });

  return (
    <DealFeed
      deals={deals}
      onPressDeal={openDeal}
      onRefresh={refreshHeader}
      showAllLabel="Show all food deals"
      onShowAll={showAll}
      header={
        <View style={{ gap: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.lg }}>
          <FoodTypeChipList
            foodTypes={foodTypes.status === 'error' ? [] : foodTypes.data}
            selected={foodType}
            onSelect={setFoodType}
          />
          <OfferChipList filters={offerFilters} />
        </View>
      }
    />
  );
}
