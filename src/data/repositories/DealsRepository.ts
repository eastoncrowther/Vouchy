import type { Category, DealFilters, DealWithBusiness, FoodType } from '../models';

/**
 * The only way screens access deal data. Swap the implementation exported from
 * `./index` for an API-backed one in a later phase; screens stay untouched.
 */
export interface DealsRepository {
  getCategories(): Promise<Category[]>;
  getFoodTypes(): Promise<FoodType[]>;
  getFeaturedDeals(): Promise<DealWithBusiness[]>;
  /** Deals matching every filter, always sorted nearest first. */
  getDeals(filters: DealFilters): Promise<DealWithBusiness[]>;
  getDealById(id: string): Promise<DealWithBusiness | null>;
  getDealsByIds(ids: readonly string[]): Promise<DealWithBusiness[]>;
}
