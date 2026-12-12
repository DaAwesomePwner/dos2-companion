import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import App from '../../App';
import { loadAct } from '../../data/actLoader';
import { createDefaultProfile, createInitialState, STORAGE_KEY } from '../../state/profileStore';
import { DEFAULT_FILTERS, filterEntries } from '../../state/selectors';
import { followProfile, getReferenceResults, REMAINING_FILTERS, type ReferenceView } from '../../state/reference';
import { clearConflictingFilters } from '../../state/actContentJump';
import * as content from '../../state/useActContent';
import { EmptyResults } from '../reference/EmptyResults';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('opens on remaining entries and distinguishes this save from the account', async () => {
  const act = await loadAct('act1');
  const account = createInitialState();
  const current = account.profiles[0];
  const achievement = act.entries.find(entry => entry.category === 'achievement')!;
  const [done, missed, skipped] = act.entries.filter(entry => entry.category === 'quest');
  Object.assign(current.entries, { [done.id]: 'done', [missed.id]: 'missed', [skipped.id]: 'skipped' });
  account.accountAchievements[achievement.id] = true;
  account.profiles.push(createDefaultProfile({ name: current.name, currentAct: 'act2', mainCharacter: 'fane' }));
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => key === STORAGE_KEY ? JSON.stringify(account) : null,
  });
  vi.spyOn(content, 'useActContent').mockReturnValue(act);
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain('aria-label="Active save"');
  expect(html).toContain('2. Fort Joy Playthrough · Act II · Classic · Fane');
  expect(html).toContain('aria-label="Manage profiles and party settings"');
  expect(html).toContain('aria-pressed="true">Remaining');
  expect(html).toContain(`Remaining <small>${act.entries.length - 3}</small>`);
  for (const label of ['Done', 'Missed', 'Skipped']) expect(html).toContain(`${label} <small>1</small>`);
  for (const entry of [done, missed, skipped]) expect(html).not.toContain(`id="entry-${entry.id}"`);
  expect(html).toContain(`id="entry-${achievement.id}"`);
  expect(html).toContain('1 / 97');
});

it('projects category and status counts through the other filters and respects the spoiler shield', async () => {
  const { entries } = await loadAct('act1');
  const profile = createDefaultProfile();
  const entry = entries.find(item => item.category === 'quest' && item.missable)!;
  profile.entries[entry.id] = 'done';
  const filters = { ...REMAINING_FILTERS, category: entry.category, region: entry.region };
  const result = getReferenceResults(entries, profile, filters, 'blind');
  expect(result.filteredEntries).toEqual(filterEntries(entries, profile, filters, 'blind'));
  expect(result.statuses.done).toBe(1);
  expect(result.statuses.remaining).toBe(result.filteredEntries.length);
  expect(result.statuses.all).toBe(result.filteredEntries.length + 1);
  expect(result.categories.quest).toBe(result.filteredEntries.length);
  expect(result.categories.all).toBe(filterEntries(entries, profile, { ...filters, category: 'all' }, 'blind').length);
  const missables = getReferenceResults(entries, profile, { ...filters, missableOnly: true }, 'blind');
  expect(missables.filteredEntries).toEqual(result.filteredEntries.filter(item => item.missable));
  expect(result.remainingMissables).toBe(missables.filteredEntries.length);
  const search = { ...DEFAULT_FILTERS, search: entry.hint };
  expect(getReferenceResults(entries, profile, search, 'blind').statuses.all).toBe(0);
  expect(getReferenceResults(entries, profile, search, 'hint').filteredEntries).toContain(entry);
});

it.each(['act1', 'act3'] as const)('switching to a save on %s drops all old filters and jumps', async currentAct => {
  const old = createDefaultProfile({ currentAct: 'act1' });
  const next = createDefaultProfile({ currentAct });
  const { entries } = await loadAct(currentAct);
  next.entries[entries[0].id] = 'skipped';
  const stale: ReferenceView = {
    ...followProfile(old), indexOpen: true, activeTab: 'relics', selectedAct: 'act4',
    savedFilters: { search: 'test', category: 'secret', region: 'merryweather', status: 'missed',
      requirement: 'pet-pal', achievableOnly: true, missableOnly: true },
    scrollRequest: { entryId: 'pending' }, highlightedEntryId: 'previous',
  };
  const view = followProfile(next, stale);
  expect(view).toEqual({
    profileId: next.id, indexOpen: false, savedAct: currentAct, selectedAct: currentAct, activeTab: 'quest-book',
    savedFilters: { ...DEFAULT_FILTERS, status: 'remaining' },
    scrollRequest: null, highlightedEntryId: null,
  });
  expect(getReferenceResults(entries, next, view.savedFilters, 'blind').statuses.remaining).toBe(entries.length - 1);
});

it('leaves cross-act jumps in place and makes a hidden destination visible', async () => {
  const profile = createDefaultProfile();
  const { entries } = await loadAct('act2');
  const target = entries[0];
  const view = { ...followProfile(profile), selectedAct: target.act, scrollRequest: { entryId: target.id } };
  profile.entries[target.id] = 'done';
  expect(followProfile(profile, view)).toBe(view);
  const filters = clearConflictingFilters(
    { ...view.savedFilters, search: 'no such entry', region: 'merryweather' }, target, profile, 'blind',
  );
  expect(getReferenceResults(entries, profile, filters, 'blind').filteredEntries).toContain(target);
});

it('distinguishes no remaining work from no matches and can show all statuses', async () => {
  const { entries } = await loadAct('act1');
  const profile = createDefaultProfile();
  for (const entry of entries) profile.entries[entry.id] = 'missed';
  const onChangeFilters = vi.fn();
  const props = { actLabel: 'Act I', remaining: 0, filters: REMAINING_FILTERS, onChangeFilters };
  expect(renderToStaticMarkup(<EmptyResults {...props} />)).toContain('Nothing remaining in Act I');
  const searched = { ...props, filters: { ...REMAINING_FILTERS, search: 'unknown' } };
  expect(renderToStaticMarkup(<EmptyResults {...searched} />)).toContain('No matching entries');
  const button = EmptyResults(searched).props.children.find(
    (child: React.ReactElement<{ children: string }>) => child?.props?.children === 'Show all entries',
  );
  button.props.onClick();
  expect(onChangeFilters).toHaveBeenCalledWith(DEFAULT_FILTERS);
  expect(getReferenceResults(entries, profile, onChangeFilters.mock.calls[0][0], 'blind').filteredEntries)
    .toHaveLength(entries.length);
});
