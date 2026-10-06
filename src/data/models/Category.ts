export type CategoryId = 'food' | 'coffee-treats' | 'entertainment' | 'services' | 'retail';

export interface Category {
  id: CategoryId;
  name: string;
}

/** Category filter value, including the "All" pseudo-category. */
export type CategoryFilter = CategoryId | 'all';
