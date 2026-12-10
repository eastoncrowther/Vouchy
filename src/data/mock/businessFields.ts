import type { Address, Business, CategoryId, DayHours, OpeningHours, WeekHours } from '../models';

/** A sample business with one location. */
export interface MockBusiness extends Business {
  categoryId: CategoryId;
  foodTypes?: readonly string[];
  address: Address;
  hours: WeekHours;
  distanceMiles: number;
}

/** Builds a week from weekday hours plus optional weekend overrides. `null` means closed. */
export function week(
  weekday: OpeningHours | null,
  weekend: { sat?: OpeningHours | null; sun?: OpeningHours | null } = {},
): WeekHours {
  const day = (hours: OpeningHours | null): DayHours => (hours ? [hours] : []);
  const mid = day(weekday);
  const sat = weekend.sat === undefined ? mid : day(weekend.sat);
  const sun = weekend.sun === undefined ? mid : day(weekend.sun);
  return [sun, mid, mid, mid, mid, mid, sat];
}

export const h = (open: string, close: string): OpeningHours => ({ open, close });

export function address(street: string): Address {
  return { street, city: 'Las Vegas', region: 'NV', postalCode: '89135' };
}
