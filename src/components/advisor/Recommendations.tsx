import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { REQUIREMENT_LABELS } from '../../data/meta';
import type { ActId, GrimoireEntry, SaveProfile, SpoilerLevel } from '../../types/grimoire';
import type { TacticianStep } from '../../types/tactician';
import {
  computeNextUpRecommendations, countRemainingEssentials, getActSync, type MissablesRadarSummary,
} from '../../state/advisorSelectors';

interface RecommendationProps {
  act: ActId;
  profile: SaveProfile;
  entriesById: ReadonlyMap<string, GrimoireEntry>;
  radar: MissablesRadarSummary;
  spoilerMode: SpoilerLevel;
  onJumpToEntry: (entryId: string) => void;
  onOpenGuide: () => void;
}

type GuideState = 'loading' | 'failed' | readonly TacticianStep[];

// Only mounted while expanded. The parent keys this request by act and profile.
export function Recommendations(props: RecommendationProps) {
  const [guide, setGuide] = useState<GuideState>('loading');
  const { act } = props;
  const loading = guide === 'loading';
  useEffect(() => {
    if (!loading) return;
    let cancelled = false;
    import('../../data/tactician').then(({ TACTICIAN_ACT_GUIDES }) => {
      const steps = TACTICIAN_ACT_GUIDES.find((item) => item.act === act)?.steps;
      if (!cancelled) setGuide(steps?.length ? steps : 'failed');
    }).catch(() => {
      if (!cancelled) setGuide('failed');
    });
    return () => { cancelled = true; };
  }, [act, loading]);

  return <RecommendationCard {...props} guide={guide} retry={() => setGuide('loading')} />;
}

function calibration(act: ActId, profile: SaveProfile) {
  const sync = getActSync(act, profile);
  if (!profile.saveSync) return 'Guide order · Sync a save for party level and journal matches.';
  if (!profile.saveSync.importedAct) return 'Save act unknown · Re-sync to match this act.';
  if (!sync) return 'Guide order · The imported save is from another act.';
  if (sync.partyLevel === undefined) return 'Guide order · Party level unknown in this save.';
  return sync.partyXpPercent === 100
    ? `Party level ${sync.partyLevel}`
    : `Party level ${sync.partyLevel} · ${sync.partyXpPercent}% to level ${sync.partyLevel + 1}`;
}

function emptyAdvice(act: ActId, radar: MissablesRadarSummary, essential: number) {
  const count = radar.totalRemainingMissablesInAct;
  if (count > 0) {
    return `Review ${count} remaining missable${count === 1 ? '' : 's'} before proceeding.`;
  }
  if (radar.remainingMainQuests.length || essential) return 'Check your remaining story progress.';
  return act === 'act4'
    ? 'No more route suggestions for the final act. Review your endgame checklist.'
    : 'No more route suggestions. Review the PONR list before leaving.';
}

export function RecommendationCard({
  act, profile, entriesById, radar, spoilerMode, onJumpToEntry, onOpenGuide, guide, retry,
}: RecommendationProps & { guide: GuideState; retry: () => void }) {
  const blind = spoilerMode === 'blind';
  const steps = typeof guide === 'string' ? [] : guide.filter((step) => step.act === act);
  const essential = countRemainingEssentials(steps, profile);
  const next = computeNextUpRecommendations(act, profile, steps, entriesById);
  const mainQuest = radar.remainingMainQuests[0];

  return (
    <div className="advisor-card">
      <div className="advisor-card__head">
        <div className="advisor-card__title">
          <Sparkles size={15} className="text-gold" aria-hidden="true" />
          <h3>Recommended Next</h3>
        </div>
        <button type="button" className="advisor-link" onClick={onOpenGuide}>Open Guide →</button>
      </div>
      <p className="advisor-item__summary">{calibration(act, profile)}</p>
      {guide === 'failed' ? (
        <div role="alert">
          Could not load the walkthrough.{' '}
          <button type="button" className="advisor-link" onClick={retry}>Retry</button>
        </div>
      ) : !steps.length ? (
        <p role="status">Loading recommendations…</p>
      ) : (
        <>
          {(essential > 0 || mainQuest) && (
            <div className="advisor-item__meta">
              {essential > 0 && (
                <span className="badge badge--amber">
                  {essential} essential step{essential === 1 ? '' : 's'} left
                </span>
              )}
              {mainQuest && (
                <button type="button" className="advisor-link" onClick={() => onJumpToEntry(mainQuest.id)}>
                  Review main quests ({radar.remainingMainQuests.length}) →
                </button>
              )}
            </div>
          )}
          {next.length === 0 ? (
            <p className="text-sm">{emptyAdvice(act, radar, essential)}</p>
          ) : (
            <ul className="advisor-list">
              {next.map((rec) => {
                const { step, remainingEntries } = rec;
                const primary = remainingEntries[0];
                return (
                  <li key={step.id} className="advisor-item">
                    <div className="advisor-item__top">
                      <strong className="advisor-item__title">
                        {blind ? `Step ${step.order} · ${step.kind} · ${step.priority}` : step.title}
                      </strong>
                      <span className={`advisor-fit advisor-fit--${rec.levelFit}`}>{rec.levelBadgeText}</span>
                    </div>
                    {!blind && <p className="advisor-item__summary">{step.summary}</p>}
                    <div className="advisor-item__meta">
                      <span className="advisor-item__summary">{blind ? `Danger · ${step.danger}` : step.area}</span>
                      {rec.hasActiveJournalQuest && <span className="badge badge--source">In journal</span>}
                      {rec.hasMissableEntry && <span className="badge badge--crimson">Missable</span>}
                      {!blind && rec.unconfirmedRequirements.slice(0, 2).map((req) => (
                        <span key={req} className="badge badge--amber">Check {REQUIREMENT_LABELS[req]}</span>
                      ))}
                      {!blind && rec.confirmedRequirements.slice(0, 2).map((req) => (
                        <span key={req} className="badge badge--source">{REQUIREMENT_LABELS[req]} detected</span>
                      ))}
                      {primary && (
                        <button type="button" className="advisor-link" onClick={() => onJumpToEntry(primary.id)}>
                          View Entry →
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
