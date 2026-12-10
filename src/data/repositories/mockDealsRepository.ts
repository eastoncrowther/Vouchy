import { delay } from '@/utils/delay';
import { isOpenAt } from '@/utils/openingHours';

import { businesses } from '../mock/businesses';
import { categories, foodTypes } from '../mock/categories';
import { deals } from '../mock/deals';
import type {
  Business,
  Category,
  CategoryId,
  Deal,
  DealFilters,
  DealWithBusiness,
} from '../models';

import type { DealsRepository } from './DealsRepository';

/** Simulated network latency range (ms) so loading states are exercised. */
const LATENCY_MS = { min: 350, max: 750 } as const;

const businessById = new Map<string, Business>(businesses.map((b) => [b.id, b]));
const categoryById = new Map<CategoryId, Category>(categories.map((c) => [c.id, c]));

function withBusiness(deal: Deal): DealWithBusiness {
  const business = businessById.get(deal.businessId);
  const category = business && categoryById.get(business.categoryId);
  if (!business || !category) {
    throw new Error(`Mock data error: deal ${deal.id} has an unknown business or category`);
  }
  return { ...deal, business, category };
}

/** Sorted nearest first; filtering keeps that order. */
const allDeals: DealWithBusiness[] = deals
  .map(withBusiness)
  .sort((a, b) => a.business.distanceMiles - b.business.distanceMiles);

function matches({ business, type }: DealWithBusiness, filters: DealFilters): boolean {
  const { category, foodType, offer, openNow } = filters;
  return (
    (category === 'all' || business.categoryId === category) &&
    (foodType === 'all' || (business.foodTypes?.includes(foodType) ?? false)) &&
    (offer === null || type.kind === offer) &&
    (!openNow || isOpenAt(business.hours))
  );
}

function simulateNetwork(): Promise<void> {
  return delay(LATENCY_MS.min + Math.random() * (LATENCY_MS.max - LATENCY_MS.min));
}

export const mockDealsRepository: DealsRepository = {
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
