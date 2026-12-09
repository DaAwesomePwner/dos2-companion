import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SaveProfile, SpoilerLevel } from '../../../types/grimoire';
import { ACT1_EARLY_GAME_SECTIONS, ACT1_TACTICIAN_GUIDE, TACTICIAN_ACT_GUIDES } from '../../../data/tactician';
import { TACTICIAN_BUILDS } from '../../../data/tactician/builds';
import { PARTY_COMPOSITIONS } from '../../../data/tactician/parties';
import { MAX_PARTY_LEVEL } from '../../../state/tacticianSelectors';
import { BuildsView } from '../BuildsView';
import { StepCard } from '../StepCard';
import { getLevelFilterCeiling, stepMatchesQuery, WalkthroughView } from '../WalkthroughView';
import { createInitialState, getActiveProfile } from '../../../state/profileStore';
import {
  TacticianView,
  TacticianViewBody,
  type TacticianSection,
  type TacticianViewProps,
} from '../TacticianView';

const noop = () => {};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

function makeProps(
  spoilerMode: SpoilerLevel,
  section: TacticianSection = 'walkthrough',
  overrides: Partial<SaveProfile> = {},
): TacticianViewProps {
  const profile: SaveProfile = { ...getActiveProfile(createInitialState()), currentAct: 'act1', ...overrides };
  return {
    profile,
    spoilerMode,
    section,
    onSectionChange: noop,
    onToggleStep: noop,
    onSetSteps: noop,
    onResetProgress: noop,
    onJumpToEntry: noop,
    getEntryTitle: (id) => `ENTRY-TITLE:${id}`,
  };
}

function render(spoilerMode: SpoilerLevel, section: TacticianSection = 'walkthrough', overrides: Partial<SaveProfile> = {}) {
  return renderToStaticMarkup(<TacticianView {...makeProps(spoilerMode, section, overrides)} />);
}

const stepWithEverything = ACT1_TACTICIAN_GUIDE.steps.find(
  (step) => step.hint && step.spoilerDetails?.length && step.relatedEntryIds.length,
);

describe('TacticianView spoiler gating (server-rendered markup)', () => {
  it('has an Act I step with hint, details and cross-links to test against', () => {
    expect(stepWithEverything).toBeDefined();
  });

  it('Blind never renders hints, details or cross-link titles', () => {
    const html = render('blind');
    const step = stepWithEverything!;
    expect(html).toContain(escapeHtml(step.title));
    expect(html).not.toContain(escapeHtml(step.hint!));
    for (const detail of step.spoilerDetails!) expect(html).not.toContain(escapeHtml(detail));
    expect(html).not.toContain('ENTRY-TITLE:');
    expect(html).toContain('Reveal hint');
    expect(html).toContain('Related Grimoire entries (');
  });

  it('Blind omits every hint, detail and raw cross-link id across all filled acts', () => {
    for (const guide of TACTICIAN_ACT_GUIDES.filter((g) => g.steps.length > 0)) {
      const html = render('blind', 'walkthrough', { currentAct: guide.act });
      for (const step of guide.steps) {
        expect(html).toContain(escapeHtml(step.title));
        if (step.hint) expect(html).not.toContain(escapeHtml(step.hint));
        for (const detail of step.spoilerDetails ?? []) expect(html).not.toContain(escapeHtml(detail));
        for (const entryId of step.relatedEntryIds) expect(html).not.toContain(entryId);
      }
    }
  });

  it('Hint renders hints and cross-link titles but not details', () => {
    const html = render('hint');
    const step = stepWithEverything!;
    expect(html).toContain(escapeHtml(step.hint!));
    for (const detail of step.spoilerDetails!) expect(html).not.toContain(escapeHtml(detail));
    expect(html).toContain(`ENTRY-TITLE:${step.relatedEntryIds[0]}`);
    expect(html).toContain('Reveal full details');
  });

  it('Full Walkthrough renders details', () => {
    const html = render('walkthrough');
    const step = stepWithEverything!;
    for (const detail of step.spoilerDetails!) expect(html).toContain(escapeHtml(detail));
    expect(html).not.toContain('Reveal full details');
  });

  it('renders the empty-act state for an act without steps', () => {
    const emptyGuide = TACTICIAN_ACT_GUIDES.find((guide) => guide.steps.length === 0);
    if (!emptyGuide) return; // every act filled — nothing to check
    const html = render('blind', 'walkthrough', { currentAct: emptyGuide.act });
    expect(html).toContain('Route coming soon');
    expect(html).not.toContain('Mark act complete');
  });
});

describe('TacticianView builds section', () => {
  it('renders every build and the section tablist', () => {
    const html = render('blind', 'builds');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-selected="true"');
    for (const build of TACTICIAN_BUILDS) expect(html).toContain(escapeHtml(build.name));
  });

  it('flags lone-wolf comps only for lone-wolf saves', () => {
    expect(render('blind', 'builds', { loneWolf: true })).toContain('Matches your Lone Wolf save');
    const nonLoneWolf = render('blind', 'builds', { loneWolf: false });
    expect(nonLoneWolf).not.toContain('Matches your Lone Wolf save');
    expect(nonLoneWolf).toContain('Requires the Lone Wolf talent');
  });
});

describe('TacticianView per-profile state isolation', () => {
  // No DOM renderer is installed, so assert the structure React uses to discard state:
  // all local UI state (spoiler reveals, cross-link opt-ins, act, filters) lives under a
  // body element keyed by profile id, so switching profiles remounts it from scratch.
  it('keys the stateful body by profile id', () => {
    const propsA = makeProps('blind', 'walkthrough', { id: 'profile-a' });
    const propsB = makeProps('blind', 'walkthrough', { id: 'profile-b' });
    const elementA = TacticianView(propsA);
    const elementB = TacticianView(propsB);
    expect(elementA.type).toBe(TacticianViewBody);
    expect(elementA.key).toBe('profile-a');
    expect(elementB.key).toBe('profile-b');
  });

  it('starts on the new profile’s current act', () => {
    const act2 = TACTICIAN_ACT_GUIDES.find((guide) => guide.act === 'act2')!;
    const html = render('blind', 'walkthrough', { id: 'profile-c', currentAct: 'act2' });
    expect(html).toContain(escapeHtml(act2.title));
  });
});

describe('WalkthroughView level filter banner', () => {
  it('clamps the level ceiling to the level cap', () => {
    expect(getLevelFilterCeiling(5)).toBe(6);
    expect(getLevelFilterCeiling(MAX_PARTY_LEVEL - 1)).toBe(MAX_PARTY_LEVEL);
    expect(getLevelFilterCeiling(MAX_PARTY_LEVEL)).toBe(MAX_PARTY_LEVEL);
  });

  it('never says "level 23" with the party at level 22', () => {
    const lastFilledAct = [...TACTICIAN_ACT_GUIDES].reverse().find((guide) => guide.steps.length > 0)!;
    const html = renderToStaticMarkup(
      <WalkthroughView
        guides={TACTICIAN_ACT_GUIDES}
        earlyGameSections={ACT1_EARLY_GAME_SECTIONS}
        selectedAct={lastFilledAct.act}
        onSelectAct={noop}
        progress={{}}
        spoilerMode="blind"
        onToggleStep={noop}
        onSetSteps={noop}
        onResetProgress={noop}
        onJumpToEntry={noop}
        getEntryTitle={() => undefined}
        initialPartyLevel={22}
      />,
    );
    expect(html).toContain('Showing steps recommended up to level 22');
    expect(html).not.toMatch(/level 23/i);
  });
});

describe('WalkthroughView spoiler-safe search', () => {
  it('only matches hint text once the Spoiler Shield shows hints', () => {
    const step = stepWithEverything!;
    expect(stepMatchesQuery(step, step.title, 'blind')).toBe(true);
    expect(stepMatchesQuery(step, step.hint!, 'blind')).toBe(false);
    expect(stepMatchesQuery(step, step.hint!, 'hint')).toBe(true);
    expect(stepMatchesQuery(step, step.spoilerDetails![0], 'hint')).toBe(false);
    expect(stepMatchesQuery(step, step.spoilerDetails![0], 'walkthrough')).toBe(true);
  });
});

describe('BuildsView Lone Wolf notes and BiS Grimoire links', () => {
  const sparks = TACTICIAN_BUILDS.find((build) => build.id === 'build-sparks-battlemage');

  function renderBuilds(loneWolf: boolean, withHandlers = true, spoilerMode: SpoilerLevel = 'hint') {
    return renderToStaticMarkup(
      <BuildsView
        builds={TACTICIAN_BUILDS}
        comps={PARTY_COMPOSITIONS}
        loneWolf={loneWolf}
        spoilerMode={spoilerMode}
        {...(withHandlers ? { onJumpToEntry: noop, getEntryTitle: (id: string) => `ENTRY-TITLE:${id}` } : {})}
      />,
    );
  }

  it('includes the Master of Sparks Battlemage with Lone Wolf notes and gear links', () => {
    expect(sparks).toBeDefined();
    expect(sparks!.loneWolfNotes).toBeTruthy();
    expect(sparks!.relatedEntryIds?.length).toBeGreaterThan(0);
  });

  it('renders loneWolfNotes, highlighted only for Lone Wolf saves', () => {
    const loneWolfHtml = renderBuilds(true);
    expect(loneWolfHtml).toContain(escapeHtml(sparks!.loneWolfNotes!));
    expect(loneWolfHtml).toContain('tactician-build__lone-wolf--active');
    const regularHtml = renderBuilds(false);
    expect(regularHtml).toContain(escapeHtml(sparks!.loneWolfNotes!));
    expect(regularHtml).not.toContain('tactician-build__lone-wolf--active');
  });

  it('renders each related entry as a clickable Grimoire button titled via getEntryTitle', () => {
    const html = renderBuilds(false);
    expect(html).toContain('Key Gear &amp; Items (Grimoire)');
    for (const entryId of sparks!.relatedEntryIds!) {
      expect(html).toMatch(new RegExp(`<button[^>]*>ENTRY-TITLE:${entryId}</button>`));
    }
  });

  it('renders standalone without jump handlers (plain chips, raw ids)', () => {
    const html = renderBuilds(false, false);
    const firstId = sparks!.relatedEntryIds![0];
    expect(html).toMatch(new RegExp(`<span[^>]*>${firstId}</span>`));
    expect(html).not.toMatch(new RegExp(`<button[^>]*>${firstId}</button>`));
  });

  it('TacticianView passes the Grimoire handlers through to build cards at Hint+', () => {
    for (const mode of ['hint', 'walkthrough'] as const) {
      const html = render(mode, 'builds');
      for (const build of TACTICIAN_BUILDS) {
        for (const entryId of build.relatedEntryIds ?? []) {
          expect(html).toMatch(new RegExp(`<button[^>]*>ENTRY-TITLE:${entryId}</button>`));
        }
      }
    }
  });

  it('Blind hides every BiS gear title and id behind a per-build opt-in', () => {
    const html = render('blind', 'builds');
    expect(html).not.toContain('ENTRY-TITLE:');
    expect(html).not.toContain('Key Gear &amp; Items (Grimoire)');
    for (const build of TACTICIAN_BUILDS) {
      for (const entryId of build.relatedEntryIds ?? []) expect(html).not.toContain(entryId);
      if (build.relatedEntryIds?.length) {
        expect(html).toContain(`Key gear &amp; items (${build.relatedEntryIds.length})`);
      }
    }
  });

  it('BuildsView defaults to Blind gating when no spoiler mode is passed', () => {
    const html = renderToStaticMarkup(
      <BuildsView
        builds={TACTICIAN_BUILDS}
        comps={PARTY_COMPOSITIONS}
        loneWolf={false}
        onJumpToEntry={noop}
        getEntryTitle={(id) => `ENTRY-TITLE:${id}`}
      />,
    );
    expect(html).not.toContain('ENTRY-TITLE:');
  });
});

describe('StepCard completion control', () => {
  const step = ACT1_TACTICIAN_GUIDE.steps[0];

  function renderStep(done: boolean) {
    return renderToStaticMarkup(
      <ol>
        <StepCard
          step={step}
          done={done}
          spoilerMode="blind"
          onToggleStep={noop}
          onJumpToEntry={noop}
          getEntryTitle={() => undefined}
        />
      </ol>,
    );
  }

  it('renders an accessible wax-seal toggle button instead of a native checkbox', () => {
    const html = renderStep(false);
    expect(html).not.toContain('type="checkbox"');
    expect(html).toMatch(/<button[^>]*class="wax-seal tactician-seal[^"]*"[^>]*aria-pressed="false"/);
    expect(html).toContain(`aria-label="Step ${step.order} completed: ${escapeHtml(step.title)}"`);
    expect(html).not.toContain('tactician-step--done');
  });

  it('marks completed steps with the pressed seal and the dimmed done class', () => {
    const html = renderStep(true);
    expect(html).toContain('tactician-step--done');
    expect(html).toContain('wax-seal--done');
    expect(html).toContain('aria-pressed="true"');
  });
});
