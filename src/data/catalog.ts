import entries from 'virtual:campaign-catalog';
import type { CatalogEntry } from './catalogEntry';

export const CATALOG = entries;
export const CATALOG_BY_ID: ReadonlyMap<string, CatalogEntry> = new Map(
  CATALOG.map((entry) => [entry.id, entry]),
);
export const ACHIEVEMENT_IDS: ReadonlySet<string> = new Set(
  CATALOG.filter((entry) => entry.category === 'achievement').map((entry) => entry.id),
);
