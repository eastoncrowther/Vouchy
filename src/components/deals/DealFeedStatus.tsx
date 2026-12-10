import { View } from 'react-native';

import { DealCardSkeleton } from '@/components/deals/DealCardSkeleton';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/theme';

const SKELETON_ROWS = 4;

export interface DealFeedStatusProps {
  status: 'loading' | 'error' | 'success';
  onRetry: () => void;
  /** Label for the button that clears the filters, e.g. "Show all deals". */
  showAllLabel: string;
  onShowAll: () => void;
}

/** What a deal feed shows when it has no rows: skeletons, an error, or no matches. */
export function DealFeedStatus({ status, onRetry, showAllLabel, onShowAll }: DealFeedStatusProps) {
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
      title="No deals match"
      message="Try removing a filter to see more offers nearby."
      action={{ title: showAllLabel, onPress: onShowAll }}
    />
  );
}

/** Vertical gap between feed rows. */
export function DealFeedSeparator() {
  const { spacing } = useTheme();
  return <View style={{ height: spacing.md }} />;
}
