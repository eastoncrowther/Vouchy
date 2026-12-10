import type { Area, Coordinates } from '@/data/models';

const EARTH_RADIUS_MILES = 3958.8;
/** Beyond this, someone is visiting or planning ahead, so distances from them aren't useful. */
const MAX_MILES_FROM_AREA = 50;

/** Used until the real areas load, and whenever they can't be. */
export const DEFAULT_AREA: Area = {
  id: 'summerlin',
  name: 'Summerlin',
  latitude: 36.15,
  longitude: -115.333,
};

function milesBetween(a: Coordinates, b: Coordinates): number {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const h =
    Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
}

export interface SearchOrigin {
  areaName: string;
  /** Where distances are measured from. */
  near: Coordinates;
}

/** Measures from the person when they are in or near an area, otherwise from the default area. */
export function resolveOrigin(areas: readonly Area[], position: Coordinates | null): SearchOrigin {
  const fallback = areas.find((area) => area.id === DEFAULT_AREA.id) ?? areas[0] ?? DEFAULT_AREA;
  const fromFallback = { areaName: fallback.name, near: fallback };
  if (!position) return fromFallback;

  const candidates = areas.length > 0 ? areas : [DEFAULT_AREA];
  const nearest = candidates
    .map((area) => ({ area, miles: milesBetween(position, area) }))
    .reduce((best, next) => (next.miles < best.miles ? next : best));
  return nearest.miles <= MAX_MILES_FROM_AREA
    ? { areaName: nearest.area.name, near: position }
    : fromFallback;
}
