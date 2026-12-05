import type { GrimoireEntry } from '../../types/grimoire';
import { ACT1_QUESTS } from './quests';
import { ACT1_UNIQUE_ITEMS } from './uniqueItems';
import { ACT1_COLLECTABLES_AND_SECRETS } from './collectablesAndSecrets';
import { ACT1_ACHIEVEMENTS } from './achievements';

export const ACT1_ENTRIES: GrimoireEntry[] = [
  ...ACT1_QUESTS,
  ...ACT1_UNIQUE_ITEMS,
  ...ACT1_COLLECTABLES_AND_SECRETS,
  ...ACT1_ACHIEVEMENTS,
];

export {
  ACT1_QUESTS,
  ACT1_UNIQUE_ITEMS,
  ACT1_COLLECTABLES_AND_SECRETS,
  ACT1_ACHIEVEMENTS,
};
