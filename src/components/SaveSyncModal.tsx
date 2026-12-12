import { useState } from 'react';
import { FileSearch, FolderOpen, RefreshCw } from 'lucide-react';
import { supportsSaveFolderSync } from '../save/folderSync';
import type { SyncOptions } from '../save/sync/session';
import { useSaveSync } from '../save/useSaveSync';
import { Review } from './saveSync/Review';

interface SaveSyncModalProps extends SyncOptions {
  onClose: () => void;
  storageWarning?: string;
}

export default function SaveSyncModal(props: SaveSyncModalProps) {
  const { activeProfile, storageWarning, onClose } = props;
  const { session, busy, error, preview, folder, folderWarning, profileChanged } = useSaveSync(props);
  const [dragging, setDragging] = useState(false);
  const [warning, setWarning] = useState<string>();
  const count = preview ? preview.entries.size + preview.settings.size + preview.selectedSteps.size : 0;

  function apply() {
    if (!preview || storageWarning) return;
    const saved = session.apply(preview);
    if (saved?.warning) setWarning(saved.warning);
    else if (saved?.ok) onClose();
  }

  if (warning) {
    return (
      <div className="sync-body">
        <p role="alert">{warning} Close this dialog for storage recovery options.</p>
        <button type="button" className="btn btn--subtle" onClick={onClose}>Close</button>
      </div>
    );
  }

  return (
    <>
      <div className="sync-body">
        <p>
          Preview changes to <strong><bdi>{activeProfile.name}</bdi></strong>. Files stay on this device.
          The reader checks known journal, skill and item records. Coverage is partial.
          Sync leaves the game save and Steam achievements untouched.
        </p>
        {profileChanged && !preview && (
          <p role="alert">Profile changed. Choose a save again to preview it for this profile.</p>
        )}
        <div className={'sync-drop' + (dragging ? ' sync-drop--active' : '')}
          onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const files = event.dataTransfer.files;
            void session.request({ kind: 'drop', file: files.length === 1 ? files[0] : undefined });
          }}>
          <FileSearch className="text-gold" size={22} aria-hidden="true" />
          <strong>Drop one .lsv file here</strong>
          <button type="button" className="btn btn--gold-outline"
            onClick={() => session.request({ kind: 'file' })}>Choose .lsv file</button>
        </div>
        {supportsSaveFolderSync() && (
          <section className="sync-panel">
            <h3>Latest save {folder && <>· <bdi>{folder.name}</bdi></>}</h3>
            <p>Link <code>Savegames/Story</code> for read-only access. This browser remembers the
              folder. Each scan previews the most recently modified .lsv file.</p>
            <div className="sync-actions">
              {folder && (
                <button type="button" className="btn btn--gold-outline btn--sm"
                  onClick={() => session.request({ kind: 'rescan' })}>
                  <RefreshCw size={14} aria-hidden="true" /> Rescan folder
                </button>
              )}
              <button type="button" className="btn btn--subtle btn--sm"
                onClick={() => session.request({ kind: 'folder' })}>
                <FolderOpen size={14} aria-hidden="true" /> {folder ? 'Change folder' : 'Link folder'}
              </button>
              {folder && <button type="button" className="btn btn--subtle btn--sm"
                onClick={session.unlink}>Unlink</button>}
            </div>
            {folderWarning && <p role="alert">{folderWarning}</p>}
          </section>
        )}
        {preview && (
          <Review preview={preview} busy={Boolean(busy)}
            choose={(choice) => session.choose(preview, choice)}
            loadSteps={() => session.request('steps', preview)} />
        )}
      </div>
      <div className="sync-footer">
        {storageWarning && (
          <p role="alert">{storageWarning} Close this dialog for storage recovery options.</p>
        )}
        {error && error !== storageWarning && <p role="alert">{error}</p>}
        <div className="sync-actions">
          {busy ? (
            <>
              <span role="status">{busy}</span>
              <button type="button" className="btn btn--subtle" onClick={session.cancel}>Cancel</button>
            </>
          ) : <span>{preview ? count + ' selected' : 'Ready for a local save'}</span>}
          <button type="button" className="btn btn--gold"
            disabled={!preview || Boolean(busy || storageWarning)} onClick={apply}>
            {preview && !count ? 'Apply sync record only' : 'Apply selection'}
          </button>
        </div>
      </div>
    </>
  );
}
