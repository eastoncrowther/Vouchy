import { StyleSheet, View, type ViewProps } from 'react-native';
import { type Edge, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

export interface ScreenProps extends ViewProps {
  /**
   * Safe-area edges to pad. Defaults to none: screens inside a native stack and
   * native tabs get their insets from the navigator. Use for headerless screens
   * and sheets.
   */
  edges?: readonly Edge[];
  background?: 'background' | 'surface';
}

/** Full-screen, theme-aware container. */
export function Screen({ edges = [], background = 'background', style, ...rest }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors[background],
          paddingTop: edges.includes('top') ? insets.top : undefined,
          paddingBottom: edges.includes('bottom') ? insets.bottom : undefined,
          paddingLeft: edges.includes('left') ? insets.left : undefined,
          paddingRight: edges.includes('right') ? insets.right : undefined,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
