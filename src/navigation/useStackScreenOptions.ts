import type { NativeStackNavigationOptions } from 'expo-router';
import { Platform } from 'react-native';

import { useTheme } from '@/theme';

/** iOS 26 draws Liquid Glass headers itself; older versions need an explicit blur. */
const IOS_MAJOR_VERSION = Platform.OS === 'ios' ? Number.parseInt(String(Platform.Version), 10) : 0;
const SUPPORTS_LIQUID_GLASS = IOS_MAJOR_VERSION >= 26;

/**
 * Header options for the root stack of each tab.
 * - iOS: collapsing large title over a translucent bar, system font.
 * - Android: Material top app bar with a left-aligned title and no divider.
 */
export function useTabStackScreenOptions(): NativeStackNavigationOptions {
  const { colors, typography } = useTheme();

  const shared: NativeStackNavigationOptions = {
    contentStyle: { backgroundColor: colors.background },
    headerTintColor: colors.primaryText,
  };

  if (Platform.OS === 'ios') {
    return {
      ...shared,
      headerLargeTitleEnabled: true,
      headerTransparent: true,
      headerShadowVisible: false,
      headerLargeTitleShadowVisible: false,
      headerLargeStyle: { backgroundColor: 'transparent' },
      headerBlurEffect: SUPPORTS_LIQUID_GLASS ? undefined : 'systemChromeMaterial',
      headerTitleStyle: { color: colors.text },
      headerLargeTitleStyle: { color: colors.text },
      headerBackButtonDisplayMode: 'minimal',
    };
  }

  return {
    ...shared,
    headerTitleAlign: 'left',
    headerShadowVisible: false,
    headerStyle: { backgroundColor: colors.background },
    headerTitleStyle: {
      color: colors.text,
      fontSize: typography.title.fontSize,
      fontWeight: typography.title.fontWeight,
    },
  };
}
