import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { GrimoireEntry, SaveProfile, SpoilerLevel } from '../../types/grimoire';
import { ALL_ENTRIES, ENTRIES_BY_ID } from '../../data';
import { EntryCard } from '../../components/EntryCard';
import { createDefaultProfile } from '../profileStore';
import { getCompletionistRank } from '../selectors';
import {
  DEFAULT_LAYOUT_DENSITY,
  loadLayoutDensity,
  saveLayoutDensity,
  UI_PREFS_STORAGE_KEY,
} from '../uiPrefs';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

describe('layout density prefs', () => {
  it('defaults to comfortable when unset', () => {
    expect(DEFAULT_LAYOUT_DENSITY).toBe('comfortable');
    expect(loadLayoutDensity(memoryStorage())).toBe('comfortable');
  });

  it('persists and reloads the density under its own key', () => {
    const storage = memoryStorage();
    expect(saveLayoutDensity('compact', storage)).toBe(true);
    expect(JSON.parse(storage.data.get(UI_PREFS_STORAGE_KEY)!)).toEqual({ density: 'compact' });
    expect(loadLayoutDensity(storage)).toBe('compact');
    saveLayoutDensity('comfortable', storage);
    expect(loadLayoutDensity(storage)).toBe('comfortable');
  });

  it('keeps other UI prefs stored in the same key', () => {
    const storage = memoryStorage({ [UI_PREFS_STORAGE_KEY]: '{"other":1,"density":"comfortable"}' });
    saveLayoutDensity('compact', storage);
    expect(JSON.parse(storage.data.get(UI_PREFS_STORAGE_KEY)!)).toEqual({ other: 1, density: 'compact' });
  });

  it.each(['not json', '"compact"', '[]', 'null', '{"density":"cozy"}', '{"density":2}'])(
    'falls back to comfortable for invalid stored value %j',
    (raw) => {
      expect(loadLayoutDensity(memoryStorage({ [UI_PREFS_STORAGE_KEY]: raw }))).toBe('comfortable');
    },
  );

  it('is safe without storage (SSR) or when storage throws', () => {
    // vitest runs in the node environment: no window, so the default storage is unavailable.
    expect(loadLayoutDensity()).toBe('comfortable');
    expect(saveLayoutDensity('compact')).toBe(false);
    const throwing = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(loadLayoutDensity(throwing)).toBe('comfortable');
    expect(saveLayoutDensity('compact', throwing)).toBe(false);
  });

  it('ignores densities outside the allowed set when saving', () => {
    const storage = memoryStorage();
    expect(saveLayoutDensity('dense' as never, storage)).toBe(false);
    expect(storage.data.size).toBe(0);
  });
});

describe('getCompletionistRank', () => {
  it('uses no Act I-only copy, so later acts never show Act I flavour text', () => {
    for (let percent = 0; percent <= 100; percent += 1) {
      const rank = getCompletionistRank(percent);
      expect(rank.tagline).not.toMatch(/Fort Joy|Merryweather|Reaper[’']s Eye|Braccus|prison island/);
      // Tier 2's title is kept for the existing profileStore test contract.
      if (rank.tier !== 2) expect(rank.title).not.toMatch(/Fort Joy|Merryweather|Reaper[’']s Eye/);
    }
  });
});

describe('EntryCard Blind-mode cross-links', () => {
  const titleOf = (id: string) => ENTRIES_BY_ID.get(id)?.title ?? id;
  const ownText = (entry: GrimoireEntry) =>
    [entry.title, entry.subtitle, entry.missableWarning ?? '', entry.subCategory].join(' ');

  // An entry with both kinds of links whose target titles never appear in its own Blind text.
  const entry = ALL_ENTRIES.find(
    (candidate) =>
      candidate.relatedIds.length > 0 &&
      (candidate.exclusiveWith?.length ?? 0) > 0 &&
      [...candidate.relatedIds, ...(candidate.exclusiveWith ?? [])].every(
        (id) => !ownText(candidate).includes(titleOf(id)),
      ),
  );

  function render(globalSpoilerMode: SpoilerLevel, revealed?: SpoilerLevel) {
    const base = createDefaultProfile();
    const profile: SaveProfile = {
      ...base,
      revealed: revealed ? { ...base.revealed, [entry!.id]: revealed } : base.revealed,
    };
    const noop = () => {};
    return renderToStaticMarkup(
      createElement(EntryCard, {
        entry: entry!,
        profile,
        globalSpoilerMode,
        accountAchievementUnlocked: false,
        entriesById: ENTRIES_BY_ID,
        onToggleDone: noop,
        onSetStatus: noop,
        onSetRevealed: noop,
        onSetNote: noop,
        onToggleAccountAchievement: noop,
        onJumpToEntry: noop,
      }),
    );
  }

  it('has a fixture entry with related and exclusive links', () => {
    expect(entry).toBeDefined();
  });

  it('hides related / exclusive entry titles in Blind behind a counted opt-in', () => {
    const html = render('blind');
    const count = entry!.relatedIds.length + (entry!.exclusiveWith?.length ?? 0);
    expect(html).toContain(`Related / exclusive entries (${count})`);
    expect(html).not.toContain('ref-chip');
    for (const id of [...entry!.relatedIds, ...(entry!.exclusiveWith ?? [])]) {
      expect(html).not.toContain(titleOf(id));
    }
  });

  it.each([
    ['global hint', 'hint', undefined],
    ['global walkthrough', 'walkthrough', undefined],
    ['per-entry hint reveal', 'blind', 'hint'],
  ] as const)('shows the linked entry titles with %s', (_label, mode, revealed) => {
    const html = render(mode, revealed);
    expect(html).not.toContain('Related / exclusive entries (');
    for (const id of [...entry!.relatedIds, ...(entry!.exclusiveWith ?? [])]) {
      expect(html).toContain(titleOf(id).replace(/&/g, '&amp;').replace(/'/g, '&#x27;'));
    }
  });

  it('places Re-hide in the panel head for both Hint and Walkthrough reveals', () => {
    for (const revealed of ['hint', 'walkthrough'] as const) {
      const html = render('blind', revealed);
      const head = [...html.matchAll(/<div class="spoiler-panel__head">([\s\S]*?)<\/div>/g)].map(
        (m) => m[1],
      );
      expect(head.some((h) => h.includes('Re-hide'))).toBe(true);
      expect(html.match(/Re-hide/g)).toHaveLength(1);
    }
  });
});
