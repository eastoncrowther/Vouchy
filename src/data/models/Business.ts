import type { CategoryId, FoodTypeId } from './Category';

/** 0 = Sunday … 6 = Saturday, matching `Date#getDay()`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface OpeningHours {
  /** 24h local time, "HH:mm". */
  open: string;
  close: string;
}

export interface Address {
  street: string;
  city: string;
  region: string;
  postalCode: string;
}

export interface RemoteImage {
  uri: string;
  /** Blurhash shown while the image loads. */
  blurhash: string;
}

export interface Business {
  id: string;
  name: string;
  categoryId: CategoryId;
  /** Set on food businesses only. A business can match several types. */
  foodTypes?: readonly FoodTypeId[];
  tagline: string;
  address: Address;
  /** Indexed by `Weekday`; `null` means closed that day. */
  hours: readonly [
    OpeningHours | null,
    OpeningHours | null,
    OpeningHours | null,
    OpeningHours | null,
    OpeningHours | null,
    OpeningHours | null,
    OpeningHours | null,
  ];
  /** Placeholder until location services arrive. */
  distanceMiles: number;
  image: RemoteImage;
}
