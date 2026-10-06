import { View } from 'react-native';

import { Text } from '@/components/primitives';
import { useTheme } from '@/theme';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
}

/** Title + optional supporting line above a content section. */
export function SectionHeader({ title, subtitle }: SectionHeaderProps) {
  const { spacing } = useTheme();
  return (
    <View style={{ paddingHorizontal: spacing.lg, gap: spacing.xxs }}>
      <Text variant="title">{title}</Text>
      {subtitle ? (
        <Text variant="callout" color="textSecondary">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
