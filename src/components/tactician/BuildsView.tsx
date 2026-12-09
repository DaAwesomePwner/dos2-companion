import { useEffect, useRef, useState } from 'react';
import { Swords, Users } from 'lucide-react';
import type { SpoilerLevel } from '../../types/grimoire';
import type { PartyComposition, TacticianBuild } from '../../types/tacticianBuilds';
import {
  countBuildsByRole,
  filterBuildsByRole,
  sortCompsForProfile,
  type BuildRoleFilter,
} from '../../state/tacticianSelectors';
import { BuildCard } from './BuildCard';
import { PartyCompCard } from './PartyCompCard';
import { BUILD_DOM_PREFIX, ROLE_LABELS, scrollToElement } from './labels';

export interface BuildsViewProps {
  builds: readonly TacticianBuild[];
  comps: readonly PartyComposition[];
  loneWolf: boolean;
  /** Opens a Grimoire entry (BiS gear cross-links). Optional so the view renders standalone. */
  onJumpToEntry?: (entryId: string) => void;
  getEntryTitle?: (entryId: string) => string | undefined;
  /** Gates BiS gear titles like step cross-links. Defaults to 'blind' (safest). */
  spoilerMode?: SpoilerLevel;
}

const ROLE_FILTERS: BuildRoleFilter[] = ['all', 'physical', 'magical', 'support', 'hybrid'];
const HIGHLIGHT_MS = 1800;

export function BuildsView({
  builds,
  comps,
  loneWolf,
  onJumpToEntry,
  getEntryTitle,
  spoilerMode = 'blind',
}: BuildsViewProps) {
  const [role, setRole] = useState<BuildRoleFilter>('all');
  const [pendingJump, setPendingJump] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const highlightTimer = useRef<number | undefined>(undefined);

  const buildsById = new Map(builds.map((build) => [build.id, build]));
  const counts = countBuildsByRole(builds);
  const visibleBuilds = filterBuildsByRole(builds, role);
  const sortedComps = sortCompsForProfile(comps, loneWolf);

  // Scroll after render so a build hidden by the role filter is mounted first.
  useEffect(() => {
    if (!pendingJump) return;
    if (scrollToElement(`${BUILD_DOM_PREFIX}${pendingJump}`)) {
      setHighlightedId(pendingJump);
      window.clearTimeout(highlightTimer.current);
      highlightTimer.current = window.setTimeout(() => setHighlightedId(null), HIGHLIGHT_MS);
    }
    setPendingJump(null);
  }, [pendingJump]);

  useEffect(() => () => window.clearTimeout(highlightTimer.current), []);

  const jumpToBuild = (buildId: string) => {
    const build = buildsById.get(buildId);
    if (build && role !== 'all' && build.role !== role) setRole('all');
    setPendingJump(buildId);
  };

  return (
    <div className="tactician-builds tactician-builds-workspace">
      <section className="tactician-builds-main" aria-labelledby="tactician-builds-title">
        <div className="tactician-subhead">
          <h3 id="tactician-builds-title">
            <Swords size={18} aria-hidden="true" />
            Recommended Builds
          </h3>
          <div className="tactician-role-filter" role="group" aria-label="Filter builds by role">
            {ROLE_FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`pill-btn tactician-filter-chip ${role === filter ? 'pill-btn--active tactician-filter-chip--active' : ''}`}
                aria-pressed={role === filter}
                onClick={() => setRole(filter)}
              >
                {filter === 'all' ? 'All' : ROLE_LABELS[filter]}
                <span className="pill-btn__count tactician-filter-chip__count">{counts[filter]}</span>
              </button>
            ))}
          </div>
        </div>

        {visibleBuilds.length === 0 ? (
          <p className="tactician-empty">
            {role === 'all' ? 'No builds yet.' : `No ${ROLE_LABELS[role]} builds yet.`}
          </p>
        ) : (
          <div className="tactician-build-grid">
            {visibleBuilds.map((build) => (
              <BuildCard
                key={build.id}
                build={build}
                highlighted={highlightedId === build.id}
                loneWolf={loneWolf}
                onJumpToEntry={onJumpToEntry}
                getEntryTitle={getEntryTitle}
                spoilerMode={spoilerMode}
              />
            ))}
          </div>
        )}
      </section>

      <section className="tactician-builds-rail" aria-labelledby="tactician-comps-title">
        <div className="tactician-subhead">
          <h3 id="tactician-comps-title">
            <Users size={18} aria-hidden="true" />
            Party Compositions
          </h3>
          <p className="tactician-subhead__note">
            {loneWolf
              ? 'Your save is flagged Lone Wolf — matching two-character comps are listed first.'
              : 'Lone Wolf comps need the Lone Wolf talent; flag the save as Lone Wolf to prioritise them.'}
          </p>
        </div>
        <div className="tactician-comp-grid">
          {sortedComps.map((comp) => (
            <PartyCompCard
              key={comp.id}
              comp={comp}
              buildsById={buildsById}
              profileLoneWolf={loneWolf}
              onJumpToBuild={jumpToBuild}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
