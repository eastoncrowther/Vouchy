import { ScrollView, View } from 'react-native';

import { CategoryChip, Skeleton } from '@/components/ui';
import type { Category, CategoryFilter } from '@/data/models';
import { useTheme } from '@/theme';

import { categoryIcons } from './dealPresentation';

const SKELETON_CHIP_COUNT = 4;
const SKELETON_CHIP_WIDTH = 96;

export interface CategoryChipListProps {
  categories: readonly Category[] | undefined;
  selected: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
}

/**
 * Horizontally scrolling category filter, with an "All" chip first.
 * A ScrollView is right here: the list is short and fixed, so virtualization adds nothing.
 */
export function CategoryChipList({ categories, selected, onSelect }: CategoryChipListProps) {
  const { spacing, radius, sizes } = useTheme();
  const contentStyle = { paddingHorizontal: spacing.lg, gap: spacing.sm };

  if (!categories) {
    return (
      <View style={[{ flexDirection: 'row' }, contentStyle]}>
        {Array.from({ length: SKELETON_CHIP_COUNT }, (_, index) => (
          <Skeleton
            key={index}
            width={SKELETON_CHIP_WIDTH}
            height={sizes.control.sm}
            borderRadius={radius.pill}
          />
        ))}
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={contentStyle}
    >
      <CategoryChip
        label="All"
        icon="all"
        selected={selected === 'all'}
        onPress={() => onSelect('all')}
      />
      {categories.map((category) => (
        <CategoryChip
          key={category.id}
          label={category.name}
          icon={categoryIcons[category.id]}
          selected={selected === category.id}
          onPress={() => onSelect(category.id)}
        />
      ))}
    </ScrollView>
  );
}
