import type { DealTerms } from '../models';

/** End of the local day `days` from now, so mock deals never go stale. */
export function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(23, 59, 0, 0);
  return date.toISOString();
}

export const STANDARD_FINE_PRINT = [
  'Show this deal in the Vouchy app at checkout.',
  'Cannot be combined with other offers.',
] as const;

export function terms(overrides: Partial<DealTerms> & Pick<DealTerms, 'expiresAt'>): DealTerms {
  return {
    maxRedemptionsPerMember: 1,
    limitPeriod: 'month',
    blackoutDays: [],
    finePrint: STANDARD_FINE_PRINT,
    ...overrides,
  };
}
