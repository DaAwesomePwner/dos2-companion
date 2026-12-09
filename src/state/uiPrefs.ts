import { useCallback, useEffect, useState } from 'react';

/**
 * UI-only preferences (layout density) live in their own localStorage key so they never
 * touch the versioned SaveProfile state in `profileStore.ts`.
 */
export type LayoutDensity = 'comfortable' | 'compact';

export const UI_PREFS_STORAGE_KEY = 'dos2-grimoire-ui';
export const DEFAULT_LAYOUT_DENSITY: LayoutDensity = 'comfortable';

type PrefsStorage = Pick<Storage, 'getItem' | 'setItem'>;

interface UiPrefs {
  density?: LayoutDensity;
}

function isLayoutDensity(value: unknown): value is LayoutDensity {
  return value === 'comfortable' || value === 'compact';
}

/** The browser's localStorage, or undefined during SSR / when access throws (privacy modes). */
function getDefaultStorage(): PrefsStorage | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}

function readPrefs(storage: PrefsStorage | undefined): UiPrefs {
  if (!storage) return {};
  try {
    const raw = storage.getItem(UI_PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as UiPrefs) : {};
  } catch {
    return {};
  }
}

export function loadLayoutDensity(storage: PrefsStorage | undefined = getDefaultStorage()): LayoutDensity {
  const density = readPrefs(storage).density;
  return isLayoutDensity(density) ? density : DEFAULT_LAYOUT_DENSITY;
}

/** Persists the density, keeping any other UI prefs in the key. Returns false if it couldn't save. */
export function saveLayoutDensity(
  density: LayoutDensity,
  storage: PrefsStorage | undefined = getDefaultStorage(),
): boolean {
  if (!storage || !isLayoutDensity(density)) return false;
  try {
    storage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify({ ...readPrefs(storage), density }));
    return true;
  } catch {
    return false;
  }
}

/** Layout density state, persisted to `dos2-grimoire-ui` and synced across open tabs. */
export function useLayoutDensity(): [LayoutDensity, (density: LayoutDensity) => void] {
  const [density, setDensityState] = useState<LayoutDensity>(() => loadLayoutDensity());

  const setDensity = useCallback((next: LayoutDensity) => {
    setDensityState(next);
    saveLayoutDensity(next);
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === UI_PREFS_STORAGE_KEY) setDensityState(loadLayoutDensity());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return [density, setDensity];
}
