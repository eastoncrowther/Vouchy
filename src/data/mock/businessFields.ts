import type { Address, Business, OpeningHours } from '../models';

type WeekHours = Business['hours'];

/** Builds a week from weekday hours plus optional weekend overrides. */
export function week(
  weekday: OpeningHours | null,
  weekend: { sat?: OpeningHours | null; sun?: OpeningHours | null } = {},
): WeekHours {
  const sat = weekend.sat === undefined ? weekday : weekend.sat;
  const sun = weekend.sun === undefined ? weekday : weekend.sun;
  return [sun, weekday, weekday, weekday, weekday, weekday, sat];
}

export const h = (open: string, close: string): OpeningHours => ({ open, close });

export function address(street: string): Address {
  return { street, city: 'Willow Bend', region: 'OR', postalCode: '97999' };
}
