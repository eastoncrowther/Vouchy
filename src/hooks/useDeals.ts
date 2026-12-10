import { useMemo } from 'react';

import type { DealFilters } from '@/data/models';
import { dealsRepository } from '@/data/repositories';
import { useSearchOrigin } from '@/state/SearchOriginProvider';

import { useAsync } from './useAsync';

export function useCategories() {
  return useAsync(dealsRepository.getCategories);
}

export function useFoodTypes() {
  return useAsync(dealsRepository.getFoodTypes);
}

export function useFeaturedDeals() {
  const { near } = useSearchOrigin();
  const load = useMemo(() => near && (() => dealsRepository.getFeaturedDeals(near)), [near]);
  return useAsync(load);
}

/** Deals matching every filter, nearest first. */
export function useDeals({ category, foodType, offer, openNow }: DealFilters) {
  const { near } = useSearchOrigin();
  const load = useMemo(
    () => near && (() => dealsRepository.getDeals({ category, foodType, offer, openNow }, near)),
    [category, foodType, offer, openNow, near],
  );
  return useAsync(load);
}

export function useDeal(id: string) {
  const { near } = useSearchOrigin();
  const load = useMemo(() => near && (() => dealsRepository.getDealById(id, near)), [id, near]);
  return useAsync(load);
}

export function useDealsByIds(ids: readonly string[]) {
  const { near } = useSearchOrigin();
  const key = ids.join(',');
  const load = useMemo(
    () => near && (() => dealsRepository.getDealsByIds(ids, near)),
    // Keyed on the joined ids so a new-but-equal array doesn't refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, near],
  );
  return useAsync(load);
}
