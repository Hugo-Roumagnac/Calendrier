import { useCallback, useEffect, useMemo, useState } from 'react';
import { getRealAdventDay, TOTAL_DAYS } from '../lib/dates';
import { readJSON, writeJSON, removeKey, STORAGE_KEYS } from '../lib/storage';

export interface TestSettings {
  /** Jour simulé (1→24) ou null pour utiliser la vraie date. */
  simulatedDay: number | null;
  /** Débloque tous les coffrets, quelle que soit la date. */
  unlockAll: boolean;
}

/** Le Mode Test n'existe que sur la version test et en local (npm run dev). */
export const TEST_TOOLS_ENABLED = __TEST_BUILD__ || import.meta.env.DEV;

/** Sur la version test, tous les coffrets sont débloqués par défaut. */
const DEFAULT_TEST: TestSettings = { simulatedDay: null, unlockAll: __TEST_BUILD__ };

/** État central : coffrets ouverts, date effective, réglages du Mode Test. */
export function useAdvent() {
  // Version test : rien n'est mémorisé, les coffrets se referment à chaque actualisation.
  // Production : les coffrets ouverts sont gardés dans le localStorage.
  const [opened, setOpened] = useState<number[]>(() =>
    __TEST_BUILD__ ? [] : readJSON<number[]>(STORAGE_KEYS.opened, []),
  );
  // En production, les réglages de test sont ignorés : la vraie date fait toujours foi.
  const [test, setTest] = useState<TestSettings>(() =>
    TEST_TOOLS_ENABLED
      ? { ...DEFAULT_TEST, ...readJSON<Partial<TestSettings>>(STORAGE_KEYS.test, {}) }
      : DEFAULT_TEST,
  );
  const [realDay, setRealDay] = useState(() => getRealAdventDay());

  // La date réelle est réévaluée chaque minute (minuit passe pendant que la page est ouverte).
  useEffect(() => {
    const id = window.setInterval(() => setRealDay(getRealAdventDay()), 60_000);
    const onVisible = () => document.visibilityState === 'visible' && setRealDay(getRealAdventDay());
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  useEffect(() => {
    if (!__TEST_BUILD__) writeJSON(STORAGE_KEYS.opened, opened);
  }, [opened]);
  useEffect(() => writeJSON(STORAGE_KEYS.test, test), [test]);

  const currentDay = test.simulatedDay ?? realDay;
  const testActive = test.simulatedDay !== null || test.unlockAll;

  const isUnlocked = useCallback(
    (day: number) => test.unlockAll || day <= currentDay,
    [test.unlockAll, currentDay],
  );
  const openedSet = useMemo(() => new Set(opened), [opened]);
  const isOpened = useCallback((day: number) => openedSet.has(day), [openedSet]);

  const markOpened = useCallback((day: number) => {
    setOpened((prev) => (prev.includes(day) ? prev : [...prev, day].sort((a, b) => a - b)));
  }, []);

  const openAll = useCallback(() => {
    setOpened(Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1));
  }, []);

  const resetProgress = useCallback(() => {
    removeKey(STORAGE_KEYS.opened);
    setOpened([]);
  }, []);

  const setSimulatedDay = useCallback((day: number | null) => {
    setTest((t) => ({ ...t, simulatedDay: day }));
  }, []);

  const setUnlockAll = useCallback((unlockAll: boolean) => {
    setTest((t) => ({ ...t, unlockAll }));
  }, []);

  const resetTest = useCallback(() => setTest(DEFAULT_TEST), []);

  return {
    opened,
    realDay,
    currentDay,
    test,
    testActive,
    isUnlocked,
    isOpened,
    markOpened,
    openAll,
    resetProgress,
    setSimulatedDay,
    setUnlockAll,
    resetTest,
  };
}

export type Advent = ReturnType<typeof useAdvent>;

/** Le bouton « Mode Test » n'apparaît que sur la version test et en local. */
export function useTestAccess(): boolean {
  return TEST_TOOLS_ENABLED;
}
