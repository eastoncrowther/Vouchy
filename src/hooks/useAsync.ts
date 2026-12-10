import { useEffect, useState } from 'react';

export type AsyncState<T> =
  | { status: 'loading'; data: undefined; error: undefined }
  | { status: 'success'; data: T; error: undefined }
  | { status: 'error'; data: undefined; error: Error };

export type AsyncResult<T> = AsyncState<T> & { reload: () => void };

interface Settled<T> {
  load: () => Promise<T>;
  attempt: number;
  outcome: { ok: true; data: T } | { ok: false; error: Error };
}

const LOADING = { status: 'loading', data: undefined, error: undefined } as const;

/**
 * Runs `load` and tracks its state. `load` must be memoized (`useCallback`):
 * a new function identity triggers a new request. Pass `null` to stay loading until ready. Results from superseded
 * requests are discarded, so fast category switches never show stale data.
 */
export function useAsync<T>(load: (() => Promise<T>) | null): AsyncResult<T> {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    if (!load) return;
    let active = true;
    load().then(
      (data) => active && setSettled({ load, attempt, outcome: { ok: true, data } }),
      (error: unknown) =>
        active &&
        setSettled({
          load,
          attempt,
          outcome: { ok: false, error: error instanceof Error ? error : new Error(String(error)) },
        }),
    );
    return () => {
      active = false;
    };
  }, [load, attempt]);

  const reload = () => setAttempt((n) => n + 1);
  const isCurrent = settled?.load === load && settled.attempt === attempt;

  if (!settled || !isCurrent) return { ...LOADING, reload };
  return settled.outcome.ok
    ? { status: 'success', data: settled.outcome.data, error: undefined, reload }
    : { status: 'error', data: undefined, error: settled.outcome.error, reload };
}
