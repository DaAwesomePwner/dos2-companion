import { useLayoutEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createSyncSession, type SyncOptions } from './sync/session';

export function useSaveSync({ activeProfile, allEntries, onApplySync }: SyncOptions) {
  const [originalProfile] = useState(activeProfile);
  const session = useMemo(() => createSyncSession({ activeProfile, allEntries, onApplySync }),
    [activeProfile, allEntries, onApplySync]);
  // Dispose at commit, before stale picker/worker callbacks can publish.
  useLayoutEffect(session.mount, [session]);
  const view = useSyncExternalStore(session.subscribe, session.getSnapshot, session.getSnapshot);
  return { ...view, session, profileChanged: originalProfile !== activeProfile };
}
