import type { GrimoireEntry } from '../../types/grimoire';
import { ACT4_QUESTS } from './quests';
import { ACT4_UNIQUE_ITEMS } from './uniqueItems';
import { ACT4_COLLECTABLES_AND_SECRETS } from './collectablesAndSecrets';
import { ACT4_ACHIEVEMENTS } from './achievements';

export const ACT4_ENTRIES: GrimoireEntry[] = [
  ...ACT4_QUESTS,
  ...ACT4_UNIQUE_ITEMS,
  ...ACT4_COLLECTABLES_AND_SECRETS,
  ...ACT4_ACHIEVEMENTS,
];

export {
  ACT4_QUESTS,
  ACT4_UNIQUE_ITEMS,
  ACT4_COLLECTABLES_AND_SECRETS,
  ACT4_ACHIEVEMENTS,
};
