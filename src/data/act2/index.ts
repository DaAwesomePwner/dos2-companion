import type { GrimoireEntry } from '../../types/grimoire';
import { ACT2_QUESTS } from './quests';
import { ACT2_UNIQUE_ITEMS } from './uniqueItems';
import { ACT2_COLLECTABLES_AND_SECRETS } from './collectablesAndSecrets';
import { ACT2_ACHIEVEMENTS } from './achievements';

export const ACT2_ENTRIES: GrimoireEntry[] = [
  ...ACT2_QUESTS,
  ...ACT2_UNIQUE_ITEMS,
  ...ACT2_COLLECTABLES_AND_SECRETS,
  ...ACT2_ACHIEVEMENTS,
];

export {
  ACT2_QUESTS,
  ACT2_UNIQUE_ITEMS,
  ACT2_COLLECTABLES_AND_SECRETS,
  ACT2_ACHIEVEMENTS,
};
