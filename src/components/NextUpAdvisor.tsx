import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Compass, RefreshCw } from 'lucide-react';
import type {
  ActId, CutoffMetadata, GrimoireEntry, SaveProfile, SpoilerLevel,
} from '../types/grimoire';
import { computeMissablesRadar, getActSync } from '../state/advisorSelectors';
import { MissablesCard } from './advisor/MissablesCard';
import { Recommendations } from './advisor/Recommendations';
import '../styles/advisor.css';

interface NextUpAdvisorProps {
  standalone?: boolean;
  act: ActId;
  actLabel: string;
  profile: SaveProfile;
  spoilerMode: SpoilerLevel;
  onOpenGuide: () => void;
  actEntries: readonly GrimoireEntry[];
  actCutoffs: readonly CutoffMetadata[];
  entriesById: ReadonlyMap<string, GrimoireEntry>;
  onJumpToEntry: (entryId: string) => void;
  onOpenPonrTab: () => void;
  onOpenSaveSync: () => void;
}

// A new profile or sync resets expansion and drops pending guide requests.
export function NextUpAdvisor(props: NextUpAdvisorProps) {
  return <AdvisorPanel key={`${props.profile.id}:${props.profile.saveSync?.syncedAt}`} {...props} />;
}

function AdvisorPanel({
  standalone,
  act,
  actLabel,
  profile,
  spoilerMode,
  onOpenGuide,
  actEntries,
  actCutoffs,
  entriesById,
  onJumpToEntry,
  onOpenPonrTab,
  onOpenSaveSync,
}: NextUpAdvisorProps) {
  const [expanded, setExpanded] = useState(Boolean(standalone || profile.saveSync));
  const sync = getActSync(act, profile);
  const radar = useMemo(
    () => computeMissablesRadar(act, profile, actEntries, actCutoffs),
    [act, profile, actEntries, actCutoffs],
  );

  // Every shipped act has entries. A pending act change is not an empty checklist.
  if (!actEntries.some((entry) => entry.act === act)) {
    return <p role="status">Loading {actLabel} checklist…</p>;
  }

  return (
    <section className="advisor-panel" aria-label="Next-Up Advisor and Remaining Missables">
      <div className="advisor-panel__bar">
        <button
          type="button"
          className="advisor-panel__toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? (
            <ChevronDown size={16} aria-hidden="true" />
          ) : (
            <ChevronRight size={16} aria-hidden="true" />
          )}
          <Compass size={16} className="text-gold" aria-hidden="true" />
          <span className="advisor-panel__heading">
            Try This Next &amp; Remaining Missables ({actLabel})
          </span>
          {sync && (
            <span className="badge badge--source">
              {sync.partyLevel === undefined ? 'Level unknown' : `Synced · Lvl ${sync.partyLevel}`}
            </span>
          )}
          {radar.totalRemainingMissablesInAct > 0 && (
            <span className="badge badge--crimson">
              {radar.totalRemainingMissablesInAct} missable
              {radar.totalRemainingMissablesInAct === 1 ? '' : 's'} left for this party
            </span>
          )}
        </button>

        <button
          type="button"
          className="btn btn--gold-outline btn--sm"
          onClick={onOpenSaveSync}
        >
          <RefreshCw size={13} aria-hidden="true" />
          {profile.saveSync ? 'Re-Sync .lsv' : 'Sync .lsv Save'}
        </button>
      </div>

      {expanded && (
        <div className="advisor-panel__grid">
          <Recommendations
            key={act}
            act={act}
            profile={profile}
            entriesById={entriesById}
            radar={radar}
            spoilerMode={spoilerMode}
            onJumpToEntry={onJumpToEntry}
            onOpenGuide={onOpenGuide}
          />
          <MissablesCard
            radar={radar}
            spoilerMode={spoilerMode}
            onJumpToEntry={onJumpToEntry}
            onOpenPonrTab={onOpenPonrTab}
          />
        </div>
      )}
    </section>
  );
}
