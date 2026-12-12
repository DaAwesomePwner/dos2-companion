import type { CatalogEntry } from '../data/catalogEntry';
import { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Flame,
} from 'lucide-react';
import type {
  EntryStatus,
  SaveProfile,
  SpoilerLevel,
} from '../types/grimoire';
import type { CutoffGroup } from '../state/selectors';
import { EntryCard } from './EntryCard';

interface PonrViewProps {
  actLabel: string;
  cutoffGroups: CutoffGroup[];
  profile: SaveProfile;
  globalSpoilerMode: SpoilerLevel;
  accountAchievements: Record<string, boolean>;
  entriesById: ReadonlyMap<string, CatalogEntry>;
  onToggleDone: (entryId: string) => void;
  onSetStatus: (entryId: string, status: EntryStatus) => void;
  onSetRevealed: (entryId: string, level: SpoilerLevel) => void;
  onSetNote: (entryId: string, note: string) => void;
  onToggleAccountAchievement: (entryId: string) => void;
  onJumpToEntry: (entryId: string) => void;
}

const ROMAN = ['I', 'II', 'III', 'IV'];

export function PonrView({
  actLabel,
  cutoffGroups,
  profile,
  globalSpoilerMode,
  accountAchievements,
  entriesById,
  onToggleDone,
  onSetStatus,
  onSetRevealed,
  onSetNote,
  onToggleAccountAchievement,
  onJumpToEntry,
}: PonrViewProps) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [remainingOnly, setRemainingOnly] = useState(false);

  const toggleGroup = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="ponr-view" aria-label="Before You Leave — Points of No Return">
      <div className="section-intro">
        <div>
          <h2 className="section-intro__title">
            <AlertOctagon size={20} className="text-crimson" aria-hidden="true" />
            Before You Leave — Points of No Return
          </h2>
          <p className="section-intro__desc">
            {actLabel} contains critical Points of No Return where quests fail, NPCs vanish, or
            whole zones lock permanently. Clear each checklist before crossing its trigger.
          </p>
        </div>

        <button
          type="button"
          className={`toggle-chip ${remainingOnly ? 'toggle-chip--gold' : ''}`}
          aria-pressed={remainingOnly}
          onClick={() => setRemainingOnly((prev) => !prev)}
        >
          <Flame size={14} aria-hidden="true" />
          <span>Hide Completed</span>
        </button>
      </div>

      <div className="ponr-list">
        {cutoffGroups.map((group) => {
          const isCollapsed = Boolean(collapsed[group.cutoff.id]);
          const allClear = group.total > 0 && group.remaining === 0;
          const visibleEntries = remainingOnly
            ? group.entries.filter((e) => (profile.entries[e.id] ?? 'todo') === 'todo')
            : group.entries;

          const ponrStateClass = allClear
            ? 'ponr-card--clear'
            : group.total > 0
              ? 'ponr-card--urgent'
              : '';

          return (
            <section key={group.cutoff.id} className={`ponr-card ${ponrStateClass}`.trim()}>
              <div className="ponr-card__header">
                <button
                  type="button"
                  className="ponr-card__toggle"
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleGroup(group.cutoff.id)}
                >
                  <span className="ponr-card__chevron" aria-hidden="true">
                    {isCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                  </span>
                  <span className="ponr-card__numeral">
                    {ROMAN[group.cutoff.order - 1] ?? group.cutoff.order}
                  </span>
                  <div className="ponr-card__heading">
                    <h3>{group.cutoff.title}</h3>
                    <p className="ponr-card__trigger">
                      <strong>Trigger:</strong> {group.cutoff.trigger}
                    </p>
                  </div>
                </button>

                <div className="ponr-card__status">
                  {allClear ? (
                    <span className="badge badge--emerald">
                      <CheckCircle2 size={12} aria-hidden="true" /> Clear to Proceed
                    </span>
                  ) : (
                    <span className="badge badge--crimson">
                      {group.remaining} remaining
                    </span>
                  )}
                  <span className="ponr-card__fraction">
                    {group.done} / {group.total} sealed
                  </span>
                </div>
              </div>

              <div className="ponr-card__warning">{group.cutoff.warning}</div>

              <div
                className="progress-track"
                role="progressbar"
                aria-valuenow={group.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${group.cutoff.title} completion`}
              >
                <div
                  className={`progress-track__fill ${
                    allClear ? 'progress-track__fill--emerald' : ''
                  }`}
                  style={{ width: `${group.percent}%` }}
                />
              </div>

              {!isCollapsed && (
                <div className="ponr-card__entries">
                  {group.total === 0 ? (
                    <div className="empty-inline">
                      No {actLabel} entries tied to this cutoff yet. Entries tagged with this Point
                      of No Return will appear here automatically.
                    </div>
                  ) : visibleEntries.length === 0 ? (
                    <div className="empty-inline empty-inline--emerald">
                      Every missable entry before this cutoff has been resolved. Safe to advance!
                    </div>
                  ) : (
                    visibleEntries.map((entry) => (
                      <EntryCard
                        key={entry.id}
                        entry={entry}
                        profile={profile}
                        globalSpoilerMode={globalSpoilerMode}
                        accountAchievementUnlocked={
                          accountAchievements[entry.id] === true
                        }
                        entriesById={entriesById}
                        domIdPrefix={`ponr-${group.cutoff.id}`}
                        onToggleDone={onToggleDone}
                        onSetStatus={onSetStatus}
                        onSetRevealed={onSetRevealed}
                        onSetNote={onSetNote}
                        onToggleAccountAchievement={onToggleAccountAchievement}
                        onJumpToEntry={onJumpToEntry}
                      />
                    ))
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
