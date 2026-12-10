import * as Location from 'expo-location';
import {
  createContext,
  type PropsWithChildren,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { Area, Coordinates } from '@/data/models';
import { dealsRepository } from '@/data/repositories';
import { resolveOrigin } from '@/utils/areas';

/** Don't hold up the first deals for longer than this while the phone finds itself. */
const FIRST_POSITION_TIMEOUT_MS = 3000;

interface SearchOriginContextValue {
  areaName: string;
  /** Where to measure distances from; `null` for a moment at launch while it is worked out. */
  near: Coordinates | null;
  /** Looks up the position again, e.g. on pull-to-refresh. */
  refresh: () => void;
}

const SearchOriginContext = createContext<SearchOriginContextValue | null>(null);

/** Rounded to about 100 m: enough for sorting, and small movements don't reload the list. */
function round({ latitude, longitude }: Coordinates): Coordinates {
  return { latitude: Number(latitude.toFixed(3)), longitude: Number(longitude.toFixed(3)) };
}

async function readPosition(): Promise<Coordinates | null> {
  try {
    const { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return round(coords);
  } catch {
    // Location services are off or no fix is available.
    return null;
  }
}

/**
 * Decides where distances are measured from: the person's position if they share it,
 * otherwise the center of Summerlin. The position is only sent with searches, never stored.
 */
export function SearchOriginProvider({ children }: PropsWithChildren) {
  const [areas, setAreas] = useState<readonly Area[]>([]);
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [isReady, setIsReady] = useState(false);

  const locate = useCallback(async () => {
    const next = await readPosition();
    if (next) setPosition(next);
    setIsReady(true);
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const start = async () => {
      const current = await Location.getForegroundPermissionsAsync();
      if (current.granted) {
        timer = setTimeout(() => setIsReady(true), FIRST_POSITION_TIMEOUT_MS);
        await locate();
        return;
      }
      // Show deals around the default area right away, behind the permission prompt.
      setIsReady(true);
      if (!current.canAskAgain) return;
      const answer = await Location.requestForegroundPermissionsAsync();
      if (answer.granted) await locate();
    };

    start().catch(() => setIsReady(true));
    // On failure the built-in default area stays in use.
    dealsRepository.getAreas().then(setAreas, () => undefined);
    return () => clearTimeout(timer);
  }, [locate]);

  const refresh = useCallback(() => {
    Location.getForegroundPermissionsAsync().then(
      ({ granted }) => (granted ? locate() : setPosition(null)),
      () => undefined,
    );
  }, [locate]);

  const origin = resolveOrigin(areas, position);
  const { latitude, longitude } = origin.near;
  // Compared by value, so the area list arriving doesn't reload deals that are already right.
  const near = useMemo(() => ({ latitude, longitude }), [latitude, longitude]);

  const value: SearchOriginContextValue = {
    areaName: origin.areaName,
    near: isReady ? near : null,
    refresh,
  };

  return <SearchOriginContext value={value}>{children}</SearchOriginContext>;
}

export function useSearchOrigin(): SearchOriginContextValue {
  const context = use(SearchOriginContext);
  if (!context) throw new Error('useSearchOrigin must be used within SearchOriginProvider');
  return context;
}
