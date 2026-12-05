import type { ActId, GrimoireEntry } from '../types/grimoire';
import { ACT1_ENTRIES } from './act1';

export const ALL_ENTRIES: GrimoireEntry[] = [...ACT1_ENTRIES];

export const ENTRIES_BY_ID: ReadonlyMap<string, GrimoireEntry> = new Map(
  ALL_ENTRIES.map((entry) => [entry.id, entry]),
);

export function getEntriesByAct(act: ActId): GrimoireEntry[] {
  return ALL_ENTRIES.filter((entry) => entry.act === act);
}

export * from './meta';
export * from './act1';
