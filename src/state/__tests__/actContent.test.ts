import { expect, it, vi } from 'vitest';
import { createActResource } from '../useActContent';
import { clearConflictingFilters } from '../actContentJump';
import { loadAct, type ActContent } from '../../data/actLoader';
import { CATALOG_BY_ID } from '../../data/catalog';
import { createDefaultProfile } from '../profileStore';
import { DEFAULT_FILTERS, filterEntries } from '../selectors';

function delayedAct() {
  let resolve!: (value: ActContent) => void;
  const promise = new Promise<ActContent>((done) => { resolve = done; });
  const load = vi.fn(() => promise);
  return { load, resolve, resource: createActResource(load) };
}

it('loads on demand, isolates out-of-order responses and reuses a visited act', async () => {
  const first = delayedAct();
  const second = delayedAct();
  const changed = vi.fn();
  expect(first.resource.getSnapshot()).toBe('loading');
  expect(first.load).not.toHaveBeenCalled();
  const leave = first.resource.subscribe(changed);
  expect(second.load).not.toHaveBeenCalled();
  leave();
  second.resource.subscribe(changed);
  const destination = await loadAct('act2');
  second.resolve(destination);
  await Promise.resolve();
  expect(second.resource.getSnapshot()).toBe(destination);
  const prior = await loadAct('act1');
  first.resolve(prior);
  await Promise.resolve();
  expect(changed).toHaveBeenCalledTimes(1);
  expect(second.resource.getSnapshot()).toBe(destination);
  first.resource.subscribe(changed);
  expect(first.resource.getSnapshot()).toBe(prior);
  expect(first.load).toHaveBeenCalledTimes(1);
});

it('surfaces a failed import and coalesces concurrent subscriptions', async () => {
  const load = vi.fn(async () => { throw new Error('offline'); });
  const resource = createActResource(load);
  const changed = vi.fn();
  resource.subscribe(changed);
  resource.subscribe(vi.fn());
  await Promise.resolve();
  expect(load).toHaveBeenCalledTimes(1);
  expect(changed).toHaveBeenCalledOnce();
  expect(resource.getSnapshot()).toBe('failed');
});

it('clears only conflicting filters after a cross-act jump, using the current spoiler mode', async () => {
  const profile = createDefaultProfile({ currentAct: 'act1' });
  const link = CATALOG_BY_ID.get('q-a2-treated-like-cattle')!;
  const destination = await loadAct(link.act);
  const target = destination.byId.get(link.id)!;
  const filters = {
    ...DEFAULT_FILTERS, region: 'merryweather', category: 'quest', status: 'done',
    search: target.walkthrough[0],
  } as const;
  const full = clearConflictingFilters(filters, target, profile, 'walkthrough');
  expect(full).toEqual({ ...DEFAULT_FILTERS, category: 'quest', search: filters.search });
  expect(filterEntries(destination.entries, profile, full, 'walkthrough')).toContain(target);
  for (const mode of ['blind', 'hint'] as const) {
    const safe = clearConflictingFilters(filters, target, profile, mode);
    expect(safe.search).toBe('');
    expect(filterEntries(destination.entries, profile, safe, mode)).toContain(target);
  }
  expect(profile.currentAct).toBe('act1');
});
