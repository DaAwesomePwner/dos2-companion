import { useRef, useState } from 'react';
import { Check, Copy, Download, Upload } from 'lucide-react';
import type { ImportResult } from '../state/profileStore';

interface BackupSectionProps {
  onExportJson: () => string;
  onImportJson: (rawJson: string) => ImportResult;
}

export function BackupSection({ onExportJson, onImportJson }: BackupSectionProps) {
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [copySuccess, setCopySuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDownloadBackup = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dos2-grimoire-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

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

  const handleImportText = () => {
    const result = onImportJson(importText);
    if (result.ok) {
      setImportFeedback({ ok: true, message: result.summary });
      setImportText('');
    } else {
      setImportFeedback({ ok: false, message: result.error });
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = onImportJson(content);
      setImportFeedback({
        ok: result.ok,
        message: result.ok ? result.summary : result.error,
      });
    };
    reader.onerror = () => {
      setImportFeedback({ ok: false, message: 'Could not read the selected file.' });
    };
    reader.readAsText(file);
    e.target.value = '';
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
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={14} aria-hidden="true" />
          Upload File
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={handleFileImport}
        />
      </div>

      <label className="backup-paste">
        <span className="sr-only">Paste Grimoire JSON to import</span>
        <textarea
          rows={3}
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          placeholder="Or paste exported JSON here..."
        />
      </label>
      <button
        type="button"
        className="btn btn--gold btn--sm"
        onClick={handleImportText}
        disabled={importText.trim().length === 0}
      >
        Import Pasted JSON
      </button>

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
