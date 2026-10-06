import { router } from 'expo-router';
import { View } from 'react-native';

import { Screen } from '@/components/primitives';
import { Button, EmptyState } from '@/components/ui';
import { useTheme } from '@/theme';

/**
 * Placeholder for in-store redemption. Presented as a native form sheet:
 * a UISheetPresentationController on iOS, a Material bottom sheet on Android.
 */
export default function RedeemSheet() {
  const { spacing } = useTheme();
  return (
    <Screen background="background" edges={['bottom']} style={{ paddingBottom: spacing.lg }}>
      <EmptyState
        icon="redeem"
        title="Redemption is coming soon"
        message="Soon you'll redeem deals right from your phone at checkout. Save this one so it's ready when we launch."
      />
      <View style={{ paddingHorizontal: spacing.lg }}>
        <Button title="Got it" onPress={() => router.back()} size="lg" fullWidth />
      </View>
    </Screen>
  );
}
