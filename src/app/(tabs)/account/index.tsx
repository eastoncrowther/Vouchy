import { ScrollScreen } from '@/components/primitives';
import { EmptyState } from '@/components/ui';

export default function AccountScreen() {
  return (
    <ScrollScreen>
      <EmptyState
        icon="account"
        title="Your membership"
        message="Sign-in, membership details and redemption history will live here."
      />
    </ScrollScreen>
  );
}
