import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ActId, SaveProfile, SpoilerLevel } from '../../../types/grimoire';
import { ACT2_MAP } from '../../../data/maps';
import { TACTICIAN_STEPS_BY_ID } from '../../../data/tactician';
import { ENTRIES_BY_ID } from '../../../data';
import { createInitialState, getActiveProfile } from '../../../state/profileStore';
import { ActMapView, ActMapViewBody, type ActMapViewProps } from '../ActMapView';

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
  overrides: Partial<ActMapViewProps> = {},
  profileOverrides: Partial<SaveProfile> = {},
): ActMapViewProps {
  const profile: SaveProfile = { ...getActiveProfile(createInitialState()), ...profileOverrides };
  return {
    profile,
    spoilerMode,
    selectedAct: 'act2',
    onSelectAct: noop,
    onToggleStep: noop,
    onToggleEntryDone: noop,
    onJumpToEntry: noop,
    onJumpToTactician: noop,
    ...overrides,
  };
}

function render(spoilerMode: SpoilerLevel, overrides: Partial<ActMapViewProps> = {}, profileOverrides: Partial<SaveProfile> = {}) {
  return renderToStaticMarkup(<ActMapView {...makeProps(spoilerMode, overrides, profileOverrides)} />);
}

const SPOILER_NAMES = ['Mordus', 'Ryker', 'Alice', 'Advocate', 'Hannag'];
const HANNAG_MARKER = ACT2_MAP.markers.find((marker) => marker.id === 'mk-a2-cloisterwood-ruins-hannag')!;
const stepFor = (markerId: string) => {
  const marker = ACT2_MAP.markers.find((m) => m.id === markerId)!;
  return marker.tacticianStepId ? TACTICIAN_STEPS_BY_ID.get(marker.tacticianStepId) : undefined;
};

/** A step-backed Source Master marker with hint, spoiler details and linked entries. */
const RICH_MARKER = ACT2_MAP.markers.find((marker) => {
  const step = marker.tacticianStepId ? TACTICIAN_STEPS_BY_ID.get(marker.tacticianStepId) : undefined;
  return marker.sourceMaster && marker.hint && step?.spoilerDetails?.length && marker.entryIds.length > 0;
})!;

/** Always-visible (spoiler-safe) map text; an entry title already inside it is not a leak. */
const PUBLIC_MAP_TEXT = [
  ...ACT2_MAP.markers.flatMap((marker) => [marker.title, marker.subtitle, marker.summary]),
  ...ACT2_MAP.zones.flatMap((zone) => [zone.name, zone.summary, zone.warning ?? '']),
].join('\n');

/** Every string the Blind Spoiler Shield must keep out of the markup. */
function blindForbiddenStrings(): string[] {
  const forbidden = new Set<string>();
  for (const marker of ACT2_MAP.markers) {
    forbidden.add(marker.id);
    if (marker.tacticianStepId) forbidden.add(marker.tacticianStepId);
    if (marker.hint) forbidden.add(escapeHtml(marker.hint));
    if (marker.coordinates) forbidden.add(escapeHtml(marker.coordinates));
    const step = marker.tacticianStepId ? TACTICIAN_STEPS_BY_ID.get(marker.tacticianStepId) : undefined;
    if (step?.hint) forbidden.add(escapeHtml(step.hint));
    for (const detail of step?.spoilerDetails ?? []) forbidden.add(escapeHtml(detail));
    for (const entryId of marker.entryIds) {
      forbidden.add(entryId);
      const entry = ENTRIES_BY_ID.get(entryId);
      if (entry && !PUBLIC_MAP_TEXT.includes(entry.title)) forbidden.add(escapeHtml(entry.title));
    }
  }
  return [...forbidden];
}

function expectBlindSafe(html: string) {
  for (const name of SPOILER_NAMES) expect(html, name).not.toMatch(new RegExp(`\\b${name}\\b`));
  for (const text of blindForbiddenStrings()) expect(html, text).not.toContain(text);
  expect(html).not.toContain('mk-a2-');
  // Some step summaries mention Source Masters in general; the per-pin badge and filter label must not.
  expect(html).not.toContain('map-source-master-badge');
  expect(html).not.toContain('Relics &amp; Source Masters');
}

describe('ActMapView — Act II map', () => {
  it('renders the SVG map, every zone, waypoint and marker, the controls bar and the level checklist', () => {
    const html = render('blind');
    expect(html).toContain('viewBox="0 0 1000 700"');
    expect(html).toContain(escapeHtml(ACT2_MAP.title));
    for (const zone of ACT2_MAP.zones) {
      expect(html).toContain(escapeHtml(zone.name));
      expect(html).toContain(escapeHtml(zone.shortName));
    }
    for (const waypoint of ACT2_MAP.waypoints) expect(html).toContain(`Waypoint: ${escapeHtml(waypoint.name)}`);
    expect(html.match(/data-marker-kind="/g)?.length).toBe(ACT2_MAP.markers.length);
    for (const inset of ACT2_MAP.insets) expect(html).toContain(escapeHtml(inset.title));

    // Controls bar
    expect(html).toContain('Party Level');
    expect(html).toContain('All Levels');
    for (let level = ACT2_MAP.levelRange.min; level <= ACT2_MAP.levelRange.max; level += 1) {
      expect(html).toContain(`>Lv ${level}</button>`);
    }
    for (const label of ['Zone Levels', 'Fights &amp; Bosses', 'Quests &amp; Hubs', 'Waypoints', 'Hide Completed', 'Missables Only']) {
      expect(html).toContain(label);
    }
    expect(html).not.toContain('Reset Filters');

    // Checklist (All Levels mode) and header stats
    expect(html).toContain('Act Progression by Level');
    expect(html).toContain(`0/${ACT2_MAP.markers.length}`);
    expect(html).toContain('Bosses');
    expect(html).toContain('Fights');
  });

  it('renders act tabs with level ranges and Soon pills', () => {
    const html = render('blind');
    for (const label of ['Act I', 'Act II', 'Act III', 'Act IV']) expect(html).toContain(`>${label}</span>`);
    expect(html.match(/act-map-tab__soon/g)?.length).toBe(3);
    expect(html).toContain('aria-selected="true"');
  });
});

describe('ActMapView — coming-soon acts', () => {
  for (const act of ['act1', 'act3', 'act4'] as ActId[]) {
    it(`renders the ${act} placeholder without crashing`, () => {
      const html = render('blind', { selectedAct: act });
      expect(html).toContain('The Cartographers Are Still at Work');
      expect(html).toContain(`Open ${escapeHtml(ACT2_MAP.title)}`);
      expect(html).not.toContain('<svg class="map-canvas__svg"');
      expect(html).not.toContain('Party Level');
    });
  }
});

describe('ActMapView — Blind Spoiler Shield', () => {
  it('has a rich Source Master marker to test against', () => {
    expect(RICH_MARKER).toBeDefined();
    expect(HANNAG_MARKER).toBeDefined();
  });

  it('renders spoiler-safe titles and summaries but no hints, details, entry titles or raw ids', () => {
    const html = render('blind');
    for (const marker of ACT2_MAP.markers) expect(html).toContain(escapeHtml(marker.title));
    expectBlindSafe(html);
    expect(html).not.toContain('Source Master');
    expect(html).toContain('Relics Only');
  });

  it('keeps every marker inspector spoiler-safe in Blind, with linked entries behind an opt-in', () => {
    for (const marker of ACT2_MAP.markers) {
      const html = render('blind', { initialSelectedMarkerId: marker.id });
      expect(html).toContain(escapeHtml(marker.summary));
      const step = stepFor(marker.id);
      for (const tip of step?.combatTips ?? []) expect(html).toContain(escapeHtml(tip));
      expectBlindSafe(html);
      if (marker.entryIds.length > 0) {
        const count = marker.entryIds.length;
        expect(html).toContain(
          `Show ${count} linked Grimoire ${count === 1 ? 'entry' : 'entries'} (may contain spoilers)`,
        );
      }
    }
  });

  it('keeps the Hannag marker and zone inspectors free of its id and name', () => {
    const markerHtml = render('blind', { initialSelectedMarkerId: HANNAG_MARKER.id });
    expect(markerHtml).toContain(escapeHtml(HANNAG_MARKER.title));
    expect(markerHtml).toContain('Spoiler Shield active');
    expectBlindSafe(markerHtml);
    const zoneHtml = render('blind', { initialSelectedZoneId: HANNAG_MARKER.zoneId });
    expectBlindSafe(zoneHtml);
  });
});

describe('ActMapView — Hint and Full Walkthrough', () => {
  it('Hint reveals the hint, Source Master badge and linked Grimoire entries, but not spoiler details', () => {
    const html = render('hint', { initialSelectedMarkerId: RICH_MARKER.id });
    const step = stepFor(RICH_MARKER.id)!;
    expect(html).toContain(escapeHtml(RICH_MARKER.hint!));
    expect(html).toContain('map-source-master-badge');
    expect(html).toContain('Relics &amp; Source Masters');
    for (const entryId of RICH_MARKER.entryIds) {
      expect(html).toContain(escapeHtml(ENTRIES_BY_ID.get(entryId)!.title));
    }
    expect(html).toContain('Open in Grimoire');
    expect(html).not.toContain('(may contain spoilers)');
    for (const detail of step.spoilerDetails!) expect(html).not.toContain(escapeHtml(detail));
    expect(html).toContain('Full walkthrough details are hidden at Hint level.');
  });

  it('Full Walkthrough reveals spoiler details', () => {
    const html = render('walkthrough', { initialSelectedMarkerId: RICH_MARKER.id });
    const step = stepFor(RICH_MARKER.id)!;
    expect(html).toContain(escapeHtml(RICH_MARKER.hint!));
    for (const detail of step.spoilerDetails!) expect(html).toContain(escapeHtml(detail));
    expect(html).toContain('Full Walkthrough');
  });

  it('still never exposes raw marker ids in DOM attributes', () => {
    for (const mode of ['hint', 'walkthrough'] as const) {
      const html = render(mode, { initialSelectedMarkerId: HANNAG_MARKER.id });
      expect(html).not.toContain('mk-a2-');
    }
  });
});

describe('ActMapView — party level readiness', () => {
  it('renders the Level 11 checklist sections and readiness attributes', () => {
    const html = render('blind', { initialPartyLevel: 11 });
    expect(html).toContain('What to Do at Level 11');
    expect(html).toContain('Ready Now');
    expect(html).toContain('Next Up');
    expect(html).toContain('Opens up at Level 12.');
    expect(html).toContain('Remaining Cleanup');
    expect(html).toContain('aria-pressed="true" aria-label="Party level 11"');
    for (const readiness of ['ready', 'below', 'above']) {
      expect(html).toContain(`data-readiness="${readiness}"`);
    }
    expect(html).not.toContain('data-readiness="all"');
    expect(html).toContain('map-zone__danger');
    expect(html).toContain('At Lv 11');
    expectBlindSafe(html);
  });

  it('shows completed pins with the cleared state', () => {
    const marker = ACT2_MAP.markers.find((m) => m.tacticianStepId)!;
    const html = render(
      'blind',
      { initialSelectedMarkerId: marker.id },
      { tacticianProgress: { [marker.tacticianStepId!]: true } },
    );
    expect(html).toContain('data-done="true"');
    expect(html).toContain('map-complete--done');
    expect(html).toContain(`1/${ACT2_MAP.markers.length}`);
  });
});

describe('ActMapView — inspectors', () => {
  const zone = ACT2_MAP.zones.find((z) => z.warning)!;

  for (const mode of ['blind', 'walkthrough'] as const) {
    it(`renders the marker inspector in ${mode}`, () => {
      const html = render(mode, { initialSelectedMarkerId: RICH_MARKER.id });
      expect(html).toContain('Back to level checklist');
      expect(html).toContain(escapeHtml(RICH_MARKER.title));
      expect(html).toContain(escapeHtml(RICH_MARKER.summary));
      expect(html).toContain('Mark as cleared');
      expect(html).toContain('Open in Tactician Guide');
      expect(html).toContain('map-marker--selected');
      expect(html).not.toContain('Act Progression by Level');
    });

    it(`renders the zone inspector in ${mode}`, () => {
      const html = render(mode, { initialSelectedZoneId: zone.id });
      expect(html).toContain(escapeHtml(zone.summary));
      expect(html).toContain(escapeHtml(zone.warning!));
      expect(html).toContain('Filter map to this zone');
      expect(html).toContain('Pins in this zone');
      expect(html).toContain('map-zone--selected');
      for (const marker of ACT2_MAP.markers.filter((m) => m.zoneId === zone.id)) {
        expect(html).toContain(escapeHtml(marker.title));
      }
      if (mode === 'blind') expectBlindSafe(html);
    });
  }

  it('ignores unknown initial selections', () => {
    const html = render('blind', { initialSelectedMarkerId: 'mk-a2-nope', initialSelectedZoneId: 'z-a2-nope' });
    expect(html).toContain('Act Progression by Level');
  });
});

describe('ActMapView per-profile state isolation', () => {
  it('keys the stateful body by profile id', () => {
    const elementA = ActMapView(makeProps('blind', {}, { id: 'profile-a' }));
    const elementB = ActMapView(makeProps('blind', {}, { id: 'profile-b' }));
    expect(elementA.type).toBe(ActMapViewBody);
    expect(elementA.key).toBe('profile-a');
    expect(elementB.key).toBe('profile-b');
  });
});
