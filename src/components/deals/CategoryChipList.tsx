import { CategoryChip } from '@/components/ui';
import type { Category, CategoryFilter } from '@/data/models';

import { categoryIcons } from './dealPresentation';
import { FilterChipRow } from './FilterChipRow';

export interface CategoryChipListProps {
  categories: readonly Category[] | undefined;
  selected: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
}

/** Category filter with an "All" chip first. Food opens its own screen, so it shows a chevron. */
export function CategoryChipList({ categories, selected, onSelect }: CategoryChipListProps) {
  return (
    <FilterChipRow loading={!categories}>
      <CategoryChip
        label="All"
        icon="all"
        selected={selected === 'all'}
        onPress={() => onSelect('all')}
      />
      {categories?.map((category) => (
        <CategoryChip
          key={category.id}
          label={category.name}
          icon={categoryIcons[category.id]}
          selected={selected === category.id}
          opensScreen={category.id === 'food'}
          onPress={() => onSelect(category.id)}
        />
      ))}
    </FilterChipRow>
  );
}
