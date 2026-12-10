import { type ReactElement, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import type { DealWithBusiness } from '@/data/models';
import type { AsyncResult } from '@/hooks/useAsync';
import { useTheme } from '@/theme';

import { DealCard } from './DealCard';
import { DealFeedSeparator, DealFeedStatus } from './DealFeedStatus';

export interface DealFeedProps {
  deals: AsyncResult<DealWithBusiness[]>;
  /** Filters and titles shown above the deals. */
  header: ReactElement;
  onPressDeal: (deal: DealWithBusiness) => void;
  /** Reloads anything in the header on pull-to-refresh; the deals reload on their own. */
  onRefresh?: () => void;
  showAllLabel: string;
  onShowAll: () => void;
}

/** Scrolling list of deals with pull-to-refresh and loading, error and empty states. */
export function DealFeed({
  deals,
  header,
  onPressDeal,
  onRefresh,
  showAllLabel,
  onShowAll,
}: DealFeedProps) {
  const { colors, spacing } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  // Hide the pull-to-refresh spinner once the feed has reloaded.
  if (refreshing && deals.status !== 'loading') setRefreshing(false);

  const refresh = () => {
    setRefreshing(true);
    onRefresh?.();
    deals.reload();
  };

  return (
    <FlatList
      data={deals.data ?? []}
      keyExtractor={(deal) => deal.id}
      renderItem={({ item }) => (
        <View style={{ paddingHorizontal: spacing.lg }}>
          <DealCard deal={item} onPress={onPressDeal} />
        </View>
      )}
      ItemSeparatorComponent={DealFeedSeparator}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <DealFeedStatus
          status={deals.status}
          onRetry={deals.reload}
          showAllLabel={showAllLabel}
          onShowAll={onShowAll}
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
  );
}
