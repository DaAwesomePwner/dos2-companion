import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { GrimoireEntry, RegionId } from '../../types/grimoire';
import { getRegionName } from '../../state/selectors';
import type { EntryCardProps } from '../EntryCard';
import { EntryRow } from './EntryRow';

export interface EntryControls extends Omit<EntryCardProps, 'entry' | 'accountAchievementUnlocked' | 'domIdPrefix'> {
  accountAchievements: Record<string, boolean>;
}

interface EntryListProps extends EntryControls {
  entries: GrimoireEntry[];
  domIdPrefix?: string;
  jumpTarget?: GrimoireEntry | null;
  highlightedEntryId?: string | null;
  children?: ReactNode;
}

function groupByArea(entries: GrimoireEntry[]) {
  const groups = new Map<RegionId, GrimoireEntry[]>();
  for (const entry of entries) {
    const group = groups.get(entry.region);
    if (group) group.push(entry);
    else groups.set(entry.region, [entry]);
  }
  return groups;
}

type Toggles = Record<string, boolean>;

export function EntryList({
  entries, accountAchievements, domIdPrefix = 'entry', jumpTarget, highlightedEntryId, children, ...controls
}: EntryListProps) {
  const [collapsed, setCollapsed] = useState<Toggles>({});
  const [expanded, setExpanded] = useState<Toggles>({});
  // Make both disclosures part of the jump commit, before App measures the row.
  // Retain them after the scroll request is consumed, independently of the highlight.
  if (jumpTarget && collapsed[jumpTarget.region]) {
    setCollapsed({ ...collapsed, [jumpTarget.region]: false });
  }
  if (jumpTarget && !expanded[jumpTarget.id]) {
    setExpanded({ ...expanded, [jumpTarget.id]: true });
  }

  const list = useRef<HTMLDivElement>(null);
  const edited = useRef<{ row: HTMLElement; index: number } | null>(null);
  useLayoutEffect(() => {
    const previous = edited.current;
    edited.current = null;
    if (!previous || previous.row.isConnected || !list.current) return;
    // Remaining (or another status filter) removed the focused row. Keep Space
    // working down the visible checklist, even across a region boundary.
    const boxes = list.current.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    const next = boxes[previous.index] ?? boxes[boxes.length - 1] ?? list.current.querySelector('button');
    (next ?? list.current).focus();
  });

  return (
    <div className="entry-list" ref={list} tabIndex={-1} onChangeCapture={event => {
      const control = event.target;
      if (!(control instanceof HTMLInputElement || control instanceof HTMLSelectElement)) return;
      const row = control.closest('article');
      if (row) edited.current = { row, index: Array.from(event.currentTarget.querySelectorAll('article')).indexOf(row) };
    }}>
      {!entries.length && children}
      {Array.from(groupByArea(entries), ([region, group]) => (
        <section key={region} className="entry-area">
          <h3>
            <button type="button" aria-expanded={!collapsed[region]}
              onClick={() => setCollapsed({ ...collapsed, [region]: !collapsed[region] })}>
              {collapsed[region] ? <ChevronRight size={16} aria-hidden /> : <ChevronDown size={16} aria-hidden />}
              {getRegionName(region)}
              <small>{group.length}<span className="sr-only">{group.length === 1 ? ' entry' : ' entries'}</span></small>
            </button>
          </h3>
          {!collapsed[region] && group.map(entry => (
            <EntryRow
              key={entry.id}
              {...controls}
              entry={entry}
              domIdPrefix={domIdPrefix}
              accountAchievementUnlocked={accountAchievements[entry.id] === true}
              highlighted={highlightedEntryId === entry.id}
              expanded={!!expanded[entry.id]}
              onExpand={() => setExpanded({ ...expanded, [entry.id]: !expanded[entry.id] })}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
