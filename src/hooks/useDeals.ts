import { useCallback } from 'react';

import type { CategoryFilter } from '@/data/models';
import { dealsRepository } from '@/data/repositories';

import { useAsync } from './useAsync';

export function useCategories() {
  return useAsync(dealsRepository.getCategories);
}

export function useFeaturedDeals() {
  return useAsync(dealsRepository.getFeaturedDeals);
}

export function useDealsByCategory(category: CategoryFilter) {
  const load = useCallback(() => dealsRepository.getDealsByCategory(category), [category]);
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
