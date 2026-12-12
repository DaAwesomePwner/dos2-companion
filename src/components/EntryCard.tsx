import type { CatalogEntry } from '../data/catalogEntry';
import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  Compass,
  Eye,
  EyeOff,
  Gem,
  GitFork,
  Link2,
  MapPin,
  Minus,
  Scroll,
  Sparkles,
  StickyNote,
  Users,
  X,
} from 'lucide-react';
import type {
  EntryStatus,
  GrimoireEntry,
  MultiActSetId,
  SaveProfile,
  SpoilerLevel,
} from '../types/grimoire';
import { ALL_CUTOFFS, CATEGORY_LABELS, REQUIREMENT_LABELS } from '../data/meta';
import {
  canRehideEntry,
  getEffectiveSpoilerLevel,
  getEntryStatus,
  getOriginLockReason,
  getOriginName,
  getRegionName,
  SPOILER_RANK,
} from '../state/selectors';

interface EntryCardProps {
  entry: GrimoireEntry;
  profile: SaveProfile;
  globalSpoilerMode: SpoilerLevel;
  accountAchievementUnlocked: boolean;
  entriesById: ReadonlyMap<string, CatalogEntry>;
  highlighted?: boolean;
  domIdPrefix?: string;
  onToggleDone: (entryId: string) => void;
  onSetStatus: (entryId: string, status: EntryStatus) => void;
  onSetRevealed: (entryId: string, level: SpoilerLevel) => void;
  onSetNote: (entryId: string, note: string) => void;
  onToggleAccountAchievement: (entryId: string) => void;
  onJumpToEntry: (entryId: string) => void;
}

const CUTOFF_TITLE_MAP = new Map(ALL_CUTOFFS.map((c) => [c.id, c.title]));

const RELIC_SET_BADGE_LABELS: Record<MultiActSetId, string> = {
  'tyrants-set': 'Set: Tyrant',
  'captains-set': 'Relic: Captain',
  'devourer-set': 'Relic: Devourer',
  'contamination-set': 'Relic: Contamination',
  'vulture-set': 'Relic: Vulture',
  swornbreaker: 'Relic: Swornbreaker',
};

export function EntryCard({
  entry,
  profile,
  globalSpoilerMode,
  accountAchievementUnlocked,
  entriesById,
  highlighted = false,
  domIdPrefix = 'entry',
  onToggleDone,
  onSetStatus,
  onSetRevealed,
  onSetNote,
  onToggleAccountAchievement,
  onJumpToEntry,
}: EntryCardProps) {
  const status = getEntryStatus(profile, entry.id);
  const entryRevealed = profile.revealed[entry.id];
  const effectiveSpoiler = getEffectiveSpoilerLevel(globalSpoilerMode, entryRevealed);
  const showRehide = canRehideEntry(globalSpoilerMode, entryRevealed);
  const note = profile.notes[entry.id] ?? '';
  const [notesOpen, setNotesOpen] = useState(false);
  const linksOptInScope = `${profile.id}:${entry.id}:${globalSpoilerMode}`;
  const [linksOptInKey, setLinksOptInKey] = useState<string | null>(null);
  const linksOptedIn = linksOptInKey === linksOptInScope;

  const lockReason = getOriginLockReason(entry, profile);
  const categoryMeta = CATEGORY_LABELS[entry.category];
  const cutoffLabel =
    entry.cutoff && entry.cutoff !== 'none' ? CUTOFF_TITLE_MAP.get(entry.cutoff) : undefined;
  const hasExclusive = Boolean(entry.exclusiveWith && entry.exclusiveWith.length > 0);
  const hasRelated = entry.relatedIds.length > 0;
  const isActiveMissable = entry.missable && status === 'todo';
  const relicSetId = entry.multiActSet;
  const exclusiveIds = entry.exclusiveWith ?? [];
  const crossLinkCount = exclusiveIds.length + entry.relatedIds.length;
  // Cross-link titles can name quests or items, so in Blind they stay behind an explicit
  // opt-in that only reveals the count until pressed (mirrors Tactician's StepSpoilers).
  const showLinkTitles = linksOptedIn || SPOILER_RANK[effectiveSpoiler] >= SPOILER_RANK.hint;

  const rehide = () => {
    onSetRevealed(entry.id, 'blind');
    setLinksOptInKey(null);
  };
  const rehideButton = showRehide ? (
    <button type="button" className="btn btn--text" onClick={rehide}>
      <EyeOff size={13} aria-hidden="true" />
      Re-hide
    </button>
  ) : null;

  const cardClasses = [
    'entry-card',
    `entry-card--${status}`,
    `entry-card--cat-${entry.category}`,
    isActiveMissable ? 'entry-card--missable' : '',
    relicSetId ? `entry-card--relic entry-card--relic-${relicSetId}` : '',
    highlighted ? 'entry-card--highlighted' : '',
    lockReason ? 'entry-card--origin-locked' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article id={`${domIdPrefix}-${entry.id}`} className={cardClasses}>
      <div className="entry-card__main">
        <div className="entry-card__seal-col">
          <button
            type="button"
            className={`wax-seal wax-seal--${status}`}
            onClick={() => onToggleDone(entry.id)}
            aria-pressed={status === 'done'}
            aria-label={
              status === 'done'
                ? `Unmark "${entry.title}" as completed`
                : `Mark "${entry.title}" as completed`
            }
            title={status === 'done' ? 'Completed — click to reset to To Do' : 'Click to seal as Completed'}
          >
            {status === 'done' && <Check size={18} strokeWidth={2.75} aria-hidden="true" />}
            {status === 'missed' && <X size={16} strokeWidth={2.5} aria-hidden="true" />}
            {status === 'skipped' && <Minus size={16} strokeWidth={2.5} aria-hidden="true" />}
            {status === 'todo' && <span className="wax-seal__rune" aria-hidden="true" />}
          </button>
        </div>

        <div className="entry-card__body">
          <div className="entry-card__header">
            <div className="entry-card__titles">
              <h3 className="entry-card__title">{entry.title}</h3>
              <p className="entry-card__subtitle">{entry.subtitle}</p>
            </div>

            <div className="entry-card__actions-top">
              {entry.category === 'achievement' && (
                <button
                  type="button"
                  className={`steam-chip ${accountAchievementUnlocked ? 'steam-chip--unlocked' : ''}`}
                  aria-pressed={accountAchievementUnlocked}
                  onClick={() => onToggleAccountAchievement(entry.id)}
                  title="Toggle Account-Wide Steam Achievement status across all profiles"
                >
                  <Award size={13} aria-hidden="true" />
                  <span>{accountAchievementUnlocked ? 'Steam Unlocked' : 'Steam: Locked'}</span>
                </button>
              )}

              <label className="status-select-wrap">
                <span className="sr-only">Status for {entry.title}</span>
                <select
                  className={`status-select status-select--${status}`}
                  value={status}
                  onChange={(e) => onSetStatus(entry.id, e.target.value as EntryStatus)}
                >
                  <option value="todo">To Do</option>
                  <option value="done">Done</option>
                  <option value="missed">Missed</option>
                  <option value="skipped">Skipped</option>
                </select>
              </label>
            </div>
          </div>

          <div className="entry-card__meta">
            <span className={`badge badge--cat-${entry.category}`}>{categoryMeta.shortLabel}</span>
            <span className="badge badge--subtle">{entry.subCategory}</span>
            <span className="badge badge--region">
              <Compass size={11} aria-hidden="true" />
              {getRegionName(entry.region)}
            </span>

            {relicSetId && (
              <span
                className={`badge badge--relic badge--relic-${relicSetId}`}
                title="Multi-Act Relic / Iconic Armor Set"
              >
                <Gem size={11} aria-hidden="true" />
                {RELIC_SET_BADGE_LABELS[relicSetId]}
              </span>
            )}

            {entry.missable && (
              <span className="badge badge--crimson" title={cutoffLabel ?? 'Missable entry'}>
                <AlertTriangle size={11} aria-hidden="true" />
                {cutoffLabel ? cutoffLabel.replace(/^Before /, 'PONR: ') : 'Missable'}
              </span>
            )}

            {entry.originLock && entry.originLock.length > 0 && (
              <span
                className={`badge ${lockReason ? 'badge--amber' : 'badge--emerald'}`}
                title={lockReason ?? 'Achievable with your current party'}
              >
                <Users size={11} aria-hidden="true" />
                {lockReason ??
                  `Origin: ${entry.originLock.map((o) => getOriginName(o)).join(' / ')}`}
              </span>
            )}

            {hasExclusive && (
              <span className="badge badge--crimson-outline">
                <GitFork size={11} aria-hidden="true" />
                Mutually Exclusive Choice
              </span>
            )}
          </div>

          {entry.missableWarning && (
            <div className="missable-callout">
              <AlertTriangle size={14} aria-hidden="true" />
              <span>{entry.missableWarning}</span>
            </div>
          )}

          {entry.requirements.length > 0 && (
            <div className="req-tags" aria-label="Requirements">
              {entry.requirements.map((req) => (
                <span key={req} className="req-tag">
                  {REQUIREMENT_LABELS[req] ?? req}
                </span>
              ))}
            </div>
          )}

          {/* STRICT BLIND SAFETY:
              When effectiveSpoiler === 'blind', NONE of hint, coordinates,
              statsOrReward, walkthrough, or deNotes are rendered in the DOM. */}
          <div className="spoiler-stage">
            {effectiveSpoiler === 'blind' && (
              <div className="spoiler-bar spoiler-bar--blind">
                <span className="spoiler-bar__notice">
                  <EyeOff size={14} aria-hidden="true" />
                  Spoiler Shield active — details hidden
                </span>
                <button
                  type="button"
                  className="btn btn--gold-outline"
                  onClick={() => onSetRevealed(entry.id, 'hint')}
                >
                  <Eye size={14} aria-hidden="true" />
                  Reveal Hint
                </button>
              </div>
            )}

            {effectiveSpoiler !== 'blind' && (
              <div className="spoiler-panel spoiler-panel--hint">
                <div className="spoiler-panel__head">
                  <span className="spoiler-panel__label">
                    <Sparkles size={13} aria-hidden="true" />
                    Gentle Hint
                  </span>
                  {entry.coordinates && (
                    <span className="coord-pill">
                      <MapPin size={12} aria-hidden="true" />
                      {entry.coordinates}
                    </span>
                  )}
                  {effectiveSpoiler === 'hint' && rehideButton}
                </div>
                <p className="spoiler-panel__lore">{entry.hint}</p>

                {effectiveSpoiler === 'hint' && (
                  <div className="spoiler-panel__actions">
                    <button
                      type="button"
                      className="btn btn--gold-outline"
                      onClick={() => onSetRevealed(entry.id, 'walkthrough')}
                    >
                      <BookOpen size={14} aria-hidden="true" />
                      Reveal Full Walkthrough
                    </button>
                  </div>
                )}
              </div>
            )}

            {effectiveSpoiler === 'walkthrough' && (
              <div className="spoiler-panel spoiler-panel--walkthrough">
                <div className="spoiler-panel__head">
                  <span className="spoiler-panel__label">
                    <Scroll size={13} aria-hidden="true" />
                    Definitive Edition Walkthrough
                  </span>
                  {rehideButton}
                </div>

                {entry.statsOrReward && (
                  <div className="reward-box">
                    <strong>Reward / Stats:</strong> {entry.statsOrReward}
                  </div>
                )}

                {entry.walkthrough.length > 0 && (
                  <ol className="walkthrough-steps">
                    {entry.walkthrough.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ol>
                )}

                {entry.deNotes && (
                  <div className="de-callout">
                    <strong>Definitive Edition Note:</strong> {entry.deNotes}
                  </div>
                )}
              </div>
            )}
          </div>

          {crossLinkCount > 0 && (
            <div className="cross-links">
              {showLinkTitles ? (
                <>
                  {hasExclusive && (
                    <div className="cross-links__group">
                      <span className="cross-links__label">
                        <GitFork size={12} aria-hidden="true" /> Exclusive with:
                      </span>
                      {exclusiveIds.map((targetId) => (
                        <button
                          key={targetId}
                          type="button"
                          className="ref-chip ref-chip--exclusive"
                          onClick={() => onJumpToEntry(targetId)}
                          title="Jump to mutually exclusive entry"
                        >
                          {entriesById.get(targetId)?.title ?? targetId}
                        </button>
                      ))}
                    </div>
                  )}

                  {hasRelated && (
                    <div className="cross-links__group">
                      <span className="cross-links__label">
                        <Link2 size={12} aria-hidden="true" /> Related:
                      </span>
                      {entry.relatedIds.map((targetId) => (
                        <button
                          key={targetId}
                          type="button"
                          className="ref-chip ref-chip--related"
                          onClick={() => onJumpToEntry(targetId)}
                          title="Jump to related entry"
                        >
                          {entriesById.get(targetId)?.title ?? targetId}
                        </button>
                      ))}
                    </div>
                  )}

                  {linksOptedIn && effectiveSpoiler === 'blind' && (
                    <button
                      type="button"
                      className="btn btn--text cross-links__hide"
                      onClick={() => setLinksOptInKey(null)}
                    >
                      <EyeOff size={13} aria-hidden="true" />
                      Hide
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn--text cross-links__toggle"
                  onClick={() => setLinksOptInKey(linksOptInScope)}
                  aria-label={`Show ${crossLinkCount} related or mutually exclusive ${
                    crossLinkCount === 1 ? 'entry' : 'entries'
                  } (may spoil)`}
                >
                  <Link2 size={13} aria-hidden="true" />
                  Related / exclusive entries ({crossLinkCount})
                </button>
              )}
            </div>
          )}

          <div className="notes-section">
            <button
              type="button"
              className={`notes-toggle ${note.trim().length > 0 ? 'notes-toggle--has-note' : ''}`}
              aria-expanded={notesOpen}
              onClick={() => setNotesOpen((prev) => !prev)}
            >
              <StickyNote size={13} aria-hidden="true" />
              <span>
                {notesOpen
                  ? 'Hide Personal Notes'
                  : note.trim().length > 0
                    ? 'Personal Note Saved — Edit'
                    : 'Add Personal Note'}
              </span>
            </button>

            {notesOpen && (
              <div className="notes-editor">
                <label className="sr-only" htmlFor={`note-${domIdPrefix}-${entry.id}`}>
                  Personal notes for {entry.title}
                </label>
                <textarea
                  id={`note-${domIdPrefix}-${entry.id}`}
                  rows={2}
                  value={note}
                  onChange={(e) => onSetNote(entry.id, e.target.value)}
                  placeholder="Jot down build ideas, who holds the key, or choices made in this save..."
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
