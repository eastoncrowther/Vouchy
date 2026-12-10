/** 0 = Sunday … 6 = Saturday, matching `Date#getDay()`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface OpeningHours {
  /** 24h local time, "HH:mm". A close at or before open falls on the next day. */
  open: string;
  close: string;
}

/** Open periods for one day, in order. Empty means closed. */
export type DayHours = readonly OpeningHours[];

/** Indexed by `Weekday`. */
export type WeekHours = readonly [
  DayHours,
  DayHours,
  DayHours,
  DayHours,
  DayHours,
  DayHours,
  DayHours,
];

export interface Address {
  street: string;
  city: string;
  region: string;
  postalCode: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** A place Vouchy operates in. Coordinates are its center. */
export interface Area extends Coordinates {
  id: string;
  name: string;
}

/** One physical location of a business. */
export interface BusinessLocation {
  id: string;
  /** Tells locations of one business apart, e.g. "Henderson". */
  name: string | null;
  address: Address;
  hours: WeekHours;
  distanceMiles: number;
}
