import { Stack } from 'expo-router';

import { useTabStackScreenOptions } from '@/navigation/useStackScreenOptions';

export default function HomeStackLayout() {
  const screenOptions = useTabStackScreenOptions();
  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Screen name="index" options={{ title: 'Vouchy' }} />
      <Stack.Screen name="food" options={{ title: 'Food' }} />
    </Stack>
  );
}
