import {
  AlertOctagon,
  Award,
  BookOpen,
  Crown,
  Gem,
  Trophy,
} from 'lucide-react';
import type { EntryCategory } from '../types/grimoire';
import { CATEGORY_LABELS } from '../data/meta';
import { CATEGORY_ORDER, type ProgressStats } from '../state/selectors';

export type GrimoireViewTab = 'quest-book' | 'ponr' | 'relics';

interface ProgressDashboardProps {
  actLabel: string;
  stats: ProgressStats;
  campaignAchievements: {
    accountDone: number;
    accountTotal: number;
  };
  activeTab: GrimoireViewTab;
  ponrRemainingCount: number;
  setsCount: number;
  selectedCategory: EntryCategory | 'all';
  onSelectTab: (tab: GrimoireViewTab) => void;
  onQuickFilterCategory: (category: EntryCategory) => void;
}

export function ProgressDashboard({
  actLabel,
  stats,
  campaignAchievements,
  activeTab,
  ponrRemainingCount,
  setsCount,
  selectedCategory,
  onSelectTab,
  onQuickFilterCategory,
}: ProgressDashboardProps) {
  return (
    <section className="dashboard" aria-label={`${actLabel} Completionist Progress`}>
      <div className="dashboard__top-grid">
        <div className="rank-card">
          <div className="rank-card__header">
            <div className="rank-card__crest">
              <Crown size={22} aria-hidden="true" />
            </div>
            <div>
              <span className="rank-card__label">Rivellon Completionist Rank</span>
              <h2 className="rank-card__title">{stats.rank.title}</h2>
            </div>
            <div className="rank-card__percent">{stats.percent}%</div>
          </div>

          <p className="rank-card__tagline">{stats.rank.tagline}</p>

          <div
            className="progress-track progress-track--lg"
            role="progressbar"
            aria-valuenow={stats.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${actLabel} overall completion`}
          >
            <div className="progress-track__fill" style={{ width: `${stats.percent}%` }} />
          </div>

          <div className="rank-card__counts">
            <span>
              <strong className="text-gold">{stats.done}</strong> / {stats.total} sealed
            </span>
            <span>
              <strong>{stats.remaining}</strong> remaining
            </span>
            {stats.missed > 0 && (
              <span className="text-crimson">
                <strong>{stats.missed}</strong> missed
              </span>
            )}
            {stats.skipped > 0 && (
              <span className="text-muted">
                <strong>{stats.skipped}</strong> skipped
              </span>
            )}
          </div>
        </div>

        <div className="achievement-card">
          <div className="achievement-card__header">
            <Trophy size={18} className="text-gold" aria-hidden="true" />
            <h3>Steam Achievements</h3>
          </div>
          <div className="achievement-card__meters">
            <div className="achievement-meter">
              <div className="achievement-meter__row">
                <span>This Save ({actLabel})</span>
                <strong>
                  {stats.achievements.saveDone} / {stats.achievements.saveTotal}
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-track__fill progress-track__fill--source"
                  style={{
                    width: `${
                      stats.achievements.saveTotal > 0
                        ? Math.round(
                            (stats.achievements.saveDone / stats.achievements.saveTotal) * 100,
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="achievement-meter">
              <div className="achievement-meter__row">
                <span>
                  <Award size={13} aria-hidden="true" /> Account-Wide (All Acts)
                </span>
                <strong className="text-gold">
                  {campaignAchievements.accountDone} / {campaignAchievements.accountTotal}
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-track__fill"
                  style={{
                    width: `${
                      campaignAchievements.accountTotal > 0
                        ? Math.round(
                            (campaignAchievements.accountDone / campaignAchievements.accountTotal) *
                              100,
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
          <p className="achievement-card__note">
            Checking an achievement in any profile auto-syncs to your Account-Wide Steam ledger.
          </p>
        </div>
      </div>

      <div className="category-strip" role="group" aria-label="Progress by category">
        {CATEGORY_ORDER.map((cat) => {
          const item = stats.byCategory[cat];
          const meta = CATEGORY_LABELS[cat];
          const isSelected = activeTab === 'quest-book' && selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              className={`category-tile category-tile--cat-${cat} ${
                isSelected ? 'category-tile--active' : ''
              }`}
              aria-pressed={isSelected}
              onClick={() => onQuickFilterCategory(cat)}
              title={`Filter Quest Book to ${meta.label}`}
            >
              <div className="category-tile__top">
                <span className="category-tile__name">{meta.shortLabel}</span>
                <span className="category-tile__count">
                  {item.done}/{item.total}
                </span>
              </div>
              <div className="progress-track progress-track--sm">
                <div className="progress-track__fill" style={{ width: `${item.percent}%` }} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="view-tabs" role="tablist" aria-label="Grimoire Views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'quest-book'}
          className={`view-tab view-tab--quest-book ${
            activeTab === 'quest-book' ? 'view-tab--active' : ''
          }`}
          onClick={() => onSelectTab('quest-book')}
        >
          <BookOpen size={16} aria-hidden="true" />
          <span>Quest Book</span>
          <span className="view-tab__badge">{stats.total}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ponr'}
          className={`view-tab view-tab--ponr ${activeTab === 'ponr' ? 'view-tab--active' : ''}`}
          onClick={() => onSelectTab('ponr')}
        >
          <AlertOctagon size={16} aria-hidden="true" />
          <span>Before You Leave</span>
          <span
            className={`view-tab__badge ${
              ponrRemainingCount > 0 ? 'view-tab__badge--crimson' : 'view-tab__badge--emerald'
            }`}
          >
            {ponrRemainingCount} left
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'relics'}
          className={`view-tab view-tab--relics ${
            activeTab === 'relics' ? 'view-tab--active' : ''
          }`}
          onClick={() => onSelectTab('relics')}
        >
          <Gem size={16} aria-hidden="true" />
          <span>Relics &amp; Sets</span>
          <span className="view-tab__badge view-tab__badge--relic">{setsCount}</span>
        </button>
      </div>
    </section>
  );
}
