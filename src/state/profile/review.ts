import type { GrimoireAccountState } from '../../types/grimoire';
import { importGrimoireStateJson, type ImportResult } from './backup';
import { getActiveProfile } from './profiles';

function counts(state: GrimoireAccountState) {
  return {
    profiles: state.profiles.length,
    achievements: Object.values(state.accountAchievements).filter(Boolean).length,
    entries: state.profiles.reduce((sum, p) => sum + Object.keys(p.entries).length, 0),
    notes: state.profiles.reduce((sum, p) => sum + Object.keys(p.notes).length, 0),
    steps: state.profiles.reduce((sum, p) => sum + Object.keys(p.tacticianProgress).length, 0),
  };
}

export interface BackupPreview {
  ok: true;
  source: string;
  kind: 'replace' | 'append';
  before: ReturnType<typeof counts>;
  after: ReturnType<typeof counts>;
  activeName: string;
  spoilerMode: GrimoireAccountState['globalSpoilerMode'];
  confirm: (currentJson: string, apply: (json: string) => ImportResult) => ImportResult;
}

type ReviewResult = BackupPreview | { ok: false; error: string };

/** One review per modal. Editing, cancelling or starting a new read retires older confirmations. */
export function createBackupReview(achievementIds: ReadonlySet<string>) {
  let revision = 0;

  function cancel() {
    revision++;
  }

  async function preview(
    input: string | Pick<File, 'text' | 'name'>,
    snapshot: string,
  ): Promise<ReviewResult | null> {
    const request = ++revision;
    let raw: string;
    try {
      raw = typeof input === 'string' ? input : await input.text();
    } catch {
      if (revision !== request) return null;
      return { ok: false, error: 'Could not read the selected file.' };
    }
    if (revision !== request) return null;

    // The snapshot comes from this store's export callback, never from the selected file.
    const current: GrimoireAccountState = JSON.parse(snapshot);
    const result = importGrimoireStateJson(current, raw, achievementIds);
    if (!result.ok) return result;

    return {
      ok: true,
      source: typeof input === 'string' ? 'Pasted JSON' : input.name,
      kind: result.kind,
      before: counts(current),
      after: counts(result.state),
      activeName: getActiveProfile(result.state).name,
      spoilerMode: result.state.globalSpoilerMode,
      confirm(currentJson, apply) {
        const active = request === revision;
        if (active) cancel();
        if (!active || currentJson !== snapshot) {
          return { ok: false, error: 'This preview is out of date. Preview the backup again.' };
        }
        return apply(raw);
      },
    };
  }

  return { cancel, preview };
}
