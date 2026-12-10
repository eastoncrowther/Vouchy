import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useTabStackScreenOptions } from '@/navigation/useStackScreenOptions';
import { SavedDealsProvider } from '@/state/SavedDealsProvider';
import { SearchOriginProvider } from '@/state/SearchOriginProvider';
import { ThemeProvider, useTheme } from '@/theme';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SearchOriginProvider>
        <SavedDealsProvider>
          <RootStack />
        </SavedDealsProvider>
      </SearchOriginProvider>
    </ThemeProvider>
  );
}

function RootStack() {
  const { colors, radius, scheme } = useTheme();
  const stackOptions = useTabStackScreenOptions();

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="deal/[id]"
          options={{
            ...stackOptions,
            title: '',
            headerLargeTitleEnabled: false,
            headerTransparent: true,
            headerBlurEffect: undefined,
            headerStyle: { backgroundColor: 'transparent' },
          }}
        />
        <Stack.Screen
          name="redeem"
          options={{
            headerShown: false,
            presentation: 'formSheet',
            sheetAllowedDetents: [0.5],
            sheetGrabberVisible: true,
            sheetCornerRadius: radius.xl,
          }}
        />
      </Stack>
    </>
  );
}
