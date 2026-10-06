import { ScrollScreen } from '@/components/primitives';
import { EmptyState } from '@/components/ui';

export default function HomeScreen() {
  return (
    <ScrollScreen>
      <EmptyState icon="sparkles" title="Deals coming up" message="The home feed lands next." />
    </ScrollScreen>
  );
}
