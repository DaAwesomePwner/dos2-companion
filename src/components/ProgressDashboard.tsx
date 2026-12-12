import {
  BookOpen, Compass, Footprints, Gem, Hourglass, Layers, Package,
  ScrollText, Sparkles, Trophy,
} from 'lucide-react';
import { CATEGORY_LABELS, REQUIREMENT_LABELS } from '../data/meta';
import type { RegionMetadata } from '../types/grimoire';
import { REMAINING_FILTERS, type ReferenceResults, type ReferenceView } from '../state/reference';
import { CATEGORY_ORDER, type EntryFilterState, type ProgressStats } from '../state/selectors';

type GrimoireViewTab = ReferenceView['activeTab'];

interface ProgressDashboardProps {
  indexOpen: boolean;
  actLabel: string;
  stats: ProgressStats;
  campaignAchievements: { accountDone: number; accountTotal: number };
  activeTab: GrimoireViewTab;
  ponrRemainingCount: number;
  setsCount: number;
  regions: RegionMetadata[];
  filters: EntryFilterState;
  categories: ReferenceResults['categories'];
  onSelectTab: (tab: GrimoireViewTab) => void;
  onChangeFilters: (filters: EntryFilterState) => void;
}

const CATEGORY_ICONS = {
  all: Layers, quest: ScrollText, 'unique-item': Gem, achievement: Trophy,
  skill: Sparkles, collectable: Package, secret: Footprints,
};
const REQUIREMENTS = Object.entries(REQUIREMENT_LABELS).sort((a, b) => a[1].localeCompare(b[1]));

export function ProgressDashboard({
  indexOpen, actLabel, stats, campaignAchievements, activeTab, ponrRemainingCount, setsCount,
  filters, regions, categories, onSelectTab, onChangeFilters,
}: ProgressDashboardProps) {
  const inBook = activeTab === 'quest-book';
  const patch = (next: Partial<EntryFilterState>) => onChangeFilters({ ...filters, ...next });

  return (
    <aside className="reference-index" aria-label="Grimoire index" data-open={indexOpen} id="reference-index">
      <div className="index-body">
        <section aria-label="Categories">
          <h2>{inBook ? 'Categories' : 'Remaining by category'}</h2>
          {(['all', ...CATEGORY_ORDER] as const).map(category => {
            const Icon = CATEGORY_ICONS[category];
            const remaining = category === 'all' ? stats.remaining : stats.byCategory[category].remaining;
            return (
              <button type="button" key={category} aria-pressed={inBook && filters.category === category}
                onClick={() => {
                  onChangeFilters(inBook
                    ? { ...filters, category: filters.category === category ? 'all' : category }
                    : { ...REMAINING_FILTERS, category });
                  onSelectTab('quest-book');
                }}>
                <Icon size={16} aria-hidden="true" />
                {category === 'all' ? 'All categories' : CATEGORY_LABELS[category].shortLabel}
                <small>{inBook ? categories[category] : remaining}</small>
              </button>
            );
          })}
        </section>

        {inBook && (
          <section className="index-filters" aria-label="Filter Grimoire entries">
            <h2>Filters</h2>
            <select aria-label="Region" value={filters.region}
              onChange={event => patch({ region: event.target.value as EntryFilterState['region'] })}>
              <option value="all">All regions</option>
              {regions.map(region => <option key={region.id} value={region.id}>{region.name}</option>)}
            </select>
            <select aria-label="Requirement" value={filters.requirement}
              onChange={event => patch({ requirement: event.target.value as EntryFilterState['requirement'] })}>
              <option value="all">Any requirement</option>
              {REQUIREMENTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
            <label>
              <input type="checkbox" checked={filters.achievableOnly}
                onChange={event => patch({ achievableOnly: event.target.checked })} />
              Achievable with my party
            </label>
            <label>
              <input type="checkbox" checked={filters.missableOnly}
                onChange={event => patch({ missableOnly: event.target.checked })} />
              Missable only
            </label>
          </section>
        )}

        <section aria-label="Grimoire views">
          <h2>Reference</h2>
          <button type="button" aria-pressed={activeTab === 'advisor'} onClick={() => onSelectTab('advisor')}>
            <Compass size={16} aria-hidden="true" /> Try This Next
          </button>
          <button type="button" aria-pressed={activeTab === 'ponr'} onClick={() => onSelectTab('ponr')}>
            <Hourglass size={16} aria-hidden="true" /> Points of no return
            <small>{ponrRemainingCount}<span className="sr-only"> remaining</span></small>
          </button>
          <button type="button" aria-pressed={activeTab === 'relics'} onClick={() => onSelectTab('relics')}>
            <BookOpen size={16} aria-hidden="true" /> Relic sets <small>{setsCount}</small>
          </button>
        </section>

        <section className="index-ledger" aria-label="Steam achievements">
          <h2>Steam achievements</h2>
          <div>This save · {actLabel}
            <span>{stats.achievements.saveDone} / {stats.achievements.saveTotal}</span>
          </div>
          <div>Account · All acts
            <span>{campaignAchievements.accountDone} / {campaignAchievements.accountTotal}</span>
          </div>
        </section>
        <button type="button" className="index-toggle" onClick={() => onSelectTab(activeTab)}>
          {inBook ? `Show ${categories[filters.category]} entries` : 'Close index'}
        </button>
      </div>
    </aside>
  );
}
