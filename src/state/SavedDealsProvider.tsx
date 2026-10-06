import { createContext, type PropsWithChildren, use, useState } from 'react';

interface SavedDealsContextValue {
  /** Saved deal ids, most recently saved first. */
  savedIds: readonly string[];
  isSaved: (dealId: string) => boolean;
  toggleSaved: (dealId: string) => void;
}

const SavedDealsContext = createContext<SavedDealsContextValue | null>(null);

/**
 * In-memory saved deals for Phase 1. Swap for persisted, account-backed
 * storage once auth exists; consumers only use the hook below.
 */
export function SavedDealsProvider({ children }: PropsWithChildren) {
  const [savedIds, setSavedIds] = useState<readonly string[]>([]);

  const value: SavedDealsContextValue = {
    savedIds,
    isSaved: (dealId) => savedIds.includes(dealId),
    toggleSaved: (dealId) =>
      setSavedIds((ids) =>
        ids.includes(dealId) ? ids.filter((id) => id !== dealId) : [dealId, ...ids],
      ),
  };

  return <SavedDealsContext value={value}>{children}</SavedDealsContext>;
}

export function useSavedDeals(): SavedDealsContextValue {
  const context = use(SavedDealsContext);
  if (!context) throw new Error('useSavedDeals must be used within SavedDealsProvider');
  return context;
}
