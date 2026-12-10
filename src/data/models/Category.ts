export type CategoryId =
  'food' | 'drinks-sweets' | 'things-to-do' | 'beauty-health-fitness' | 'services' | 'shopping';

export interface Category {
  id: CategoryId;
  name: string;
}

/** Category filter value, including the "All" pseudo-category. */
export type CategoryFilter = CategoryId | 'all';

/** Food is the only category with its own sub-types. */
export type FoodTypeId = 'burgers-sandwiches' | 'pizza' | 'restaurants' | 'fast-food';

export interface FoodType {
  id: FoodTypeId;
  name: string;
}

/** Food type filter value, including the "All" pseudo-type. */
export type FoodTypeFilter = FoodTypeId | 'all';
