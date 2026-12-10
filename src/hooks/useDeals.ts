import { useCallback } from 'react';

import type { DealFilters } from '@/data/models';
import { dealsRepository } from '@/data/repositories';

import { useAsync } from './useAsync';

export function useCategories() {
  return useAsync(dealsRepository.getCategories);
}

export function useFoodTypes() {
  return useAsync(dealsRepository.getFoodTypes);
}

export function useFeaturedDeals() {
  return useAsync(dealsRepository.getFeaturedDeals);
}

/** Deals matching every filter, nearest first. */
export function useDeals({ category, foodType, offer, openNow }: DealFilters) {
  const load = useCallback(
    () => dealsRepository.getDeals({ category, foodType, offer, openNow }),
    [category, foodType, offer, openNow],
  );
  return useAsync(load);
}

export function useDeal(id: string) {
  const load = useCallback(() => dealsRepository.getDealById(id), [id]);
  return useAsync(load);
}

export function useDealsByIds(ids: readonly string[]) {
  const key = ids.join(',');
  // Keyed on the joined ids so a new-but-equal array doesn't refetch.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(() => dealsRepository.getDealsByIds(ids), [key]);
  return useAsync(load);
}
