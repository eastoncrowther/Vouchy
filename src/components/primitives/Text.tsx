import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { type TextVariant, useTheme } from '@/theme';

export type TextColor =
  'text' | 'textSecondary' | 'primaryText' | 'onPrimary' | 'accentText' | 'onImage';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: TextColor;
  align?: TextStyle['textAlign'];
  /** Use for dense UI (chips, badges) to cap Dynamic Type growth. */
  compact?: boolean;
}

/** Themed text. Scales with the user's font size setting. */
export function Text({
  variant = 'body',
  color = 'text',
  align,
  compact = false,
  style,
  ...rest
}: TextProps) {
  const theme = useTheme();
  const isHeader = variant === 'largeTitle' || variant === 'title';
  return (
    <RNText
      accessibilityRole={isHeader ? 'header' : undefined}
      maxFontSizeMultiplier={compact ? theme.maxFontScale.compact : theme.maxFontScale.default}
      style={[theme.typography[variant], { color: theme.colors[color], textAlign: align }, style]}
      {...rest}
    />
  );
}
