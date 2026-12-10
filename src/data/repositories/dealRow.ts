import { getSupabase } from '@/lib/supabase';

import type {
  DayHours,
  DealTerms,
  DealType,
  DealWithBusiness,
  RemoteImage,
  Weekday,
  WeekHours,
} from '../models';

/** One row returned by the `search_deals` database function. */
export interface DealRow {
  deal_id: string;
  title: string;
  description: string;
  kind: 'bogo' | 'free' | 'percent_off' | 'amount_off';
  percent_off: number | null;
  amount_off_cents: number | null;
  image_path: string | null;
  image_blurhash: string | null;
  is_featured: boolean;
  max_redemptions: number;
  limit_period: DealTerms['limitPeriod'];
  blackout_days: Weekday[];
  fine_print: string[];
  expires_at: string | null;
  business_id: string;
  business_name: string;
  business_tagline: string;
  category_id: string;
  category_name: string;
  location_id: string;
  location_name: string | null;
  street: string;
  city: string;
  region: string;
  postal_code: string;
  distance_miles: number;
  hours: { weekday: Weekday; open: string; close: string }[];
}

function toDealType(row: DealRow): DealType {
  switch (row.kind) {
    case 'percent_off':
      return { kind: 'percentOff', percent: row.percent_off ?? 0 };
    case 'amount_off':
      return { kind: 'amountOff', amount: (row.amount_off_cents ?? 0) / 100 };
    default:
      return { kind: row.kind };
  }
}

/** Photos are stored as a path in the `photos` bucket, or as a full URL. */
function toImage(path: string | null, blurhash: string | null): RemoteImage | null {
  if (!path) return null;
  const uri = path.startsWith('https://')
    ? path
    : getSupabase().storage.from('photos').getPublicUrl(path).data.publicUrl;
  return { uri, blurhash };
}

function toWeekHours(hours: DealRow['hours']): WeekHours {
  const day = (weekday: Weekday): DayHours =>
    hours.filter((h) => h.weekday === weekday).map(({ open, close }) => ({ open, close }));
  return [day(0), day(1), day(2), day(3), day(4), day(5), day(6)];
}

export function toDeal(row: DealRow): DealWithBusiness {
  return {
    id: row.deal_id,
    businessId: row.business_id,
    title: row.title,
    description: row.description,
    type: toDealType(row),
    image: toImage(row.image_path, row.image_blurhash),
    isFeatured: row.is_featured,
    terms: {
      maxRedemptionsPerMember: row.max_redemptions,
      limitPeriod: row.limit_period,
      blackoutDays: row.blackout_days,
      expiresAt: row.expires_at,
      finePrint: row.fine_print,
    },
    business: { id: row.business_id, name: row.business_name, tagline: row.business_tagline },
    category: { id: row.category_id, name: row.category_name },
    location: {
      id: row.location_id,
      name: row.location_name,
      address: {
        street: row.street,
        city: row.city,
        region: row.region,
        postalCode: row.postal_code,
      },
      hours: toWeekHours(row.hours),
      distanceMiles: row.distance_miles,
    },
  };
}
