import type { Business } from './Business';
import type { BusinessLocation, Weekday } from './BusinessLocation';
import type { Category } from './Category';

export interface RemoteImage {
  uri: string;
  /** Blurhash shown while the image loads. */
  blurhash: string | null;
}

export type DealType =
  | { kind: 'bogo' }
  | { kind: 'percentOff'; percent: number }
  | { kind: 'amountOff'; amount: number }
  | { kind: 'free' };

export interface DealTerms {
  /** How many times one member can redeem this deal. */
  maxRedemptionsPerMember: number;
  /** How often the per-member limit resets. */
  limitPeriod: 'day' | 'week' | 'month' | 'lifetime';
  blackoutDays: readonly Weekday[];
  /** ISO 8601 timestamp, or `null` when the deal has no end date. */
  expiresAt: string | null;
  finePrint: readonly string[];
}

export interface Deal {
  id: string;
  businessId: string;
  title: string;
  description: string;
  type: DealType;
  image: RemoteImage | null;
  isFeatured: boolean;
  terms: DealTerms;
}

/** A deal joined with its business, category and closest location, which is what screens render. */
export interface DealWithBusiness extends Deal {
  business: Business;
  category: Category;
  location: BusinessLocation;
}
