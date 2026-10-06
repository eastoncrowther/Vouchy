import { View } from 'react-native';

import { Text, type TextColor } from '@/components/primitives';
import { type Palette, useTheme } from '@/theme';

export type BadgeTone = 'primary' | 'accent' | 'neutral';

const tones: Record<BadgeTone, { background: keyof Palette; foreground: TextColor }> = {
  primary: { background: 'primaryTint', foreground: 'primaryText' },
  accent: { background: 'accentTint', foreground: 'accentText' },
  neutral: { background: 'surface', foreground: 'text' },
};

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

/** Compact pill for deal types such as "BOGO", "Free" or "20% off". */
export function Badge({ label, tone = 'primary' }: BadgeProps) {
  const { colors, spacing, radius } = useTheme();
  const { background, foreground } = tones[tone];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: colors[background],
        borderRadius: radius.pill,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
      }}
    >
      <Text variant="badge" color={foreground} compact>
        {label}
      </Text>
    </View>
  );
}
