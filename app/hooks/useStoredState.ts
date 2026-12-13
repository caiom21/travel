"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Map<string, Set<() => void>>();
const snapshotCache = new Map<string, { raw: string | null; value: unknown }>();

function emitChange(key: string) {
  const subs = listeners.get(key);
  if (!subs) return;
  for (const cb of subs) {
    cb();
  }
}

export function useStoredState<T>(key: string, fallbackValue: T): [T, (updater: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback(
    (callback: () => void) => {
      let subs = listeners.get(key);
      if (!subs) {
        subs = new Set();
        listeners.set(key, subs);
      }
      subs.add(callback);

      const onStorage = (e: StorageEvent) => {
        if (e.key === key) {
          snapshotCache.delete(key);
          callback();
        }
      };
      window.addEventListener("storage", onStorage);

      return () => {
        subs?.delete(callback);
        window.removeEventListener("storage", onStorage);
      };
    },
    [key]
  );

  const getSnapshot = useCallback((): T => {
    try {
      const raw = window.localStorage.getItem(key);
      const cached = snapshotCache.get(key);
      if (cached && cached.raw === raw) {
        return cached.value as T;
      }
      if (raw !== null) {
        const parsed = JSON.parse(raw) as T;
        snapshotCache.set(key, { raw, value: parsed });
        return parsed;
      }
      snapshotCache.set(key, { raw: null, value: fallbackValue });
      return fallbackValue;
    } catch {
      return fallbackValue;
    }
  }, [key, fallbackValue]);

  const getServerSnapshot = useCallback((): T => fallbackValue, [fallbackValue]);

  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setState = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const nextValue =
        typeof updater === "function"
          ? (updater as (prev: T) => T)(current)
          : updater;

      try {
        const serialized = JSON.stringify(nextValue);
        window.localStorage.setItem(key, serialized);
        snapshotCache.set(key, { raw: serialized, value: nextValue });
      } catch {
        // Ignore storage quota or serialization errors
      }
      emitChange(key);
    },
    [key, getSnapshot]
  );

  return [state, setState];
}
