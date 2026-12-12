import type { GrimoireEntry } from '../types/grimoire';

export type CatalogEntry = Pick<GrimoireEntry,
  'id' | 'act' | 'category' | 'title' | 'subtitle' | 'region' | 'multiActSet' |
  'missable' | 'originLock' | 'originMainOnly'
>;

export function catalogEntry({
  id, act, category, title, subtitle, region, multiActSet, missable, originLock, originMainOnly,
}: GrimoireEntry): CatalogEntry {
  return { id, act, category, title, subtitle, region, multiActSet, missable, originLock, originMainOnly };
}
