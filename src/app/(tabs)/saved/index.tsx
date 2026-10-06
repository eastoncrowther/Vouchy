import { router } from 'expo-router';
import { FlatList } from 'react-native';

import { ScrollScreen } from '@/components/primitives';
import { DealCard } from '@/components/deals/DealCard';
import { DealCardSkeleton } from '@/components/deals/DealCardSkeleton';
import { EmptyState } from '@/components/ui';
import type { DealWithBusiness } from '@/data/models';
import { useDealsByIds } from '@/hooks/useDeals';
import { useSavedDeals } from '@/state/SavedDealsProvider';
import { useTheme } from '@/theme';

export default function SavedScreen() {
  const { savedIds } = useSavedDeals();
  const { spacing } = useTheme();
  const saved = useDealsByIds(savedIds);

  const openDeal = (deal: DealWithBusiness) =>
    router.push({ pathname: '/deal/[id]', params: { id: deal.id } });

  if (savedIds.length === 0) {
    return (
      <ScrollScreen>
        <EmptyState
          icon="bookmark"
          title="No saved deals yet"
          message="Tap Save on any deal to keep it here for later."
          action={{ title: 'Browse deals', onPress: () => router.navigate('/') }}
        />
      </ScrollScreen>
    );
  }

  if (saved.status === 'error') {
    return (
      <ScrollScreen>
        <EmptyState
          icon="error"
          title="Couldn't load saved deals"
          message="Check your connection and try again."
          action={{ title: 'Try again', icon: 'refresh', onPress: saved.reload }}
        />
      </ScrollScreen>
    );
  }

  const contentStyle = { padding: spacing.lg, gap: spacing.md };

  if (saved.status === 'loading') {
    return (
      <ScrollScreen contentContainerStyle={contentStyle} scrollEnabled={false}>
        {savedIds.map((id) => (
          <DealCardSkeleton key={id} />
        ))}
      </ScrollScreen>
    );
  }

  return (
    <FlatList
      data={saved.data}
      keyExtractor={(deal) => deal.id}
      renderItem={({ item }) => <DealCard deal={item} onPress={openDeal} />}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={contentStyle}
    />
  );
}
