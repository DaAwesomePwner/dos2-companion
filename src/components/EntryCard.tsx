import { useState } from 'react';
import { Award, Flag, StickyNote } from 'lucide-react';
import type { CatalogEntry } from '../data/catalogEntry';
import { ALL_CUTOFFS, REQUIREMENT_LABELS } from '../data/meta';
import { getEntryStatus, getOriginLockReason, getOriginName, getRegionName } from '../state/selectors';
import type { EntryStatus, GrimoireEntry, MultiActSetId, SaveProfile, SpoilerLevel } from '../types/grimoire';
import { EntrySpoilers } from './reference/EntrySpoilers';

export interface EntryCardProps {
  entry: GrimoireEntry;
  profile: SaveProfile;
  globalSpoilerMode: SpoilerLevel;
  accountAchievementUnlocked: boolean;
  entriesById: ReadonlyMap<string, CatalogEntry>;
  domIdPrefix?: string;
  onToggleDone: (entryId: string) => void;
  onSetStatus: (entryId: string, status: EntryStatus) => void;
  onSetRevealed: (entryId: string, level: SpoilerLevel) => void;
  onSetNote: (entryId: string, note: string) => void;
  onToggleAccountAchievement: (entryId: string) => void;
  onJumpToEntry: (entryId: string) => void;
}

// Full set names can include the names of linked quests.
const setLabels: Record<MultiActSetId, string> = {
  'tyrants-set': 'Tyrant set',
  'captains-set': 'Captain relic',
  'devourer-set': 'Devourer relic',
  'contamination-set': 'Contamination relic',
  'vulture-set': 'Vulture relic',
  swornbreaker: 'Swornbreaker relic',
};

/** Mounted only while the corresponding row is open. */
export function EntryCard(props: EntryCardProps) {
  const {
    entry, profile, accountAchievementUnlocked, domIdPrefix = 'entry',
    onSetStatus, onToggleAccountAchievement, onSetNote,
  } = props;
  const id = `${domIdPrefix}-${entry.id}`;
  const [notesOpen, setNotesOpen] = useState(false);
  const note = profile.notes[entry.id] ?? '';
  const cutoff = ALL_CUTOFFS.find(item => item.id === entry.cutoff);
  const region = getRegionName(entry.region);
  const requirements = entry.requirements.map(req => REQUIREMENT_LABELS[req]);
  const origin = getOriginLockReason(entry, profile);
  if (entry.originLock?.length) {
    const names = entry.originLock.map(getOriginName).join(' or ');
    requirements.unshift(origin ?? `${names} as ${entry.originMainOnly ? 'main character' : 'party member'}`);
  }

  return (
    <div id={`details-${id}`} className="entry-details">
      {(entry.missable || entry.missableWarning || cutoff) && (
        <p className="entry-warning">
          {entry.missable && <Flag size={14} aria-hidden />}
          <span>
            <strong>{cutoff?.title ?? (entry.missable ? 'Missable' : 'Warning')}</strong>
            {entry.missableWarning && <> — {entry.missableWarning}</>}
          </span>
        </p>
      )}
      {requirements.length > 0 && <p><strong>Requirements</strong> · {requirements.join(' · ')}</p>}
      <p className="entry-context">
        {entry.subtitle}
        {!entry.subtitle.includes(region) && ` · ${region}`}
        {entry.category !== 'quest' && !entry.subtitle.includes(entry.subCategory) && ` · ${entry.subCategory}`}
        {entry.multiActSet && ` · ${setLabels[entry.multiActSet]}`}
        {!!entry.exclusiveWith?.length && ' · Mutually exclusive choice'}
      </p>
      <div className="entry-actions">
        <label>
          <span className="sr-only">Status for {entry.title}</span>
          <select value={getEntryStatus(profile, entry.id)}
            onChange={event => onSetStatus(entry.id, event.target.value as EntryStatus)}>
            <option value="todo">To Do</option>
            <option value="done">Done</option>
            <option value="missed">Missed</option>
            <option value="skipped">Skipped</option>
          </select>
        </label>
        {entry.category === 'achievement' && (
          <button type="button" aria-pressed={accountAchievementUnlocked}
            onClick={() => onToggleAccountAchievement(entry.id)}
            title="Toggle account-wide Steam achievement across all profiles">
            <Award size={15} aria-hidden />
            {accountAchievementUnlocked ? 'Steam Unlocked' : 'Steam: Locked'} (account)
          </button>
        )}
        <button type="button" aria-expanded={notesOpen} onClick={() => setNotesOpen(!notesOpen)}>
          <StickyNote size={15} aria-hidden />
          {notesOpen ? 'Hide Personal Notes' : note.trim() ? 'Personal Note Saved — Edit' : 'Add Personal Note'}
        </button>
      </div>
      {notesOpen && (
        <textarea id={`note-${id}`} aria-label={`Personal notes for ${entry.title}`}
          rows={2} value={note} placeholder="Add a note for this save…"
          onChange={event => onSetNote(entry.id, event.target.value)} />
      )}
      <EntrySpoilers {...props} />
    </div>
  );
}
