import { StyleSheet, View } from 'react-native';

import { Icon, type IconName, Text } from '@/components/primitives';
import { useTheme } from '@/theme';

export interface InfoRowProps {
  icon: IconName;
  label: string;
  value: string;
}

/** Icon + label/value pair, read as a single element by screen readers. */
export function InfoRow({ icon, label, value }: InfoRowProps) {
  const { spacing, sizes } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[styles.row, { gap: spacing.md, paddingVertical: spacing.sm }]}
    >
      <Icon name={icon} size={sizes.icon.md} color="primaryText" />
      <View style={[styles.text, { gap: spacing.xxs }]}>
        <Text variant="caption" color="textSecondary">
          {label}
        </Text>
        <Text variant="callout">{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  text: { flex: 1 },
});
