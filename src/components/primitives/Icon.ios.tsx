import { SymbolView } from 'expo-symbols';

import { useTheme } from '@/theme';

import type { IconProps } from './Icon.types';
import { iconMap } from './icons';

/** SF Symbol icon (iOS). Decorative by default; label the parent control instead. */
export function Icon({ name, size, color = 'text' }: IconProps) {
  const { colors, sizes } = useTheme();
  const dimension = size ?? sizes.icon.lg;
  return (
    <SymbolView
      name={iconMap[name].ios}
      size={dimension}
      tintColor={colors[color]}
      weight="medium"
      style={{ width: dimension, height: dimension }}
      accessible={false}
    />
  );
}
