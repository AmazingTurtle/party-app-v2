'use client';

import { useCallback, useRef, useSyncExternalStore } from 'react';
import {
  createRandomPool,
  type RandomPool,
  type RandomPoolState,
} from '@/games/random-pool/random-pool';

export type SessionRandomPoolId =
  | 'big-kings-cup/cards'
  | 'bus-driver/cards'
  | 'five-seconds/questions'
  | 'never-have-i-ever/categorized-questions'
  | 'truth-or-dare/dare'
  | 'truth-or-dare/truth'
  | 'wer-wuerde-eher/questions';

export interface UseSessionRandomPoolOptions<T> {
  getKey: (item: T) => string;
  id: SessionRandomPoolId;
}

interface StoredRandomPoolState {
  version: 1;
  drawnKeys: string[];
  lastDrawnKey: string | null;
}

const storageKeyPrefix = 'party-app.random-pool.v1';

function subscribeToHydration() {
  return () => undefined;
}

function getClientHydrationSnapshot() {
  return true;
}

function getServerHydrationSnapshot() {
  return false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown) => typeof item === 'string')
  );
}

function parseStoredState(value: unknown): RandomPoolState | undefined {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !isStringArray(value.drawnKeys) ||
    new Set(value.drawnKeys).size !== value.drawnKeys.length ||
    (value.lastDrawnKey !== null && typeof value.lastDrawnKey !== 'string') ||
    (value.drawnKeys.length === 0
      ? value.lastDrawnKey !== null
      : typeof value.lastDrawnKey !== 'string' ||
        !value.drawnKeys.includes(value.lastDrawnKey))
  ) {
    return undefined;
  }

  return {
    drawnKeys: value.drawnKeys,
    lastDrawnKey: value.lastDrawnKey,
  };
}

function readStoredState(
  storage: Storage,
  storageKey: string,
): RandomPoolState | undefined {
  try {
    const serializedState = storage.getItem(storageKey);

    if (serializedState === null) {
      return undefined;
    }

    return parseStoredState(JSON.parse(serializedState));
  } catch {
    return undefined;
  }
}

function serializeState(state: RandomPoolState): StoredRandomPoolState {
  return {
    version: 1,
    drawnKeys: [...state.drawnKeys],
    lastDrawnKey: state.lastDrawnKey,
  };
}

function getSessionStorage(): Storage | undefined {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

export function getSessionRandomPoolStorageKey(id: SessionRandomPoolId) {
  return `${storageKeyPrefix}.${id}`;
}

export function createSessionRandomPoolHistory(id: SessionRandomPoolId) {
  const storage = getSessionStorage();
  const storageKey = getSessionRandomPoolStorageKey(id);
  let canPersist = storage !== undefined;

  return {
    read() {
      return storage === undefined
        ? undefined
        : readStoredState(storage, storageKey);
    },
    write(state: RandomPoolState) {
      if (storage !== undefined && canPersist) {
        try {
          storage.setItem(storageKey, JSON.stringify(serializeState(state)));
        } catch {
          canPersist = false;
        }
      }
    },
  };
}

export function useSessionRandomPool<T extends NonNullable<unknown>>(
  poolItems: readonly T[],
  { getKey, id }: UseSessionRandomPoolOptions<T>,
): (() => T) | undefined {
  const poolRef = useRef<RandomPool<T>>(undefined);
  const historyRef =
    useRef<ReturnType<typeof createSessionRandomPoolHistory>>(undefined);
  const configurationRef = useRef<{
    getKey: (item: T) => string;
    poolItems: readonly T[];
    id: SessionRandomPoolId;
  }>(undefined);
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  const draw = useCallback(() => {
    const currentConfiguration = configurationRef.current;
    let pool = poolRef.current;

    if (
      pool === undefined ||
      currentConfiguration?.getKey !== getKey ||
      currentConfiguration.poolItems !== poolItems ||
      currentConfiguration.id !== id
    ) {
      const history = createSessionRandomPoolHistory(id);
      const initialState = history.read();
      historyRef.current = history;
      pool = createRandomPool(poolItems, {
        getKey,
        ...(initialState === undefined ? {} : { initialState }),
      });
      poolRef.current = pool;
      configurationRef.current = { getKey, poolItems, id };
    }

    const item = pool.draw();
    historyRef.current?.write(pool.getState());

    return item;
  }, [getKey, id, poolItems]);

  return isHydrated ? draw : undefined;
}
