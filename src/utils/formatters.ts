import type { BusinessLocation, DayHours, DealTerms, DealType, Weekday } from '@/data/models';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const WEEKDAY_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;
const MS_PER_DAY = 86_400_000;

export function formatDealBadge(type: DealType): string {
  switch (type.kind) {
    case 'bogo':
      return 'BOGO';
    case 'free':
      return 'Free';
    case 'percentOff':
      return `${type.percent}% off`;
    case 'amountOff':
      return `$${Number.isInteger(type.amount) ? type.amount : type.amount.toFixed(2)} off`;
  }
}

export function formatDistance(miles: number): string {
  return `${miles.toFixed(1)} mi`;
}

export function formatExpiry(expiresAt: string | null, now: Date = new Date()): string {
  if (!expiresAt) return 'No end date';
  const expiry = new Date(expiresAt);
  const days = Math.ceil((expiry.getTime() - now.getTime()) / MS_PER_DAY);
  if (days <= 0) return 'Expired';
  if (days === 1) return 'Expires today';
  if (days <= 7) return `Expires in ${days} days`;
  return `Expires ${expiry.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
}

export function formatRedemptionLimit({
  maxRedemptionsPerMember: max,
  limitPeriod,
}: DealTerms): string {
  const times = max === 1 ? 'Once' : `${max} times`;
  return limitPeriod === 'lifetime'
    ? `${times} per member`
    : `${times} per member, per ${limitPeriod}`;
}

export function formatBlackoutDays(days: readonly Weekday[]): string {
  if (days.length === 0) return 'Valid every day';
  const sorted = [...days].sort((a, b) => a - b);
  return `Not valid on ${sorted.map((d) => WEEKDAY_SHORT[d]).join(', ')}`;
}

/** "07:30" → "7:30 AM"; "24:00" → "Midnight". */
function formatTime(time: string): string {
  const [hourText = '0', minute = '00'] = time.split(':');
  const hour = Number(hourText);
  if (hour === 24 || (hour === 0 && minute === '00')) return 'Midnight';
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return minute === '00' ? `${displayHour} ${suffix}` : `${displayHour}:${minute} ${suffix}`;
}

export function formatHours(hours: DayHours): string {
  if (hours.length === 0) return 'Closed';
  return hours
    .map(({ open, close }) =>
      open === '00:00' && close === '24:00'
        ? 'Open 24 hours'
        : `${formatTime(open)} – ${formatTime(close)}`,
    )
    .join(', ');
}

export function weekdayName(day: Weekday): string {
  return WEEKDAY_LONG[day];
}

export function todayWeekday(now: Date = new Date()): Weekday {
  return now.getDay() as Weekday;
}

export function formatAddress({ address }: BusinessLocation): string {
  return `${address.street}, ${address.city}, ${address.region} ${address.postalCode}`;
}

export function greeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
