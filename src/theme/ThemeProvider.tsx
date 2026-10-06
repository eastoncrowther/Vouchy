import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
  type Theme as NavigationTheme,
} from 'expo-router';
import { createContext, type PropsWithChildren, use } from 'react';
import { useColorScheme } from 'react-native';

import { type Theme, themes } from './theme';

const ThemeContext = createContext<Theme>(themes.light);

function toNavigationTheme(theme: Theme): NavigationTheme {
  const base = theme.scheme === 'dark' ? DarkTheme : DefaultTheme;
  const { colors } = theme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primaryText,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.border,
      notification: colors.primary,
    },
  };
}

const navigationThemes = {
  light: toNavigationTheme(themes.light),
  dark: toNavigationTheme(themes.dark),
};

/** Follows the system appearance and exposes design tokens to the tree. */
export function ThemeProvider({ children }: PropsWithChildren) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return (
    <ThemeContext value={themes[scheme]}>
      <NavigationThemeProvider value={navigationThemes[scheme]}>{children}</NavigationThemeProvider>
    </ThemeContext>
  );
}

export function useTheme(): Theme {
  return use(ThemeContext);
}
