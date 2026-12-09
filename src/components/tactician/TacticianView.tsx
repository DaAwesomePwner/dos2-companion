import { useRef, useState, type JSX, type KeyboardEvent } from 'react';
import { BookOpenCheck, Map as MapIcon, Swords } from 'lucide-react';
import type { ActId, SaveProfile, SpoilerLevel } from '../../types/grimoire';
import { ACT1_EARLY_GAME_SECTIONS, TACTICIAN_ACT_GUIDES } from '../../data/tactician';
import { TACTICIAN_BUILDS } from '../../data/tactician/builds';
import { PARTY_COMPOSITIONS } from '../../data/tactician/parties';
import { getOverallTacticianProgress } from '../../state/tacticianSelectors';
import { BuildsView } from './BuildsView';
import { WalkthroughView } from './WalkthroughView';
import '../../styles/tactician.css';

export type TacticianSection = 'walkthrough' | 'builds';

export interface TacticianViewProps {
  profile: SaveProfile;
  spoilerMode: SpoilerLevel;
  section: TacticianSection;
  onSectionChange: (section: TacticianSection) => void;
  onToggleStep: (stepId: string) => void;
  onSetSteps: (stepIds: string[], done: boolean) => void;
  onResetProgress: (stepIds?: string[]) => void;
  onJumpToEntry: (entryId: string) => void;
  getEntryTitle: (entryId: string) => string | undefined;
}

const SECTIONS: { id: TacticianSection; label: string; icon: typeof MapIcon }[] = [
  { id: 'walkthrough', label: 'Walkthrough', icon: MapIcon },
  { id: 'builds', label: 'Builds & Party Comps', icon: Swords },
];

const tabId = (section: TacticianSection) => `tactician-tab-${section}`;
const panelId = (section: TacticianSection) => `tactician-panel-${section}`;

/**
 * Keyed by profile id: every piece of local UI state below (selected act, filters,
 * per-step spoiler reveals, cross-link opt-ins, build filters) is per-save and must
 * never carry over to another profile — otherwise text revealed in one save would
 * render in another save's Blind view. Kept hook-free so the keying is testable.
 */
export function TacticianView(props: TacticianViewProps): JSX.Element {
  return <TacticianViewBody key={props.profile.id} {...props} />;
}

export function TacticianViewBody(props: TacticianViewProps): JSX.Element {
  const { profile, spoilerMode, section, onSectionChange } = props;
  const [selectedAct, setSelectedAct] = useState<ActId>(profile.currentAct);
  const tabRefs = useRef<Partial<Record<TacticianSection, HTMLButtonElement | null>>>({});
  const overall = getOverallTacticianProgress(TACTICIAN_ACT_GUIDES, profile.tacticianProgress);
  const tabBadges: Record<TacticianSection, { text: string; label: string; tone: string }> = {
    walkthrough: {
      text: `${overall.done}/${overall.total}`,
      label: `${overall.done} of ${overall.total} steps done`,
      tone: overall.total > 0 && overall.done === overall.total ? 'view-tab__badge--emerald' : '',
    },
    builds: {
      text: String(TACTICIAN_BUILDS.length),
      label: `${TACTICIAN_BUILDS.length} builds`,
      tone: '',
    },
  };

  // Roving tabindex with arrow / Home / End keys (WAI-ARIA tabs pattern, automatic activation).
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % SECTIONS.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + SECTIONS.length) % SECTIONS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = SECTIONS.length - 1;
    else return;
    event.preventDefault();
    const target = SECTIONS[next].id;
    onSectionChange(target);
    tabRefs.current[target]?.focus();
  };

  return (
    <section className="tactician-view" aria-labelledby="tactician-view-title">
      <div className="section-intro tactician-intro">
        <div>
          <h2 className="section-intro__title" id="tactician-view-title">
            <BookOpenCheck size={20} className="tactician-intro__icon" aria-hidden="true" />
            Tactician Guide
          </h2>
          <p className="section-intro__desc">
            A Tactician-difficulty route through all four acts, plus proven builds and party
            compositions. Spoiler details follow your Spoiler Shield setting.
          </p>
        </div>
        {overall.total > 0 && (
          <div className="tactician-intro__progress" aria-label="Overall walkthrough progress">
            <strong>{overall.percent}%</strong>
            <span>
              {overall.done}/{overall.total} steps
            </span>
          </div>
        )}
      </div>

      <div className="view-tabs tactician-tabs" role="tablist" aria-label="Tactician Guide sections">
        {SECTIONS.map(({ id, label, icon: Icon }, index) => {
          const active = id === section;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              type="button"
              role="tab"
              id={tabId(id)}
              aria-selected={active}
              aria-controls={panelId(id)}
              tabIndex={active ? 0 : -1}
              className={`view-tab tactician-tab ${active ? 'view-tab--active' : ''}`}
              onClick={() => onSectionChange(id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
              <span className={`view-tab__badge tactician-tab__badge ${tabBadges[id].tone}`}>
                <span aria-hidden="true">{tabBadges[id].text}</span>
                <span className="sr-only">, {tabBadges[id].label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="tactician-panel"
        role="tabpanel"
        id={panelId(section)}
        aria-labelledby={tabId(section)}
        tabIndex={0}
      >
        {section === 'walkthrough' ? (
          <WalkthroughView
            guides={TACTICIAN_ACT_GUIDES}
            earlyGameSections={ACT1_EARLY_GAME_SECTIONS}
            selectedAct={selectedAct}
            onSelectAct={setSelectedAct}
            progress={profile.tacticianProgress}
            spoilerMode={spoilerMode}
            onToggleStep={props.onToggleStep}
            onSetSteps={props.onSetSteps}
            onResetProgress={props.onResetProgress}
            onJumpToEntry={props.onJumpToEntry}
            getEntryTitle={props.getEntryTitle}
          />
        ) : (
          <BuildsView
            builds={TACTICIAN_BUILDS}
            comps={PARTY_COMPOSITIONS}
            loneWolf={profile.loneWolf}
            onJumpToEntry={props.onJumpToEntry}
            getEntryTitle={props.getEntryTitle}
            spoilerMode={spoilerMode}
          />
        )}
      </div>
    </section>
  );
}

export default TacticianView;
