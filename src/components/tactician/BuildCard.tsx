import { useId, useState } from 'react';
import { ChevronDown, Crosshair, EyeOff, Flame, Gem, PawPrint, Sparkles, Swords, UserCheck, Users } from 'lucide-react';
import type { SpoilerLevel } from '../../types/grimoire';
import { shouldShowCrossLinkTitles } from '../../state/tacticianSelectors';
import type { TacticianBuild } from '../../types/tacticianBuilds';
import { BUILD_DOM_PREFIX, DIFFICULTY_LABELS, ORIGIN_LABELS, ROLE_LABELS } from './labels';

interface BuildCardProps {
  build: TacticianBuild;
  highlighted?: boolean;
  /** Active save is flagged Lone Wolf: the Lone Wolf notes are emphasised. */
  loneWolf?: boolean;
  /** Opens a Grimoire entry; without it, BiS gear renders as plain (non-interactive) chips. */
  onJumpToEntry?: (entryId: string) => void;
  getEntryTitle?: (entryId: string) => string | undefined;
  /** Gear titles can name late-act uniques; in Blind they sit behind an opt-in. Defaults to 'blind'. */
  spoilerMode?: SpoilerLevel;
}

function ListBlock({ title, items, ordered = false }: { title: string; items: readonly string[]; ordered?: boolean }) {
  if (items.length === 0) return null;
  const List = ordered ? 'ol' : 'ul';
  return (
    <div className="tactician-build__block">
      <h5>{title}</h5>
      <List>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </List>
    </div>
  );
}

function KeyGear({
  entryIds,
  spoilerMode,
  onJumpToEntry,
  getEntryTitle,
}: {
  entryIds: readonly string[];
  spoilerMode: SpoilerLevel;
  onJumpToEntry?: (entryId: string) => void;
  getEntryTitle?: (entryId: string) => string | undefined;
}) {
  const [optedIn, setOptedIn] = useState(false);
  if (entryIds.length === 0) return null;
  const count = entryIds.length;

  // Mirrors StepSpoilers: in Blind only the count renders until the player opts in.
  if (!shouldShowCrossLinkTitles(spoilerMode, optedIn)) {
    return (
      <div className="tactician-build__gear">
        <button
          type="button"
          className="btn btn--text tactician-build__gear-toggle"
          onClick={() => setOptedIn(true)}
          aria-label={`Show ${count} key gear Grimoire ${count === 1 ? 'entry' : 'entries'} (may spoil)`}
        >
          <Gem size={13} aria-hidden="true" />
          Key gear &amp; items ({count})
        </button>
      </div>
    );
  }

  return (
    <div className="tactician-build__gear">
      <h5>
        <Gem size={12} aria-hidden="true" /> Key Gear &amp; Items (Grimoire)
      </h5>
      <ul className="tactician-build__gear-list">
        {entryIds.map((entryId) => {
          const label = getEntryTitle?.(entryId) ?? entryId;
          return (
            <li key={entryId}>
              {onJumpToEntry ? (
                <button
                  type="button"
                  className="ref-chip ref-chip--related tactician-ref-chip tactician-gear-chip"
                  onClick={() => onJumpToEntry(entryId)}
                  title="Open this item in the Grimoire"
                >
                  {label}
                </button>
              ) : (
                <span className="ref-chip ref-chip--related tactician-gear-chip">{label}</span>
              )}
            </li>
          );
        })}
        {optedIn && spoilerMode === 'blind' && (
          <li>
            <button type="button" className="btn btn--text" onClick={() => setOptedIn(false)}>
              <EyeOff size={13} aria-hidden="true" />
              Hide key gear
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

export function BuildCard({
  build,
  highlighted = false,
  loneWolf = false,
  onJumpToEntry,
  getEntryTitle,
  spoilerMode = 'blind',
}: BuildCardProps) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const titleId = `${BUILD_DOM_PREFIX}${build.id}-title`;

  return (
    <article
      id={`${BUILD_DOM_PREFIX}${build.id}`}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={`tactician-build tactician-build--${build.role} ${highlighted ? 'tactician-build--highlighted' : ''}`}
    >
      <header className="tactician-build__header">
        <div className="tactician-build__badges">
          <span className={`badge tactician-role tactician-role--${build.role}`}>{ROLE_LABELS[build.role]}</span>
          <span className={`badge tactician-difficulty tactician-difficulty--${build.difficulty}`}>
            {DIFFICULTY_LABELS[build.difficulty]}
          </span>
        </div>
        <h4 className="tactician-build__name" id={titleId}>
          {build.name}
        </h4>
        <p className="tactician-build__tagline">{build.tagline}</p>
      </header>

      <dl className="tactician-build__facts">
        <div>
          <dt>
            <Flame size={12} aria-hidden="true" /> Damage
          </dt>
          <dd className="tactician-chips">
            {build.damageTypes.map((type) => (
              <span key={type} className={`tactician-dmg tactician-dmg--${type.toLowerCase()}`}>
                {type}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt>Attributes</dt>
          <dd>{build.primaryAttributes.join(' › ')}</dd>
        </div>
        <div>
          <dt>
            <Swords size={12} aria-hidden="true" /> Combat priority
          </dt>
          <dd>
            <ol className="tactician-build__abilities">
              {build.combatAbilities.map((entry) => (
                <li key={entry.ability}>{entry.ability}</li>
              ))}
            </ol>
          </dd>
        </div>
        {build.civilAbilities.length > 0 && (
          <div>
            <dt>Civil</dt>
            <dd>{build.civilAbilities.join(', ')}</dd>
          </div>
        )}
        <div>
          <dt>
            <Sparkles size={12} aria-hidden="true" /> Key talents
          </dt>
          <dd className="tactician-chips">
            {build.keyTalents.map((talent) => (
              <span key={talent} className="tactician-chip">
                {talent}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt>
            <Users size={12} aria-hidden="true" /> Origin fits
          </dt>
          <dd>{build.originFits.map((origin) => ORIGIN_LABELS[origin]).join(', ')}</dd>
        </div>
      </dl>

      {build.loneWolfNotes && (
        <div className={`tactician-build__lone-wolf ${loneWolf ? 'tactician-build__lone-wolf--active' : ''}`}>
          <span className="tactician-build__lone-wolf-label">
            {loneWolf ? <UserCheck size={12} aria-hidden="true" /> : <PawPrint size={12} aria-hidden="true" />}
            {loneWolf ? 'Lone Wolf — your save' : 'Lone Wolf notes'}
          </span>
          <p>{build.loneWolfNotes}</p>
        </div>
      )}

      <KeyGear
        entryIds={build.relatedEntryIds ?? []}
        spoilerMode={spoilerMode}
        onJumpToEntry={onJumpToEntry}
        getEntryTitle={getEntryTitle}
      />

      <button
        type="button"
        className="tactician-build__expand"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <span>{expanded ? 'Hide build plan' : 'Show full build plan'}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {expanded && (
        <div className="tactician-build__details" id={detailsId}>
          <p className="tactician-build__note">{build.attributeNotes}</p>

          <div className="tactician-build__block">
            <h5>Combat ability plan</h5>
            <ol>
              {build.combatAbilities.map((entry) => (
                <li key={entry.ability}>
                  <strong>{entry.ability}</strong> — {entry.note}
                </li>
              ))}
            </ol>
          </div>

          <div className="tactician-build__phase tactician-build__phase--early">
            <h5>
              <Crosshair size={13} aria-hidden="true" /> Early Fort Joy ({build.earlyGame.levelRange})
            </h5>
            <div className="tactician-build__phase-grid">
              <ListBlock title="Skillbooks" items={build.earlyGame.skillbooks} />
              <ListBlock title="Gear" items={build.earlyGame.gear} />
            </div>
            <ListBlock title="Notes" items={build.earlyGame.notes} />
          </div>

          <div className="tactician-build__phase">
            <h5>Core skills</h5>
            <div className="tactician-build__phase-grid">
              <ListBlock title="Mid game" items={build.coreSkills.midGame} />
              <ListBlock title="Late game" items={build.coreSkills.lateGame} />
            </div>
          </div>

          <ListBlock title="Combat loop" items={build.combatLoop} ordered />
          <ListBlock title="Synergies" items={build.synergies} />
          <p className="tactician-build__note">
            <strong>Origins:</strong> {build.originNotes}
          </p>
        </div>
      )}
    </article>
  );
}
