import { useState } from 'react';

import type { OfferKind } from '@/data/models';

export interface OfferFilters {
  offer: OfferKind | null;
  openNow: boolean;
  isActive: boolean;
  /** Turns an offer on, replacing the other one, or off if it was already on. */
  toggleOffer: (offer: OfferKind) => void;
  toggleOpenNow: () => void;
  clear: () => void;
}

/** State for the Free / Buy One Get One / Open Now filters, which combine with any category. */
export function useOfferFilters(
  initial: Partial<Pick<OfferFilters, 'offer' | 'openNow'>> = {},
): OfferFilters {
  const [offer, setOffer] = useState<OfferKind | null>(initial.offer ?? null);
  const [openNow, setOpenNow] = useState(initial.openNow ?? false);

  return {
    offer,
    openNow,
    isActive: offer !== null || openNow,
    toggleOffer: (next) => setOffer((current) => (current === next ? null : next)),
    toggleOpenNow: () => setOpenNow((current) => !current),
    clear: () => {
      setOffer(null);
      setOpenNow(false);
    },
  };
}
