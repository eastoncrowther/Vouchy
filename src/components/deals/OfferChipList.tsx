import { CategoryChip } from '@/components/ui';
import type { OfferFilters } from '@/hooks/useOfferFilters';

import { FilterChipRow } from './FilterChipRow';

export interface OfferChipListProps {
  filters: OfferFilters;
}

/** On/off filters that narrow whichever category is showing. */
export function OfferChipList({ filters }: OfferChipListProps) {
  return (
    <FilterChipRow>
      <CategoryChip
        label="Free"
        icon="redeem"
        selected={filters.offer === 'free'}
        onPress={() => filters.toggleOffer('free')}
      />
      <CategoryChip
        label="Buy One Get One"
        icon="bogo"
        selected={filters.offer === 'bogo'}
        onPress={() => filters.toggleOffer('bogo')}
      />
      <CategoryChip
        label="Open Now"
        icon="clock"
        selected={filters.openNow}
        onPress={filters.toggleOpenNow}
      />
    </FilterChipRow>
  );
}
