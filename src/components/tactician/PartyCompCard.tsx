import { ArrowDownRight, Info, UserCheck } from 'lucide-react';
import type { PartyComposition, TacticianBuild } from '../../types/tacticianBuilds';
import { COMP_KIND_LABELS, ROLE_LABELS } from './labels';

interface PartyCompCardProps {
  comp: PartyComposition;
  buildsById: ReadonlyMap<string, TacticianBuild>;
  profileLoneWolf: boolean;
  onJumpToBuild: (buildId: string) => void;
}

function CompList({ title, items, variant }: { title: string; items: readonly string[]; variant: string }) {
  if (items.length === 0) return null;
  return (
    <div className={`tactician-comp__list tactician-comp__list--${variant}`}>
      <h5>{title}</h5>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function PartyCompCard({ comp, buildsById, profileLoneWolf, onJumpToBuild }: PartyCompCardProps) {
  const matchesSave = comp.loneWolf && profileLoneWolf;
  const classes = [
    'tactician-comp',
    `tactician-comp--${comp.kind}`,
    matchesSave ? 'tactician-comp--match' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={classes} aria-labelledby={`tactician-comp-${comp.id}`}>
      <header className="tactician-comp__header">
        <div className="tactician-build__badges">
          <span className="badge badge--subtle">{COMP_KIND_LABELS[comp.kind]}</span>
          <span className="badge badge--subtle">{comp.partySize} characters</span>
          {matchesSave && (
            <span className="badge badge--emerald">
              <UserCheck size={11} aria-hidden="true" />
              Matches your Lone Wolf save
            </span>
          )}
        </div>
        <h4 className="tactician-comp__name" id={`tactician-comp-${comp.id}`}>
          {comp.name}
        </h4>
        <p className="tactician-comp__summary">{comp.summary}</p>
        {comp.loneWolf && !profileLoneWolf && (
          <p className="tactician-comp__note">
            <Info size={13} aria-hidden="true" />
            Requires the Lone Wolf talent on every member — this save isn’t flagged Lone Wolf.
          </p>
        )}
      </header>

      <div className="tactician-comp__members">
        <h5>Members</h5>
        <ul>
          {comp.buildIds.map((buildId, index) => {
            const build = buildsById.get(buildId);
            return (
              <li key={`${buildId}-${index}`}>
                <button
                  type="button"
                  className="tactician-comp__member"
                  onClick={() => onJumpToBuild(buildId)}
                  disabled={!build}
                >
                  <span className="tactician-comp__member-name">{build?.name ?? buildId}</span>
                  {build && (
                    <span className={`badge tactician-role tactician-role--${build.role}`}>
                      {ROLE_LABELS[build.role]}
                    </span>
                  )}
                  <ArrowDownRight size={14} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="tactician-comp__grid">
        <CompList title="Strengths" items={comp.strengths} variant="strengths" />
        <CompList title="Weaknesses" items={comp.weaknesses} variant="weaknesses" />
      </div>
      <CompList title="Tactician tips" items={comp.tips} variant="tips" />
    </article>
  );
}
