import { useState } from 'react';
import { BookOpen, Eye, EyeOff, Link2, Scroll, Sparkles } from 'lucide-react';
import type { SpoilerLevel } from '../../types/grimoire';
import type { TacticianStep } from '../../types/tactician';
import { getVisibleSpoilerFields, shouldShowCrossLinkTitles } from '../../state/tacticianSelectors';

interface StepSpoilersProps {
  step: TacticianStep;
  spoilerMode: SpoilerLevel;
  onJumpToEntry: (entryId: string) => void;
  getEntryTitle: (entryId: string) => string | undefined;
}

/**
 * STRICT SPOILER SAFETY (mirrors EntryCard): text above the effective level is never
 * rendered into the DOM — `getVisibleSpoilerFields` omits it entirely. Local reveals
 * live in component state only and are not persisted to the save profile.
 */
export function StepSpoilers({ step, spoilerMode, onJumpToEntry, getEntryTitle }: StepSpoilersProps) {
  const [localReveal, setLocalReveal] = useState<SpoilerLevel>('blind');
  const [linksOptedIn, setLinksOptedIn] = useState(false);
  const fields = getVisibleSpoilerFields(step, spoilerMode, localReveal);
  const relatedCount = step.relatedEntryIds.length;
  const showLinkTitles = shouldShowCrossLinkTitles(fields.effectiveLevel, linksOptedIn);
  const rehide = () => {
    setLocalReveal('blind');
    setLinksOptedIn(false);
  };

  const revealButton =
    fields.nextReveal === 'hint' ? (
      <button type="button" className="btn btn--gold-outline btn--sm" onClick={() => setLocalReveal('hint')}>
        <Eye size={14} aria-hidden="true" />
        Reveal hint
      </button>
    ) : fields.nextReveal === 'walkthrough' ? (
      <button
        type="button"
        className="btn btn--gold-outline btn--sm"
        onClick={() => setLocalReveal('walkthrough')}
      >
        <BookOpen size={14} aria-hidden="true" />
        Reveal full details
      </button>
    ) : null;

  const rehideButton = fields.canRehide ? (
    <button type="button" className="btn btn--text" onClick={rehide}>
      <EyeOff size={13} aria-hidden="true" />
      Re-hide
    </button>
  ) : null;

  const hasVisibleText = Boolean(fields.hint || fields.spoilerDetails);

  return (
    <div className="tactician-spoilers">
      {!hasVisibleText && revealButton && (
        <div className="spoiler-bar spoiler-bar--blind tactician-spoilers__bar">
          <span className="spoiler-bar__notice">
            <EyeOff size={14} aria-hidden="true" />
            {fields.effectiveLevel === 'blind' ? 'Spoiler Shield active' : 'Full details hidden'}
          </span>
          {revealButton}
        </div>
      )}

      {fields.hint && (
        <div className="spoiler-panel spoiler-panel--hint">
          <div className="spoiler-panel__head">
            <span className="spoiler-panel__label">
              <Sparkles size={13} aria-hidden="true" />
              Gentle Hint
            </span>
            {!fields.spoilerDetails && rehideButton}
          </div>
          <p className="spoiler-panel__lore">{fields.hint}</p>
          {revealButton && <div className="spoiler-panel__actions">{revealButton}</div>}
        </div>
      )}

      {fields.spoilerDetails && (
        <div className="spoiler-panel spoiler-panel--walkthrough">
          <div className="spoiler-panel__head">
            <span className="spoiler-panel__label">
              <Scroll size={13} aria-hidden="true" />
              Full Walkthrough
            </span>
            {rehideButton}
          </div>
          <ul className="tactician-spoilers__details">
            {fields.spoilerDetails.map((detail, index) => (
              <li key={index}>{detail}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Cross-link titles can name quests or items, so in Blind they sit behind an
          explicit opt-in that only reveals the count until pressed. */}
      {relatedCount > 0 && (
        <div className="cross-links tactician-spoilers__links">
          {showLinkTitles ? (
            <div className="cross-links__group">
              <span className="cross-links__label">
                <Link2 size={12} aria-hidden="true" /> Grimoire:
              </span>
              {step.relatedEntryIds.map((entryId) => (
                <button
                  key={entryId}
                  type="button"
                  className="ref-chip ref-chip--related tactician-ref-chip"
                  onClick={() => onJumpToEntry(entryId)}
                  title="Open this entry in the Grimoire"
                >
                  {getEntryTitle(entryId) ?? entryId}
                </button>
              ))}
              {linksOptedIn && fields.effectiveLevel === 'blind' && (
                <button type="button" className="btn btn--text" onClick={() => setLinksOptedIn(false)}>
                  <EyeOff size={13} aria-hidden="true" />
                  Hide
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="btn btn--text tactician-spoilers__links-toggle"
              onClick={() => setLinksOptedIn(true)}
              aria-label={`Show ${relatedCount} related Grimoire ${relatedCount === 1 ? 'entry' : 'entries'} (may spoil)`}
            >
              <Link2 size={13} aria-hidden="true" />
              Related Grimoire entries ({relatedCount})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
