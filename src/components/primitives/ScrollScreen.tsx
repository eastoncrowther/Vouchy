import { ScrollView, type ScrollViewProps, StyleSheet } from 'react-native';

import { useTheme } from '@/theme';

/**
 * Scrollable screen root. Being the screen's first child lets iOS large titles
 * collapse and insets adjust automatically under translucent headers/tab bars.
 */
export function ScrollScreen({ style, contentContainerStyle, ...rest }: ScrollViewProps) {
  const { colors } = useTheme();
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={[{ backgroundColor: colors.background }, style]}
      contentContainerStyle={[styles.content, contentContainerStyle]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
});
