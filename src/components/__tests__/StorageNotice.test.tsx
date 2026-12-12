import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { storageIssue, type StorageIssue } from '../../state/profile/recovery';
import { createDefaultProfile, createInitialState } from '../../state/profileStore';
import { StorageNotice } from '../StorageNotice';

function render(issue: StorageIssue | null, unsaved = false, undo = false) {
  return renderToStaticMarkup(<StorageNotice store={{
    activeProfile: createDefaultProfile({ name: 'Honour' }),
    canUndoSaveSync: undo, undoSaveSync: vi.fn(), storageIssue: issue,
    resolveStorageIssue: vi.fn(), exportJson: vi.fn(), unsaved,
  }} />);
}

describe('persistent storage controls', () => {
  const primary = JSON.stringify(createInitialState());
  const ids = new Set<string>();

  it('offers raw and current exports, explicit replacement and only validated recovery', () => {
    const disk = { primary: '{', backup: primary, undo: null };
    const html = render(storageIssue('invalid', disk, ids), true);
    for (const text of ['role="alert"', 'only in this tab', 'Export current JSON', 'Export original',
      'Restore last good copy', 'Replace browser data']) expect(html).toContain(text);
    expect(render(storageIssue('invalid', { ...disk, backup: '{}' }, ids))).not.toContain('Restore');
  });

  it('offers a choice for conflicts and retry for failed writes', () => {
    const disk = { primary, backup: primary, undo: null };
    expect(render(storageIssue('conflict', disk, ids))).toContain('Load browser profiles');
    expect(render(storageIssue('failed', disk, ids), true)).toContain('Retry saving');
    expect(render(storageIssue('unavailable', null, ids))).toContain('Retry storage');
  });

  it('only shows undo for eligible profiles', () => {
    expect(render(null)).toBe('');
    const html = render(null, false, true);
    expect(html).toContain('Undo save sync');
    expect(html).toContain('Honour');
  });
});
