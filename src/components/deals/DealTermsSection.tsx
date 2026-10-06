import { View } from 'react-native';

import { Text } from '@/components/primitives';
import { Card, InfoRow } from '@/components/ui';
import type { DealTerms } from '@/data/models';
import { useTheme } from '@/theme';
import { formatBlackoutDays, formatExpiry, formatRedemptionLimit } from '@/utils/formatters';

export interface DealTermsSectionProps {
  terms: DealTerms;
}

export function DealTermsSection({ terms }: DealTermsSectionProps) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="headline">Deal terms</Text>
      <Card
        elevation="sm"
        contentStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}
      >
        <InfoRow icon="limit" label="Limit" value={formatRedemptionLimit(terms)} />
        <InfoRow
          icon="calendarBlocked"
          label="Blackout days"
          value={formatBlackoutDays(terms.blackoutDays)}
        />
        <InfoRow icon="calendar" label="Expiration" value={formatExpiry(terms.expiresAt)} />
        <View style={{ gap: spacing.xs, paddingVertical: spacing.sm }}>
          {terms.finePrint.map((line) => (
            <Text key={line} variant="caption" color="textSecondary">
              • {line}
            </Text>
          ))}
        </View>
      </Card>
    </View>
  );
}
