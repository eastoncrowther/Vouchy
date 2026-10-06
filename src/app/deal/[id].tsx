import { useLocalSearchParams } from 'expo-router';

import { ScrollScreen, Text } from '@/components/primitives';

export default function DealDetailScreen() {
  const { id } = useLocalSearchParams<'/deal/[id]'>();
  return (
    <ScrollScreen>
      <Text>{id}</Text>
    </ScrollScreen>
  );
}
