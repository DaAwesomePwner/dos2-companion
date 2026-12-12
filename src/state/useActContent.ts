import { useSyncExternalStore } from 'react';
import { loadAct, type ActContent } from '../data/actLoader';
import type { ActId } from '../types/grimoire';

type Snapshot = 'loading' | 'failed' | ActContent;

// Each act owns its own snapshot. Slow imports can populate the cache after
// navigation, but can never publish into the newly selected act's view.
export function createActResource(load: () => Promise<ActContent>) {
  const listeners = new Set<() => void>();
  let snapshot: Snapshot = 'loading';
  let started = false;

  function publish(value: Snapshot) {
    snapshot = value;
    listeners.forEach((listener) => listener());
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (!started) {
        started = true;
        load().then(publish, () => publish('failed'));
      }
      return () => listeners.delete(listener);
    },
  };
}

const resources: Record<ActId, ReturnType<typeof createActResource>> = {
  act1: createActResource(() => loadAct('act1')),
  act2: createActResource(() => loadAct('act2')),
  act3: createActResource(() => loadAct('act3')),
  act4: createActResource(() => loadAct('act4')),
};

const idle = { subscribe: () => () => {}, getSnapshot: () => null };

export function useActContent(act: ActId | null) {
  const resource = act ? resources[act] : idle;
  return useSyncExternalStore<Snapshot | null>(
    resource.subscribe, resource.getSnapshot, resource.getSnapshot,
  );
}
