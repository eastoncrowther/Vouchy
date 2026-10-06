import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { BusinessInfoSection } from '@/components/deals/BusinessInfoSection';
import { categoryIcons, dealBadgeTone } from '@/components/deals/dealPresentation';
import { DealTermsSection } from '@/components/deals/DealTermsSection';
import { Icon, Text } from '@/components/primitives';
import { Badge } from '@/components/ui';
import type { DealWithBusiness } from '@/data/models';
import { useTheme } from '@/theme';
import { formatDealBadge, formatDistance } from '@/utils/formatters';

import { DealActionBar } from './DealActionBar';
import { DealHero } from './DealHero';
import { CollapsingHeaderBackground, useCollapsingHeader } from './useCollapsingHeader';

export interface DealDetailViewProps {
  deal: DealWithBusiness;
  isSaved: boolean;
  onToggleSaved: () => void;
  onRedeem: () => void;
}

export function DealDetailView({ deal, isSaved, onToggleSaved, onRedeem }: DealDetailViewProps) {
  const { colors, spacing, sizes, radius, scheme } = useTheme();
  const { scrollY, onScroll, progress, solid } = useCollapsingHeader();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: solid ? deal.business.name : '',
          headerTintColor: solid ? colors.primaryText : colors.onImage,
          headerTitleStyle: { color: colors.text },
          headerBackground: () => <CollapsingHeaderBackground progress={progress} />,
        }}
      />
      <StatusBar style={solid && scheme === 'light' ? 'dark' : 'light'} />

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
      >
        <DealHero image={deal.image} scrollY={scrollY} />

        <View
          style={{
            backgroundColor: colors.background,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            marginTop: -radius.xl,
            padding: spacing.lg,
            paddingTop: spacing.xxl,
            gap: spacing.xxl,
          }}
        >
          <View style={{ gap: spacing.sm }}>
            <View style={[styles.row, { gap: spacing.sm }]}>
              <Badge label={formatDealBadge(deal.type)} tone={dealBadgeTone(deal.type)} />
              <Icon
                name={categoryIcons[deal.category.id]}
                size={sizes.icon.sm}
                color="textSecondary"
              />
              <Text variant="caption" color="textSecondary">
                {deal.category.name} · {formatDistance(deal.business.distanceMiles)}
              </Text>
            </View>
            <Text variant="headline" color="primaryText">
              {deal.business.name}
            </Text>
            <Text variant="title">{deal.title}</Text>
            <Text variant="body" color="textSecondary">
              {deal.description}
            </Text>
          </View>

          <DealTermsSection terms={deal.terms} />
          <BusinessInfoSection business={deal.business} />
        </View>
      </Animated.ScrollView>

      <DealActionBar
        dealTitle={deal.title}
        isSaved={isSaved}
        onToggleSaved={onToggleSaved}
        onRedeem={onRedeem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
