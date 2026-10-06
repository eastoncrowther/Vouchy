import { View } from 'react-native';

import { DealCardSkeleton } from '@/components/deals/DealCardSkeleton';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/theme';

const SKELETON_ROWS = 4;

export interface NearbyListStatusProps {
  status: 'loading' | 'error' | 'success';
  onRetry: () => void;
  onShowAll: () => void;
}

/** What the nearby feed shows when it has no rows: skeletons, an error, or an empty category. */
export function NearbyListStatus({ status, onRetry, onShowAll }: NearbyListStatusProps) {
  const { spacing } = useTheme();

  if (status === 'loading') {
    return (
      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <DealCardSkeleton key={index} />
        ))}
      </View>
    );
  }

  if (status === 'error') {
    return (
      <EmptyState
        icon="error"
        title="Couldn't load deals"
        message="Check your connection and try again."
        action={{ title: 'Try again', icon: 'refresh', onPress: onRetry }}
      />
    );
  }

  return (
    <EmptyState
      icon="sparkles"
      title="No deals here yet"
      message="New offers drop every week. Try another category for now."
      action={{ title: 'Show all deals', onPress: onShowAll }}
    />
  );
}

/** Vertical gap between feed rows. */
export function NearbyListSeparator() {
  const { spacing } = useTheme();
  return <View style={{ height: spacing.md }} />;
}
