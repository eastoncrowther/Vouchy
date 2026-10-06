import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { useTheme } from '@/theme';

import type { IconProps } from './Icon.types';
import { iconMap } from './icons';

/** Material icon (Android, web). Decorative by default; label the parent control instead. */
export function Icon({ name, size, color = 'text' }: IconProps) {
  const { colors, sizes } = useTheme();
  return (
    <MaterialIcons
      name={iconMap[name].android}
      size={size ?? sizes.icon.lg}
      color={colors[color]}
      accessible={false}
      importantForAccessibility="no"
    />
  );
}
