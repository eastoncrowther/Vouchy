import { StyleSheet } from 'react-native';

import { Icon, type IconName, PressableFeedback, Text } from '@/components/primitives';
import { useTheme } from '@/theme';

export interface CategoryChipProps {
  label: string;
  icon?: IconName;
  selected?: boolean;
  /** Shows a trailing chevron for chips that open a screen instead of filtering in place. */
  opensScreen?: boolean;
  onPress: () => void;
}

/** Filter chip. Selected chips use the brand fill. */
export function CategoryChip({
  label,
  icon,
  selected = false,
  opensScreen = false,
  onPress,
}: CategoryChipProps) {
  const { colors, spacing, radius, sizes } = useTheme();
  const foreground = selected ? 'onPrimary' : 'text';
  // Expand the hit area to the 44pt minimum without making the chip visually taller.
  const verticalSlop = (sizes.touchTarget - sizes.control.sm) / 2;

  return (
    <PressableFeedback
      onPress={onPress}
      haptic="selection"
      hitSlop={{ top: verticalSlop, bottom: verticalSlop }}
      accessibilityRole="button"
      accessibilityLabel={`${label} deals`}
      accessibilityHint={opensScreen ? 'Opens a screen with more filters' : undefined}
      accessibilityState={opensScreen ? undefined : { selected }}
      style={[
        styles.chip,
        {
          minHeight: sizes.control.sm,
          paddingHorizontal: spacing.lg,
          gap: spacing.xs,
          borderRadius: radius.pill,
          borderWidth: sizes.hairline,
          borderColor: selected ? colors.primary : colors.border,
          backgroundColor: selected ? colors.primary : colors.surface,
        },
      ]}
    >
      {icon ? <Icon name={icon} size={sizes.icon.sm} color={foreground} /> : null}
      <Text variant="label" color={foreground} compact numberOfLines={1}>
        {label}
      </Text>
      {opensScreen ? <Icon name="chevronRight" size={sizes.icon.sm} color="textSecondary" /> : null}
    </PressableFeedback>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
});
