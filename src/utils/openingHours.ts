import type { DayHours, OpeningHours, Weekday, WeekHours } from '@/data/models';

const MINUTES_PER_DAY = 24 * 60;

/** "HH:mm" → minutes since midnight. "24:00" is the end of the day. */
function toMinutes(time: string): number {
  const [hours = '0', minutes = '0'] = time.split(':');
  return Number(hours) * 60 + Number(minutes);
}

/** Opening and closing minutes; closing passes 24h when a business stays open past midnight. */
function toRange({ open, close }: OpeningHours): { start: number; end: number } {
  const start = toMinutes(open);
  const end = toMinutes(close);
  return { start, end: end <= start ? end + MINUTES_PER_DAY : end };
}

/**
 * Whether a business is open at `now`, in the phone's local time. Used by the sample data;
 * live deals are checked by the database, in the business's own time zone.
 */
export function isOpenAt(hours: WeekHours, now: Date = new Date()): boolean {
  const today = now.getDay() as Weekday;
  const yesterday = ((today + 6) % 7) as Weekday;
  const minutes = now.getHours() * 60 + now.getMinutes();

  const isWithin = (day: DayHours, minute: number) =>
    day.some((period) => {
      const { start, end } = toRange(period);
      return minute >= start && minute < end;
    });

  // Just after midnight, a place can still be open on yesterday's hours.
  return isWithin(hours[today], minutes) || isWithin(hours[yesterday], minutes + MINUTES_PER_DAY);
}
