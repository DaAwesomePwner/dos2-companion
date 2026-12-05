import type { GrimoireEntry } from '../../types/grimoire';
import { ACT3_QUESTS } from './quests';
import { ACT3_UNIQUE_ITEMS } from './uniqueItems';
import { ACT3_COLLECTABLES_AND_SECRETS } from './collectablesAndSecrets';
import { ACT3_ACHIEVEMENTS } from './achievements';

export const ACT3_ENTRIES: GrimoireEntry[] = [
  ...ACT3_QUESTS,
  ...ACT3_UNIQUE_ITEMS,
  ...ACT3_COLLECTABLES_AND_SECRETS,
  ...ACT3_ACHIEVEMENTS,
];

export {
  ACT3_QUESTS,
  ACT3_UNIQUE_ITEMS,
  ACT3_COLLECTABLES_AND_SECRETS,
  ACT3_ACHIEVEMENTS,
};
