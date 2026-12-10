import type { CategoryFilter, FoodTypeFilter } from './Category';
import type { DealType } from './Deal';

/** Offer kinds people can filter by. A deal has one kind, so only one applies at a time. */
export type OfferKind = Extract<DealType['kind'], 'free' | 'bogo'>;

/** Every filter narrows the results further. */
export interface DealFilters {
  category: CategoryFilter;
  /** Only meaningful for food businesses; `'all'` applies no restriction. */
  foodType: FoodTypeFilter;
  offer: OfferKind | null;
  /** Only deals whose business is open at the time of the request. */
  openNow: boolean;
}
