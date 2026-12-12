import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Upload } from 'lucide-react';
import { ALL_ENTRIES } from '../data';
import { createBackupReview, type BackupPreview } from '../state/profile/review';
import type { ImportResult, ProfileDraft } from '../state/profileStore';
import type { GrimoireAccountState } from '../types/grimoire';

const achievementIds = new Set(
  ALL_ENTRIES.filter((e) => e.category === 'achievement').map((e) => e.id),
);

export function downloadJson(json: string, label = 'backup') {
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `dos2-grimoire-${label}-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

interface BackupSectionProps {
  draft?: ProfileDraft;
  onImported?: (state: GrimoireAccountState) => void;
  onExportJson: () => string;
  onImportJson: (rawJson: string) => ImportResult;
}

export function RestorePreview({ preview, onConfirm, onCancel }: {
  preview: BackupPreview;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { before, after, kind } = preview;
  const replace = kind === 'replace';
  const current = before.profiles === 1
    ? 'your current save profile'
    : `all ${before.profiles} current save profiles`;
  const incoming = `${after.profiles} profile${after.profiles === 1 ? '' : 's'}`;
  return (
    <>
      <div className="inline-alert inline-alert--amber" role="status">
        <div style={{ overflowWrap: 'anywhere' }}>
          <strong>{preview.source}</strong>
          <p>
            {replace
              ? `Replace ${current} with ${incoming} from this backup. This cannot be undone.`
              : `Add one profile and keep ${current}.`}
          </p>
          Active profile: {preview.activeName}<br />
          Steam achievements: {before.achievements} → {after.achievements}<br />
          Tracked entries: {before.entries} → {after.entries}<br />
          Notes: {before.notes} → {after.notes}<br />
          Tactician steps: {before.steps} → {after.steps}<br />
          Spoiler mode: {preview.spoilerMode}
          <p>Unsaved profile edits will be discarded.</p>
        </div>
      </div>
      <div className="backup-box__btns">
        <button type="button" className="btn btn--gold btn--sm" onClick={onConfirm}>
          {replace ? 'Confirm replacement' : 'Confirm import'}
        </button>
        <button type="button" className="btn btn--subtle btn--sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </>
  );
}

export function BackupSection({ onExportJson, onImportJson, draft, onImported }: BackupSectionProps) {
  const [review] = useState(() => createBackupReview(achievementIds));
  const [preview, setPreview] = useState<BackupPreview | null>(null);
  useEffect(() => {
    setPreview(null);
    return review.cancel;
  }, [review, onExportJson, draft]);

  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [copySuccess, setCopySuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDownloadBackup = () => downloadJson(onExportJson());

  const handleCopyBackup = async () => {
    try {
      await navigator.clipboard.writeText(onExportJson());
      setCopySuccess(true);
      window.setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      setImportFeedback({
        ok: false,
        message: 'Clipboard copy unavailable — use Export JSON instead.',
      });
    }
  };

  const cancel = () => {
    review.cancel();
    setPreview(null);
    setImportFeedback(null);
  };

  const showPreview = async (input: string | File) => {
    cancel();
    const result = await review.preview(input, onExportJson());
    if (!result) return;
    if (result.ok) setPreview(result);
    else setImportFeedback({ ok: false, message: result.error });
  };

  const confirm = () => {
    if (!preview) return;
    const result = preview.confirm(onExportJson(), onImportJson);
    setPreview(null);
    if (result.ok) {
      setImportFeedback({ ok: !result.warning, message: result.warning ?? result.summary });
      setImportText('');
      onImported?.(result.state);
    } else {
      setImportFeedback({ ok: false, message: result.error });
    }
  };

  return (
    <div className="backup-box">
      <h4>JSON Backup &amp; Transfer</h4>
      <p className="text-muted text-sm">
        Export all profiles and Steam achievements to JSON, or import a backup or single save
        profile.
      </p>
      <div className="backup-box__btns">
        <button
          type="button"
          className="btn btn--gold-outline btn--sm"
          onClick={handleDownloadBackup}
        >
          <Download size={14} aria-hidden="true" />
          Export JSON
        </button>
        <button type="button" className="btn btn--subtle btn--sm" onClick={handleCopyBackup}>
          {copySuccess ? (
            <Check size={14} aria-hidden="true" />
          ) : (
            <Copy size={14} aria-hidden="true" />
          )}
          {copySuccess ? 'Copied' : 'Copy JSON'}
        </button>
        <button
          type="button"
          className="btn btn--subtle btn--sm"
          onClick={() => {
            cancel();
            fileInputRef.current?.click();
          }}
        >
          <Upload size={14} aria-hidden="true" />
          Upload File
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          aria-label="Select a JSON backup"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void showPreview(file);
            else cancel();
          }}
        />
      </div>

      <label className="backup-paste">
        <span className="sr-only">Paste Grimoire JSON to import</span>
        <textarea
          rows={3}
          value={importText}
          onChange={(e) => {
            cancel();
            setImportText(e.target.value);
          }}
          placeholder="Or paste exported JSON here..."
        />
      </label>
      <button
        type="button"
        className="btn btn--gold btn--sm"
        onClick={() => showPreview(importText)}
        disabled={importText.trim().length === 0}
      >
        Preview Pasted JSON
      </button>

      {preview && <RestorePreview preview={preview} onConfirm={confirm} onCancel={cancel} />}
      {importFeedback && (
        <div
          className={`inline-alert ${
            importFeedback.ok ? 'inline-alert--emerald' : 'inline-alert--crimson'
          }`}
          role="status"
        >
          {importFeedback.message}
        </div>
      )}
    </div>
  );
}
