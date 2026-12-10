import { CategoryChip } from '@/components/ui';
import type { FoodType, FoodTypeFilter } from '@/data/models';

import { FilterChipRow } from './FilterChipRow';

export interface FoodTypeChipListProps {
  foodTypes: readonly FoodType[] | undefined;
  selected: FoodTypeFilter;
  onSelect: (foodType: FoodTypeFilter) => void;
}

/** Food type filter with an "All" chip first. */
export function FoodTypeChipList({ foodTypes, selected, onSelect }: FoodTypeChipListProps) {
  return (
    <FilterChipRow loading={!foodTypes}>
      <CategoryChip
        label="All"
        icon="all"
        selected={selected === 'all'}
        onPress={() => onSelect('all')}
      />
      {foodTypes?.map((foodType) => (
        <CategoryChip
          key={foodType.id}
          label={foodType.name}
          selected={selected === foodType.id}
          onPress={() => onSelect(foodType.id)}
        />
      ))}
    </FilterChipRow>
  );
}
