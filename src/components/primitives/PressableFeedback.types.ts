import type { PressableProps, StyleProp, ViewStyle } from 'react-native';

import type { HapticKind } from '@/utils/haptics';

export interface PressableFeedbackProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  /** iOS only: haptic fired on press. Omit for no haptic. */
  haptic?: HapticKind;
  /** Android only: draw the ripple outside the bounds (icon buttons). */
  borderlessRipple?: boolean;
}
