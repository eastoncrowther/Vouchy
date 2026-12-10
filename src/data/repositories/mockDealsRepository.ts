import { DEFAULT_AREA } from '@/utils/areas';
import { delay } from '@/utils/delay';
import { isOpenAt } from '@/utils/openingHours';

import { businesses } from '../mock/businesses';
import type { MockBusiness } from '../mock/businessFields';
import { categories, foodTypes } from '../mock/categories';
import { deals } from '../mock/deals';
import type { Category, CategoryId, Deal, DealFilters, DealWithBusiness } from '../models';

import type { DealsRepository } from './DealsRepository';

/** Simulated network latency range (ms) so loading states are exercised. */
const LATENCY_MS = { min: 350, max: 750 } as const;

const businessById = new Map<string, MockBusiness>(businesses.map((b) => [b.id, b]));
const categoryById = new Map<CategoryId, Category>(categories.map((c) => [c.id, c]));

function withBusiness(deal: Deal): DealWithBusiness {
  const business = businessById.get(deal.businessId);
  const category = business && categoryById.get(business.categoryId);
  if (!business || !category) {
    throw new Error(`Mock data error: deal ${deal.id} has an unknown business or category`);
  }
  const { id, name, tagline, address, hours, distanceMiles } = business;
  return {
    ...deal,
    business: { id, name, tagline },
    category,
    location: { id: `${id}-location`, name: null, address, hours, distanceMiles },
  };
}

/** Sorted nearest first; filtering keeps that order. Sample distances are fixed, so `near` is unused. */
const allDeals: DealWithBusiness[] = deals
  .map(withBusiness)
  .sort((a, b) => a.location.distanceMiles - b.location.distanceMiles);

function matches(
  { businessId, category: dealCategory, location, type }: DealWithBusiness,
  filters: DealFilters,
): boolean {
  const { category, foodType, offer, openNow } = filters;
  return (
    (category === 'all' || dealCategory.id === category) &&
    (foodType === 'all' ||
      (businessById.get(businessId)?.foodTypes?.includes(foodType) ?? false)) &&
    (offer === null || type.kind === offer) &&
    (!openNow || isOpenAt(location.hours))
  );
}

function simulateNetwork(): Promise<void> {
  return delay(LATENCY_MS.min + Math.random() * (LATENCY_MS.max - LATENCY_MS.min));
}

export const mockDealsRepository: DealsRepository = {
  async getAreas() {
    return [DEFAULT_AREA];
  },

  async getCategories() {
    await simulateNetwork();
    return [...categories];
  },

  async getFoodTypes() {
    await simulateNetwork();
    return [...foodTypes];
  },

  async getFeaturedDeals() {
    await simulateNetwork();
    return allDeals.filter((deal) => deal.isFeatured);
  },

  async getDeals(filters) {
    await simulateNetwork();
    return allDeals.filter((deal) => matches(deal, filters));
  },

  async getDealById(id) {
    await simulateNetwork();
    return allDeals.find((deal) => deal.id === id) ?? null;
  },

  async getDealsByIds(ids) {
    await simulateNetwork();
    const wanted = new Set(ids);
    return allDeals.filter((deal) => wanted.has(deal.id));
  },
};
