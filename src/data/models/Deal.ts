import type { Business, RemoteImage, Weekday } from './Business';
import type { Category } from './Category';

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
  /** ISO 8601 timestamp. */
  expiresAt: string;
  finePrint: readonly string[];
}

export interface Deal {
  id: string;
  businessId: string;
  title: string;
  description: string;
  type: DealType;
  image: RemoteImage;
  isFeatured: boolean;
  terms: DealTerms;
}

/** A deal joined with its business and category, which is what screens render. */
export interface DealWithBusiness extends Deal {
  business: Business;
  category: Category;
}
