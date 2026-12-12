import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { ALL_ENTRIES } from '../../data';
import { createDefaultProfile } from '../../state/profileStore';
import { journalQuest, makeSyntheticSave } from '../../save/__tests__/mappingFixtures';
import { computeSaveSyncPlan } from '../../save/grimoireMapper';
import { createPreview } from '../../save/sync/selection';
import SaveSyncModal from '../SaveSyncModal';
import { SyncDialog } from '../saveSync/SyncDialog';
import { Review } from '../saveSync/Review';

it('provides an accessible dialog, manual fallback and storage warning before selection', () => {
  const html = renderToStaticMarkup(
    <SyncDialog onClose={vi.fn()}>
      <SaveSyncModal activeProfile={createDefaultProfile()} allEntries={ALL_ENTRIES}
        onClose={vi.fn()} onApplySync={vi.fn()} storageWarning="Storage conflict" />
    </SyncDialog>,
  );
  expect(html).toContain('<dialog');
  expect(html).toContain('aria-labelledby="sync-title"');
  expect(html).toContain('Close save sync');
  expect(html).toContain('Choose .lsv file');
  expect(html).not.toContain('Link folder');
  expect(html).toContain('role="alert">Storage conflict');
  expect(html).toMatch(/disabled="">Apply selection/);
});

it('shows source, target, prior status and evidence without exposing raw journal details', () => {
  const save = makeSyntheticSave({ quests: [
    journalQuest('FTJ_Escape', { closed: true, objectiveId: 'COMPLETION' }),
    journalQuest('FTJ_Elodi', { closed: true, activatedStates: ['Failed'] }),
    journalQuest('RC_DW_Arena', { closed: true }),
    journalQuest('RC_DF_PolyLovers', { archived: true, objectiveId: 'PRIVATE_SPOILER' }),
    journalQuest('RAW_JOURNAL_KEY'),
  ] });
  const profile = createDefaultProfile({ name: 'Test party' });
  profile.entries['q-a1-the-escape'] = 'missed';
  const plan = computeSaveSyncPlan(save, profile, ALL_ENTRIES);
  const preview = createPreview(plan, 'Story/Slot.lsv');
  const html = renderToStaticMarkup(
    <Review preview={preview} busy={false} choose={vi.fn()} loadSteps={vi.fn()} />,
  );
  for (const text of ['Story/Slot.lsv', 'Test party', 'Missed → Done', 'To do → Missed',
    'Possible past misses', 'Possible completions', 'Uncertain', 'Current act', 'Review Tactician steps']) {
    expect(html).toContain(text);
  }
  for (const change of [...plan.newlyCompleted, ...plan.newlyMissed, ...plan.inferredCompletions]) {
    expect(html).toContain(change.reason);
  }
  expect(html.match(/checked=""/g)).toHaveLength(plan.newlyCompleted.length);
  expect(html).not.toMatch(/PRIVATE_SPOILER|RAW_JOURNAL_KEY/);
  expect(html.match(/<details.*?<\/details>/)?.[0]).not.toContain('<input');
});
