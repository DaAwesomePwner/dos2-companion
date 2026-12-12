import { expect, it } from 'vitest';
import { loadAct } from '../actLoader';
import { getEntriesByAct, ACT_METADATA } from '../index';

it.each(ACT_METADATA)('loads exactly the full entries for $id', async ({ id }) => {
  const content = await loadAct(id);
  expect(content.entries).toEqual(getEntriesByAct(id));
  expect([...content.byId.values()]).toEqual(content.entries);
  expect(content.entries.every((entry) => entry.act === id)).toBe(true);
});
