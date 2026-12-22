import { useCallback, useEffect, useRef, useState } from 'react';
import type { Data } from './domain/types';
import { storage } from './storage';

/** The whole diary in memory. A change shows on screen only after it is safely written. */
export function useDiary() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const latest = useRef<Data | null>(null);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    let alive = true;
    storage.load().then(
      (loaded) => {
        if (!alive) return;
        latest.current = loaded;
        setData(loaded);
      },
      (e) => alive && setError(String(e?.message ?? e)),
    );
    return () => { alive = false; };
  }, []);

  const change = useCallback((edit: (data: Data) => Data) => {
    queue.current = queue.current.then(async () => {
      const before = latest.current;
      if (!before) return;
      try {
        const after = edit(before);
        await storage.save(before, after);
        latest.current = after;
        setData(after);
        setError('');
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    });
  }, []);

  return { data, error, change };
}
