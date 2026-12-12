import { AlertTriangle, Undo2 } from 'lucide-react';
import type { useGrimoireStore } from '../state/profileStore';
import { downloadJson } from './BackupSection';
import '../styles/storage.css';

type StorageControls = Pick<ReturnType<typeof useGrimoireStore>,
  'storageIssue' | 'unsaved' | 'exportJson' | 'resolveStorageIssue' |
  'canUndoSaveSync' | 'undoSaveSync' | 'activeProfile'>;

export function StorageNotice({ store }: { store: StorageControls }) {
  const { storageIssue: issue, unsaved, resolveStorageIssue: resolve } = store;
  const undo = store.canUndoSaveSync && (
    <button className="btn btn--gold-outline btn--sm" onClick={store.undoSaveSync}>
      <Undo2 size={14} aria-hidden="true" /> Undo save sync
    </button>
  );
  if (!issue) {
    if (!undo) return null;
    return (
      <div className="storage-notice" role="status">
        <span>Last save sync for <strong>{store.activeProfile.name}</strong> can be undone
          until you edit this profile or sync again.</span>
        {undo}
      </div>
    );
  }

  const { raw, backupRaw } = issue;
  function confirm(choice: 'load' | 'restore' | 'replace', action: string) {
    if (window.confirm(action + ' Export a copy first if you want to keep both.')) resolve(choice);
  }

  return (
    <section className="storage-notice storage-notice--warning" aria-label="Storage recovery">
      <AlertTriangle size={19} aria-hidden="true" />
      <div role="alert">
        <strong>{issue.message}</strong>{' '}
        {unsaved ? 'Your changes are only in this tab. Export them before leaving.' :
          issue.kind !== 'backup' && 'Saving is paused.'}
      </div>
      <div className="storage-notice__actions">
        <button className="btn btn--gold-outline btn--sm"
          onClick={() => downloadJson(store.exportJson(), 'current')}>Export current JSON</button>
        {raw !== undefined && issue.canReplace && (
          <button className="btn btn--subtle btn--sm"
            onClick={() => downloadJson(raw, 'original')}>Export original data</button>
        )}
        {backupRaw !== undefined && backupRaw !== raw && (
          <button className="btn btn--subtle btn--sm"
            onClick={() => downloadJson(backupRaw, 'recovery')}>Export recovery copy</button>
        )}
        {undo}
        {issue.canReplace ? (
          <>
            {issue.stored && (
              <button className="btn btn--gold btn--sm" onClick={() => confirm('load',
                'Discard all changes in this tab and load the browser profiles?')}>
                Load browser profiles ({issue.stored.profiles.length})
              </button>
            )}
            {issue.recovery && !issue.stored && (
              <button className="btn btn--gold btn--sm" onClick={() => confirm('restore',
                'Replace browser data and discard changes in this tab using the recovery copy?')}>
                Restore last good copy ({issue.recovery.profiles.length})
              </button>
            )}
            <button className="btn btn--subtle btn--sm" onClick={() => confirm('replace',
              'Overwrite all browser profiles and the recovery copy with the profiles in this tab?')}>
              Replace browser data with this tab
            </button>
          </>
        ) : (
          <button className="btn btn--gold btn--sm" onClick={() => resolve('retry')}>
            {unsaved || issue.kind === 'backup' ? 'Retry saving' : 'Retry storage'}
          </button>
        )}
      </div>
    </section>
  );
}
