import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { createBackupReview } from '../../state/profile/review';
import {
  createInitialState,
  createProfileInState,
  exportGrimoireStateJson,
  importGrimoireStateJson,
  toggleAccountAchievementInState,
} from '../../state/profileStore';
import { BackupSection, RestorePreview } from '../BackupSection';

const ids = new Set(['earned']);
const base = createProfileInState(createInitialState(), { name: 'Second' });
const snapshot = exportGrimoireStateJson(base);
const single = {
  name: 'Honour',
  entries: { earned: 'done' },
  notes: { quest: 'A note' },
  tacticianProgress: { step: true },
};
const backup = JSON.stringify({ version: 2, profiles: [single], accountAchievements: {} });
const file = { name: 'honour.json', text: async () => backup };
const apply = (raw: string) => importGrimoireStateJson(base, raw, ids);

describe('backup restore preview', () => {
  it('offers upload and paste without an initial confirmation or import', () => {
    const onImportJson = vi.fn(apply);
    const html = renderToStaticMarkup(
      <BackupSection onExportJson={() => snapshot} onImportJson={onImportJson} />,
    );
    expect(html).toContain('type="file"');
    expect(html).toContain('Preview Pasted JSON');
    expect(html).not.toContain('Confirm');
    expect(onImportJson).not.toHaveBeenCalled();
  });

  it.each(['paste', 'file'])('reviews a %s with counts, cancels and applies only once', async (source) => {
    const review = createBackupReview(ids);
    const input = source === 'paste' ? backup : file;
    const onImportJson = vi.fn(apply);
    const first = await review.preview(input, snapshot);
    if (!first?.ok) throw new Error('Expected a valid preview');
    const html = renderToStaticMarkup(
      <RestorePreview preview={first} onConfirm={vi.fn()} onCancel={review.cancel} />,
    );
    expect(html).toContain(source === 'paste' ? 'Pasted JSON' : file.name);
    expect(html).toContain('Replace all 2 current save profiles with 1');
    expect(html).toContain('Steam achievements: 0 → 0');
    expect(html).toContain('Tracked entries: 0 → 1');
    expect(html).toContain('Notes: 0 → 1');
    expect(html).toContain('Tactician steps: 0 → 1');
    expect(html).toContain('Confirm replacement');
    expect(html).toContain('Cancel');
    review.cancel();
    expect(first.confirm(snapshot, onImportJson).ok).toBe(false);

    const second = await review.preview(input, snapshot);
    if (!second?.ok) throw new Error('Expected a valid preview');
    expect(onImportJson).not.toHaveBeenCalled();
    expect(second.confirm(snapshot, onImportJson).ok).toBe(true);
    expect(second.confirm(snapshot, onImportJson).ok).toBe(false);
    expect(onImportJson).toHaveBeenCalledExactlyOnceWith(backup);
  });

  it('explains a non-destructive single import and rejects a stale account snapshot', async () => {
    const review = createBackupReview(ids);
    const preview = await review.preview(JSON.stringify(single), snapshot);
    if (!preview?.ok) throw new Error('Expected a valid preview');
    const html = renderToStaticMarkup(
      <RestorePreview preview={preview} onConfirm={vi.fn()} onCancel={review.cancel} />,
    );
    expect(html).toContain('Add one profile and keep all 2 current save profiles');
    expect(html).toContain('Steam achievements: 0 → 1');
    expect(html).not.toContain('replacement');
    const onImportJson = vi.fn(apply);
    const changed = toggleAccountAchievementInState(base, 'other', true);
    expect(preview.confirm(exportGrimoireStateJson(changed), onImportJson).ok).toBe(false);
    expect(preview.confirm(snapshot, onImportJson).ok).toBe(false);
    expect(onImportJson).not.toHaveBeenCalled();
  });

  it('invalidates a prior preview even when the new text or file is invalid', async () => {
    const review = createBackupReview(ids);
    const preview = await review.preview(backup, snapshot);
    if (!preview?.ok) throw new Error('Expected a valid preview');
    const badFile = { ...file, text: async () => { throw new Error('unreadable'); } };
    expect(await review.preview(badFile, snapshot)).toMatchObject({ ok: false });
    expect(preview.confirm(snapshot, apply).ok).toBe(false);
    expect(await review.preview('{', snapshot)).toMatchObject({ ok: false });
    expect(await review.preview('{"profiles":[{"name":"ok"},null]}', snapshot))
      .toMatchObject({ ok: false, error: expect.stringMatching(/profile 2/i) });
  });

  it('ignores late reads after a new selection, paste edit or cancellation', async () => {
    const review = createBackupReview(ids);
    const first = review.preview(file, snapshot);
    const second = review.preview(JSON.stringify(single), snapshot);
    expect(await first).toBeNull();
    expect(await second).toMatchObject({ ok: true, kind: 'append' });
    const pending = review.preview(file, snapshot);
    review.cancel();
    expect(await pending).toBeNull();
  });
});
