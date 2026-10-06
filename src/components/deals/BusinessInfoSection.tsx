import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/primitives';
import { Card, InfoRow } from '@/components/ui';
import type { Business, Weekday } from '@/data/models';
import { useTheme } from '@/theme';
import { formatAddress, formatHours, todayWeekday, weekdayName } from '@/utils/formatters';

/** Week starting Monday, the most familiar order for opening hours. */
const DISPLAY_ORDER: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 0];

export interface BusinessInfoSectionProps {
  business: Business;
}

export function BusinessInfoSection({ business }: BusinessInfoSectionProps) {
  const { spacing, sizes, colors } = useTheme();
  const today = todayWeekday();

  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="headline">Location & hours</Text>
      <Card
        elevation="sm"
        contentStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}
      >
        <InfoRow icon="location" label="Address" value={formatAddress(business)} />
        <InfoRow icon="clock" label="Today" value={formatHours(business.hours[today])} />
        <View
          style={{
            gap: spacing.xs,
            paddingVertical: spacing.sm,
            borderTopWidth: sizes.hairline,
            borderTopColor: colors.border,
          }}
        >
          {DISPLAY_ORDER.map((day) => {
            const isToday = day === today;
            const weight = isToday ? styles.today : undefined;
            return (
              <View
                key={day}
                accessible
                accessibilityLabel={`${weekdayName(day)}: ${formatHours(business.hours[day])}`}
                style={styles.hoursRow}
              >
                <Text variant="callout" color={isToday ? 'text' : 'textSecondary'} style={weight}>
                  {weekdayName(day)}
                </Text>
                <Text variant="callout" color={isToday ? 'text' : 'textSecondary'} style={weight}>
                  {formatHours(business.hours[day])}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  hoursRow: { flexDirection: 'row', justifyContent: 'space-between' },
  today: { fontWeight: '600' },
});
