import { StyleSheet, View } from 'react-native';

import { Icon, Text } from '@/components/primitives';
import { Badge, Card } from '@/components/ui';
import type { DealWithBusiness } from '@/data/models';
import { useTheme } from '@/theme';
import { formatDealBadge, formatDistance } from '@/utils/formatters';

import { DealImage } from './DealImage';
import { categoryIcons, dealAccessibilityLabel, dealBadgeTone } from './dealPresentation';

export interface DealCardProps {
  deal: DealWithBusiness;
  onPress: (deal: DealWithBusiness) => void;
  /** `featured`: tall image card for carousels. `list`: compact row for feeds. */
  variant?: 'featured' | 'list';
}

export function DealCard({ deal, onPress, variant = 'list' }: DealCardProps) {
  return variant === 'featured' ? (
    <FeaturedDealCard deal={deal} onPress={onPress} />
  ) : (
    <ListDealCard deal={deal} onPress={onPress} />
  );
}

type VariantProps = Omit<DealCardProps, 'variant'>;

function FeaturedDealCard({ deal, onPress }: VariantProps) {
  const { spacing, sizes } = useTheme();
  return (
    <Card
      onPress={() => onPress(deal)}
      haptic="light"
      accessibilityRole="button"
      accessibilityLabel={dealAccessibilityLabel(deal)}
      accessibilityHint="Opens deal details"
      style={{ width: sizes.featuredCard.width }}
    >
      <View>
        <DealImage
          image={deal.image}
          recyclingKey={deal.id}
          priority="high"
          style={{ width: '100%', height: sizes.featuredCard.imageHeight }}
        />
        <View style={[styles.badgeOverlay, { top: spacing.md, left: spacing.md }]}>
          <Badge label={formatDealBadge(deal.type)} tone={dealBadgeTone(deal.type)} />
        </View>
      </View>
      <View style={{ padding: spacing.lg, gap: spacing.xs }}>
        <Text variant="headline" numberOfLines={2}>
          {deal.title}
        </Text>
        <DealMeta deal={deal} />
      </View>
    </Card>
  );
}

function ListDealCard({ deal, onPress }: VariantProps) {
  const { spacing, radius, sizes } = useTheme();
  return (
    <Card
      onPress={() => onPress(deal)}
      haptic="light"
      elevation="sm"
      accessibilityRole="button"
      accessibilityLabel={dealAccessibilityLabel(deal)}
      accessibilityHint="Opens deal details"
      contentStyle={[styles.row, { padding: spacing.md, gap: spacing.md }]}
    >
      <DealImage
        image={deal.image}
        recyclingKey={deal.id}
        style={{
          width: sizes.listCard.thumbnail,
          height: sizes.listCard.thumbnail,
          borderRadius: radius.md,
        }}
      />
      <View style={[styles.flex, { gap: spacing.xs }]}>
        <Badge label={formatDealBadge(deal.type)} tone={dealBadgeTone(deal.type)} />
        <Text variant="headline" numberOfLines={2}>
          {deal.title}
        </Text>
        <DealMeta deal={deal} />
      </View>
    </Card>
  );
}

/** "Business name" + "category · distance" lines shared by both variants. */
function DealMeta({ deal }: { deal: DealWithBusiness }) {
  const { spacing, sizes } = useTheme();
  return (
    <View style={{ gap: spacing.xxs }}>
      <Text variant="callout" color="textSecondary" numberOfLines={1}>
        {deal.business.name}
      </Text>
      <View style={[styles.row, styles.center, { gap: spacing.xs }]}>
        <Icon name={categoryIcons[deal.category.id]} size={sizes.icon.sm} color="textSecondary" />
        <Text variant="caption" color="textSecondary" numberOfLines={1} style={styles.flexShrink}>
          {deal.category.name} · {formatDistance(deal.business.distanceMiles)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  center: { alignItems: 'center' },
  flex: { flex: 1 },
  flexShrink: { flexShrink: 1 },
  badgeOverlay: { position: 'absolute' },
});
