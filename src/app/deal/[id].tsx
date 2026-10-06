import { router, Stack, useLocalSearchParams } from 'expo-router';

import { DealDetailSkeleton } from '@/components/detail/DealDetailSkeleton';
import { DealDetailView } from '@/components/detail/DealDetailView';
import { Screen } from '@/components/primitives';
import { EmptyState } from '@/components/ui';
import { useDeal } from '@/hooks/useDeals';
import { useSavedDeals } from '@/state/SavedDealsProvider';
import { useTheme } from '@/theme';

export default function DealDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const deal = useDeal(id);
  const { isSaved, toggleSaved } = useSavedDeals();
  const { colors } = useTheme();

  if (deal.status === 'loading') {
    return (
      <>
        <Stack.Screen options={{ headerTintColor: colors.text }} />
        <DealDetailSkeleton />
      </>
    );
  }

  if (deal.status === 'error' || deal.data === null) {
    const notFound = deal.status === 'success';
    return (
      <Screen>
        <Stack.Screen options={{ headerTransparent: false, title: '' }} />
        <EmptyState
          icon={notFound ? 'ticket' : 'error'}
          title={notFound ? 'Deal not found' : "Couldn't load this deal"}
          message={
            notFound
              ? 'This deal may have expired or been removed.'
              : 'Check your connection and try again.'
          }
          action={
            notFound
              ? { title: 'Back to deals', onPress: () => router.back() }
              : { title: 'Try again', icon: 'refresh', onPress: deal.reload }
          }
        />
      </Screen>
    );
  }

  const loaded = deal.data;
  return (
    <DealDetailView
      deal={loaded}
      isSaved={isSaved(loaded.id)}
      onToggleSaved={() => toggleSaved(loaded.id)}
      onRedeem={() => router.push('/redeem')}
    />
  );
}
