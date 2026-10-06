import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { useTheme } from '@/theme';

export interface DealActionBarProps {
  dealTitle: string;
  isSaved: boolean;
  onToggleSaved: () => void;
  onRedeem: () => void;
}

/** Bottom-pinned Save + Redeem actions, clear of the home indicator / gesture bar. */
export function DealActionBar({ dealTitle, isSaved, onToggleSaved, onRedeem }: DealActionBarProps) {
  const { colors, spacing, sizes } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          gap: spacing.md,
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.md,
          paddingBottom: Math.max(insets.bottom, spacing.md),
          backgroundColor: colors.background,
          borderTopWidth: sizes.hairline,
          borderTopColor: colors.border,
        },
      ]}
    >
      <Button
        title={isSaved ? 'Saved' : 'Save'}
        icon={isSaved ? 'bookmarkFilled' : 'bookmark'}
        variant="secondary"
        size="lg"
        onPress={onToggleSaved}
        haptic={isSaved ? 'light' : 'success'}
        accessibilityLabel={isSaved ? 'Remove from saved deals' : 'Save deal'}
      />
      <View style={styles.primary}>
        <Button
          title="Redeem"
          icon="redeem"
          size="lg"
          fullWidth
          onPress={onRedeem}
          haptic="medium"
          accessibilityLabel={`Redeem ${dealTitle}`}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center' },
  primary: { flex: 1 },
});
