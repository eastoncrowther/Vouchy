import { ScrollScreen } from '@/components/primitives';
import { EmptyState } from '@/components/ui';

export default function ExploreScreen() {
  return (
    <ScrollScreen>
      <EmptyState
        icon="explore"
        title="Explore is on the way"
        message="Soon you'll browse deals on a map and discover new spots around town."
      />
    </ScrollScreen>
  );
}
