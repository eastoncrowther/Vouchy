import { Stack } from 'expo-router';

import { useTabStackScreenOptions } from '@/navigation/useStackScreenOptions';

export default function ExploreStackLayout() {
  const screenOptions = useTabStackScreenOptions();
  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Screen name="index" options={{ title: 'Explore' }} />
    </Stack>
  );
}
