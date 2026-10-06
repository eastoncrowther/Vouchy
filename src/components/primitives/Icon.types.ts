import type { Palette } from '@/theme';

import type { IconName } from './icons';

export interface IconProps {
  name: IconName;
  /** Size in pt. Defaults to `sizes.icon.lg`. */
  size?: number;
  /** Palette key for the icon color. Defaults to `text`. */
  color?: keyof Palette;
}
