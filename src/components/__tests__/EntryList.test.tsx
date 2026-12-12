import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { CUTOFFS_BY_ACT } from '../../data/meta';
import { clearConflictingFilters } from '../../state/actContentJump';
import { createDefaultProfile } from '../../state/profileStore';
import { REMAINING_FILTERS, getReferenceResults } from '../../state/reference';
import { groupEntriesByCutoff } from '../../state/selectors';
import type { GrimoireEntry } from '../../types/grimoire';
import { PonrView } from '../PonrView';
import { EntryList, type EntryControls } from '../reference/EntryList';
import { EntryRow } from '../reference/EntryRow';

const entry: GrimoireEntry = {
  id: 'test', title: 'Ship log', category: 'quest', subCategory: 'Side Quest',
  act: 'act1', region: 'merryweather', subtitle: 'Captain’s cabin', requirements: ['pet-pal'],
  missable: true, cutoff: 'leave-merryweather', missableWarning: 'Check before sailing.',
  originLock: ['fane'], originMainOnly: true,
  hint: 'Hidden hint', coordinates: 'X:123', walkthrough: ['Hidden solution'],
  statsOrReward: 'Hidden reward', deNotes: 'Hidden note', relatedIds: ['related'], exclusiveWith: ['exclusive'],
};
const second: GrimoireEntry = { ...entry, id: 'second', title: 'Upper deck' };
const target: GrimoireEntry = {
  ...entry, id: 'related', title: 'Hidden destination', act: 'act2', region: 'driftwood-town',
  category: 'achievement', subCategory: 'Exploration', cutoff: 'leave-reapers-coast', relatedIds: [],
};
const exclusive = { ...second, id: 'exclusive', title: 'Hidden alternative' };

function controls(): EntryControls {
  return {
    profile: createDefaultProfile(), globalSpoilerMode: 'blind', accountAchievements: {},
    entriesById: new Map([entry, second, target, exclusive].map(item => [item.id, item])),
    onToggleDone: vi.fn(), onSetStatus: vi.fn(), onSetNote: vi.fn(), onSetRevealed: vi.fn(),
    onToggleAccountAchievement: vi.fn(), onJumpToEntry: vi.fn(),
  };
}

it('counts visible rows per area and keeps details out of collapsed rows even on Full', () => {
  const beach: GrimoireEntry = { ...second, id: 'beach', region: 'fort-joy-beach', title: 'Beyond' };
  const html = renderToStaticMarkup(
    <EntryList {...controls()} entries={[entry, second, beach]} globalSpoilerMode="walkthrough" />,
  );
  expect(html.match(/class="entry-area"/g)).toHaveLength(2);
  expect(html).toContain('The Hold (Merryweather)<small>2');
  expect(html).toContain('Fort Joy — Beach &amp; Cavern<small>1');
  expect(html.match(/class="entry-disclosure"[^>]+aria-expanded="false"/g)).toHaveLength(3);
  expect(html.match(/type="checkbox"/g)).toHaveLength(3);
  expect(html).toContain('aria-label="Missable"');
  expect(html).toContain('Requires Fane as Main Character');
  expect(html).not.toContain('entry-details');
  expect(html).not.toContain('Hidden');
  expect(html).not.toContain(entry.missableWarning);
});

it('keeps the completion and disclosure controls independent', () => {
  const props = { ...controls(), entry, expanded: false, highlighted: false,
    onExpand: vi.fn(), accountAchievementUnlocked: false };
  const [label, disclosure] = EntryRow(props).props.children[0].props.children;
  label.props.children.props.onChange();
  expect(props.onToggleDone).toHaveBeenCalledWith(entry.id);
  expect(props.onExpand).not.toHaveBeenCalled();
  expect(disclosure.type).toBe('button');
  disclosure.props.onClick();
  expect(props.onExpand).toHaveBeenCalledOnce();
  expect(props.onToggleDone).toHaveBeenCalledOnce();
  expect(props.onSetRevealed).not.toHaveBeenCalled();
});

it('opens only the filtered cross-act destination, without exposing links or spoilers', () => {
  const props = controls();
  props.profile.entries[target.id] = 'done';
  props.accountAchievements[target.id] = true;
  const filters = clearConflictingFilters(
    { ...REMAINING_FILTERS, category: 'quest', region: entry.region, search: 'Ship log' },
    target, props.profile, 'blind',
  );
  const { filteredEntries } = getReferenceResults(
    [target, { ...target, id: 'other', title: 'Other' }], props.profile, filters, 'blind',
  );
  const html = renderToStaticMarkup(<EntryList {...props} entries={filteredEntries} jumpTarget={target} />);
  expect(html).toContain('aria-expanded="true" aria-controls="details-entry-related"');
  expect(html.match(/class="entry-details"/g)).toHaveLength(1);
  expect(html).toContain('id="entry-other"');
  expect(html).toContain('Steam Unlocked');
  expect(html).toContain('checked=""');
  expect(html).toContain('Related / exclusive entries (1)');
  expect(html).not.toContain(exclusive.title);
  expect(html).not.toContain(entry.hint);
  expect(html).not.toContain(entry.coordinates);
  expect(html).not.toContain(entry.walkthrough[0]);
  expect(html).not.toContain(entry.statsOrReward);
  expect(html).not.toContain(entry.deNotes);
  expect(props.onSetRevealed).not.toHaveBeenCalled();
});

it('scopes the current status, note indicator, and reveal level to the displayed save', () => {
  const props = controls();
  const first = props.profile;
  first.entries.test = 'skipped';
  first.notes.test = 'My private note';
  first.revealed.test = 'hint';
  const show = (profile: typeof first) => renderToStaticMarkup(
    <EntryList {...props} profile={profile} entries={[entry]} jumpTarget={entry} />,
  );
  const hint = show(first);
  expect(hint).toContain('data-status="skipped"');
  expect(hint).toContain('Personal note saved');
  expect(hint).toContain('Re-hide');
  expect(hint).toContain(entry.hint);
  expect(hint).toContain(target.title);
  expect(hint).not.toContain(entry.walkthrough[0]);
  first.revealed.test = 'walkthrough';
  expect(show(first)).toContain(entry.walkthrough[0]);

  const other = createDefaultProfile();
  other.entries.test = 'missed';
  const blind = show(other);
  expect(blind).toContain('data-status="missed"');
  expect(blind).toContain('value="missed" selected=""');
  expect(blind).toContain('Add Personal Note');
  expect(blind).not.toContain('Personal note saved');
  expect(blind).not.toContain('Hidden');
  expect(blind).toContain('Related / exclusive entries (2)');
  expect(blind.indexOf(entry.missableWarning!)).toBeLessThan(blind.indexOf('Reveal Hint'));
});

it('keeps the cutoff structure and prefixed row IDs in the points of no return checklist', () => {
  const props = controls();
  const groups = groupEntriesByCutoff([entry], CUTOFFS_BY_ACT.act1, props.profile);
  const html = renderToStaticMarkup(<PonrView {...props} actLabel="Act I" cutoffGroups={groups} />);
  expect(html).toContain('id="ponr-leave-merryweather-test"');
  expect(html).toContain('Trigger:');
  expect(html).toContain('1 remaining');
  expect(html).toContain('class="entry-disclosure"');
  expect(html).not.toContain('entry-details');
});
