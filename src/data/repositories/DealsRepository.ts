import type { Category, CategoryFilter, DealWithBusiness } from '../models';

/**
 * The only way screens access deal data. Swap the implementation exported from
 * `./index` for an API-backed one in a later phase; screens stay untouched.
 */
export interface DealsRepository {
  getCategories(): Promise<Category[]>;
  getFeaturedDeals(): Promise<DealWithBusiness[]>;
  /** Deals sorted nearest first. `'all'` returns every deal. */
  getDealsByCategory(category: CategoryFilter): Promise<DealWithBusiness[]>;
  getDealById(id: string): Promise<DealWithBusiness | null>;
  getDealsByIds(ids: readonly string[]): Promise<DealWithBusiness[]>;
}
