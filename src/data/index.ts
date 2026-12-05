import type { ActId, GrimoireEntry } from '../types/grimoire';
import { ACT1_ENTRIES } from './act1';
import { ACT2_ENTRIES } from './act2';
import { ACT3_ENTRIES } from './act3';
import { ACT4_ENTRIES } from './act4';

export const ALL_ENTRIES: GrimoireEntry[] = [
  ...ACT1_ENTRIES,
  ...ACT2_ENTRIES,
  ...ACT3_ENTRIES,
  ...ACT4_ENTRIES,
];

export const ENTRIES_BY_ID: ReadonlyMap<string, GrimoireEntry> = new Map(
  ALL_ENTRIES.map((entry) => [entry.id, entry]),
);

export function getEntriesByAct(act: ActId): GrimoireEntry[] {
  return ALL_ENTRIES.filter((entry) => entry.act === act);
}

export * from './meta';
export * from './act1';
export * from './act2';
export * from './act3';
export * from './act4';
