import type {
  Area,
  Category,
  Coordinates,
  DealFilters,
  DealWithBusiness,
  FoodType,
} from '../models';

/**
 * The only way screens access deal data. Deals are always live, shown at their
 * closest matching location, and sorted nearest to `near` first.
 */
export interface DealsRepository {
  getAreas(): Promise<Area[]>;
  getCategories(): Promise<Category[]>;
  getFoodTypes(): Promise<FoodType[]>;
  getFeaturedDeals(near: Coordinates): Promise<DealWithBusiness[]>;
  /** Deals matching every filter. */
  getDeals(filters: DealFilters, near: Coordinates): Promise<DealWithBusiness[]>;
  getDealById(id: string, near: Coordinates): Promise<DealWithBusiness | null>;
  getDealsByIds(ids: readonly string[], near: Coordinates): Promise<DealWithBusiness[]>;
}
