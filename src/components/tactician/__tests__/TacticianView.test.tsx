import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SaveProfile, SpoilerLevel } from '../../../types/grimoire';
import { ACT1_TACTICIAN_GUIDE, TACTICIAN_ACT_GUIDES } from '../../../data/tactician';
import { TACTICIAN_BUILDS } from '../../../data/tactician/builds';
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
