import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import type { ActId, SaveProfile, SpoilerLevel } from '../../types/grimoire';
import { CUTOFFS_BY_ACT, ENTRIES_BY_ID, getEntriesByAct } from '../../data';
import { TACTICIAN_ACT_GUIDES } from '../../data/tactician';
import { computeMissablesRadar } from '../../state/advisorSelectors';
import { createDefaultProfile } from '../../state/profileStore';
import { NextUpAdvisor } from '../NextUpAdvisor';
import { RecommendationCard } from '../advisor/Recommendations';

function props(act: ActId = 'act1', spoilerMode: SpoilerLevel = 'blind') {
  const profile = createDefaultProfile({ currentAct: act });
  profile.saveSync = {
    importedAct: 'act1', fileName: 'SECRET_SAVE.lsv', syncedAt: '2026-12-11T17:40:00Z',
    partyLevel: 2, partyXpPercent: 20, partyRequirements: [],
    activeEntryIds: ['q-a1-death-belowdecks'],
  };
  return {
    act, actLabel: act, profile, spoilerMode, actEntries: getEntriesByAct(act),
    actCutoffs: CUTOFFS_BY_ACT[act], entriesById: ENTRIES_BY_ID,
    onJumpToEntry: vi.fn(), onOpenPonrTab: vi.fn(), onOpenSaveSync: vi.fn(), onOpenGuide: vi.fn(),
  };
}

const steps = (act: ActId) => TACTICIAN_ACT_GUIDES.find((item) => item.act === act)!.steps;

function card(input: ReturnType<typeof props>, guide: ReturnType<typeof steps> | 'failed' = steps(input.act)) {
  const { act, profile, actEntries, actCutoffs } = input;
  const radar = computeMissablesRadar(act, profile, actEntries, actCutoffs);
  return renderToStaticMarkup(
    <RecommendationCard {...input} guide={guide} radar={radar} retry={vi.fn()} />,
  );
}

function checkAllSteps(profile: SaveProfile, act: ActId) {
  for (const step of steps(act)) profile.tacticianProgress[step.id] = true;
}

it('keeps the real Act I missables visible when the entire walkthrough is checked off', () => {
  const input = props();
  checkAllSteps(input.profile, 'act1');
  const panel = renderToStaticMarkup(<NextUpAdvisor {...input} />);
  expect(panel).toContain('123 missables left');
  const html = card(input);
  expect(html).toContain('Review 123 remaining missables');
  expect(html).toContain('Review main quests');
  expect(html).not.toMatch(/ready|sealed|next act/i);
});

it('preserves essential steps with resolved links and uses final-act copy after checklist review', () => {
  const input = props('act4', 'hint');
  checkAllSteps(input.profile, 'act4');
  for (const entry of input.actEntries) input.profile.entries[entry.id] = 'done';
  expect(card(input)).toContain('final act');
  expect(card(input)).not.toMatch(/next act|ready/i);
  const step = steps('act4').find((item) => item.priority === 'essential' && item.relatedEntryIds.length)!;
  delete input.profile.tacticianProgress[step.id];
  expect(card(input)).toContain('1 essential step left');
  expect(card(input)).toContain('advisor-item__title');
});

it('protects titles, locations, triggers and the save name even with local reveals', () => {
  const input = props();
  input.profile.revealed['q-a1-death-belowdecks'] = 'walkthrough';
  const html = renderToStaticMarkup(<NextUpAdvisor {...input} />) + card(input);
  expect(html).toContain('Before cutoff #1');
  expect(html).toContain('Active in imported journal');
  expect(html).toContain('Full PONR List');
  expect(html).toContain('View Entry');
  expect(html).toContain('Re-Sync .lsv');
  expect(html).not.toMatch(/SECRET_SAVE|Merryweather|Kraken|Death Belowdecks|Prison Ship|lifeboat|unstarted/i);
  const hint = renderToStaticMarkup(<NextUpAdvisor {...input} spoilerMode="hint" />);
  expect(hint).toContain('Merryweather');
  expect(hint).not.toContain('Kraken');
  expect(renderToStaticMarkup(<NextUpAdvisor {...input} spoilerMode="walkthrough" />))
    .toContain('Kraken');
});

it('offers manual level order without claiming that an unobserved ability is missing', () => {
  const input = props('act1', 'hint');
  const entry = { ...input.actEntries[0], requirements: ['pet-pal' as const] };
  input.entriesById = new Map([[entry.id, entry]]);
  const first = [steps('act1')[0]];
  expect(card(input, first)).toContain('Check Pet Pal');
  expect(card(input, first)).not.toMatch(/Needs|missing|unstarted/i);
  delete input.profile.saveSync;
  const html = card(input, first);
  expect(html).toContain('Guide order');
  expect(html).toContain('advisor-fit--uncalibrated');
  expect(html).not.toMatch(/Party level 1|Check Pet Pal|detected|In journal/i);
  expect(renderToStaticMarkup(<NextUpAdvisor {...input} />)).toContain('aria-expanded="false"');
});

it('keeps no-cutoff missables actionable and treats legacy act evidence as unknown', () => {
  const input = props('act1', 'hint');
  delete input.profile.saveSync!.importedAct;
  input.actCutoffs = [];
  const html = renderToStaticMarkup(<NextUpAdvisor {...input} />);
  expect(html).toContain('no listed cutoff');
  expect(html).toContain('Save act unknown');
  expect(html).toContain('advisor-entry-pill');
  expect(html).not.toMatch(/cleared|active in imported journal|Synced · Lvl/i);
});

it('resets on profile and sync changes and never interprets a stale act or failure as completion', () => {
  const input = props('act2', 'hint');
  const key = NextUpAdvisor(input).key;
  expect(NextUpAdvisor(props('act2')).key).not.toBe(key);
  input.profile.saveSync!.syncedAt = '2026-12-11T18:00:00Z';
  expect(NextUpAdvisor(input).key).not.toBe(key);
  const panel = renderToStaticMarkup(<NextUpAdvisor {...input} />);
  expect(panel).toContain('another act');
  expect(panel).not.toContain('Synced · Lvl');
  const stale = card(input, steps('act1'));
  expect(stale).toContain('Loading recommendations');
  expect(stale).not.toMatch(/Prison Ship|No more|ready|essential step/i);
  const failed = card(input, 'failed');
  expect(failed).toContain('role="alert"');
  expect(failed).toContain('Retry');
  expect(failed).not.toMatch(/No more|ready/i);
});

it('does not treat pending or previous-act entries as a cleared checklist', () => {
  const input = props('act2');
  for (const entries of [[], getEntriesByAct('act1')]) {
    const html = renderToStaticMarkup(<NextUpAdvisor {...input} actEntries={entries} />);
    expect(html).toContain('Loading act2 checklist');
    expect(html).not.toMatch(/No achievable|missables left|ready|cleared/i);
  }
});
