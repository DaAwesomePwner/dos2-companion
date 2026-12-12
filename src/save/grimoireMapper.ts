import type { CatalogEntry } from '../data/catalogEntry';
import type { ActId, SaveProfile } from '../types/grimoire';
import type { ParsedDos2Save } from './extractSaveData';
import { ITEM_STATS_TO_ENTRY_ID, SKILL_KEY_TO_ENTRY_ID } from './dos2Mappings';
import { indexJournal, type Evidence } from './mapping/journal';
import { profilePatch, type SaveProfilePatch } from './mapping/metadata';

export { buildSaveSyncMetadata, type SaveProfilePatch } from './mapping/metadata';

interface EntryEvidence extends Pick<CatalogEntry, 'title' | 'act' | 'category'> {
  entryId: string;
  reason: string;
}

type Completion<C extends 'confirmed' | 'inferred'> = EntryEvidence & {
  from: 'todo' | 'missed';
  to: 'done';
  confidence: C;
  defaultSelected: C extends 'confirmed' ? true : false;
};

type MissedCandidate = EntryEvidence & {
  from: 'todo';
  to: 'missed';
  confidence: 'inferred';
  defaultSelected: false;
};

export type SaveSyncChange = Completion<'confirmed'> | Completion<'inferred'> | MissedCandidate;

export interface SaveSyncPlan {
  save: ParsedDos2Save;
  profileId: string;
  /** Original immutable store revision. Compare identity, never just updatedAt. */
  expectedProfile: SaveProfile;
  /** The only changes eligible by default. Both inferred lists require individual opt-in. */
  newlyCompleted: Completion<'confirmed'>[];
  inferredCompletions: Completion<'inferred'>[];
  newlyMissed: MissedCandidate[];
  /** Ambiguous observations have no target status and cannot be selected. */
  unknown: (EntryEvidence & { confidence: 'unknown' })[];
  activeEntryIds: string[];
  /** Confirmed observations including previously tracked entries. */
  totalDetectedDone: number;
  unmappedJournalQuests: string[];
  profileMetaPatch: SaveProfilePatch;
}

const acts: ActId[] = ['act1', 'act2', 'act3', 'act4'];
const skillMappings = Object.entries(SKILL_KEY_TO_ENTRY_ID);
const elementalSkins = skillMappings.filter(([, id]) => id === 'sk-a2-elemental-skins');

function eligible(entry: CatalogEntry, save: ParsedDos2Save) {
  if (save.currentAct && acts.indexOf(entry.act) > acts.indexOf(save.currentAct)) return false;
  if (!entry.originLock?.length) return true;
  return entry.originMainOnly
    ? save.mainCharacter !== null && entry.originLock.includes(save.mainCharacter)
    : entry.originLock.some((origin) => save.partyOrigins.includes(origin));
}

function directEvidence(save: ParsedDos2Save) {
  const evidence = new Map<string, Evidence>();
  if (save.coverage.inventory === 'direct') {
    for (const stat of save.ownedItemStats) {
      const key = stat.toLowerCase();
      if (!Object.hasOwn(ITEM_STATS_TO_ENTRY_ID, key)) continue;
      const id = ITEM_STATS_TO_ENTRY_ID[key];
      if (key === 'quest_resurrection_idol_inert') {
        if (!evidence.has(id)) {
          evidence.set(id, { kind: 'unknown', confidence: 'unknown', reason: 'Only the inert version was found.' });
        }
      } else {
        evidence.set(id, { kind: 'done', confidence: 'confirmed', reason: 'Found in direct party inventory.' });
      }
    }
  }

  // Skill coverage can be partial across characters. Each parsed key is a
  // positive IsLearned observation, unlike a missing key.
  const skills = new Set(save.partySkills.map((skill) => skill.toLowerCase()));
  for (const [key, id] of skillMappings) {
    if (!skills.has(key)) continue;
    if (id === 'sk-a2-elemental-skins' && !elementalSkins.every(([skin]) => skills.has(skin))) {
      evidence.set(id, { kind: 'unknown', confidence: 'unknown', reason: 'Only some of the four skills were detected.' });
    } else {
      evidence.set(id, { kind: 'done', confidence: 'confirmed', reason: 'Learned by the party.' });
    }
  }
  return evidence;
}

/** Pure preview. Use buildSaveSyncMetadata(plan, syncedAt) when applying the selection. */
export function computeSaveSyncPlan(
  save: ParsedDos2Save,
  profile: SaveProfile,
  allEntries: readonly CatalogEntry[],
): SaveSyncPlan {
  const journal = indexJournal(save);
  const direct = directEvidence(save);
  const plan: SaveSyncPlan = {
    save, profileId: profile.id, expectedProfile: profile,
    newlyCompleted: [], inferredCompletions: [], newlyMissed: [], unknown: [],
    activeEntryIds: [], totalDetectedDone: 0,
    unmappedJournalQuests: journal.unmappedJournalQuests,
    profileMetaPatch: profilePatch(save, profile),
  };

  for (const entry of allEntries) {
    if (entry.category === 'achievement' || !eligible(entry, save)) continue;
    const observation = entry.category === 'quest' ? journal.lookup(entry) : direct.get(entry.id);
    if (!observation) continue;
    const { id, title, act, category } = entry;
    const from = profile.entries[id] ?? 'todo';
    const details = { entryId: id, title, act, category, reason: observation.reason };
    if (observation.kind === 'done' && observation.confidence === 'confirmed') plan.totalDetectedDone++;
    if (from === 'done' || from === 'skipped') continue;

    switch (observation.kind) {
      case 'active':
        if (from === 'todo') plan.activeEntryIds.push(id);
        break;
      case 'unknown':
        plan.unknown.push({ ...details, confidence: 'unknown' });
        break;
      case 'missed':
        if (from === 'todo') {
          plan.newlyMissed.push({ ...details, from, to: 'missed', confidence: 'inferred', defaultSelected: false });
        }
        break;
      case 'done':
        if (observation.confidence === 'confirmed') {
          plan.newlyCompleted.push({ ...details, from, to: 'done', confidence: 'confirmed', defaultSelected: true });
        } else {
          plan.inferredCompletions.push({ ...details, from, to: 'done', confidence: 'inferred', defaultSelected: false });
        }
        break;
    }
  }
  plan.activeEntryIds.sort();
  return plan;
}
