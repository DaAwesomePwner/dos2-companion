import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Compass, Lock, RotateCcw } from 'lucide-react';
import type { ActId, EntryCategory, GrimoireEntry, SaveProfile, SpoilerLevel } from './types/grimoire';
import {
  ACT1_CUTOFFS,
  ACT_METADATA,
  ALL_ENTRIES,
  ENTRIES_BY_ID,
  MULTI_ACT_SETS,
} from './data';
import { useGrimoireStore } from './state/profileStore';
import {
  computeProgressStats,
  DEFAULT_FILTERS,
  filterEntries,
  getEntryStatus,
  groupEntriesByCutoff,
  groupEntriesByMultiActSet,
  isEntryAchievableWithParty,
  matchesSpoilerSafeSearch,
  type EntryFilterState,
} from './state/selectors';
import { HeaderBar } from './components/HeaderBar';
import { ActRibbon } from './components/ActRibbon';
import { ProgressDashboard, type GrimoireViewTab } from './components/ProgressDashboard';
import { FilterBar } from './components/FilterBar';
import { EntryCard } from './components/EntryCard';
import { PonrView } from './components/PonrView';
import { RelicsView } from './components/RelicsView';
import { ProfileModal } from './components/ProfileModal';

function clearConflictingFilters(
  filters: EntryFilterState,
  target: GrimoireEntry,
  profile: SaveProfile,
  globalSpoilerMode: SpoilerLevel,
): EntryFilterState {
  const next = { ...filters };
  if (next.category !== 'all' && next.category !== target.category) {
    next.category = 'all';
  }
  if (next.region !== 'all' && next.region !== target.region) {
    next.region = 'all';
  }
  if (next.status !== 'all') {
    const status = getEntryStatus(profile, target.id);
    const matches =
      next.status === 'remaining' ? status === 'todo' : status === next.status;
    if (!matches) next.status = 'all';
  }
  if (next.requirement !== 'all' && !target.requirements.includes(next.requirement)) {
    next.requirement = 'all';
  }
  if (next.missableOnly && !target.missable) {
    next.missableOnly = false;
  }
  if (next.achievableOnly && !isEntryAchievableWithParty(target, profile)) {
    next.achievableOnly = false;
  }
  if (next.search && !matchesSpoilerSafeSearch(target, next.search, globalSpoilerMode)) {
    next.search = '';
  }
  return next;
}

export default function App() {
  const store = useGrimoireStore(ALL_ENTRIES);
  const { state, activeProfile } = store;

  const [selectedAct, setSelectedAct] = useState<ActId>('act1');
  const [activeTab, setActiveTab] = useState<GrimoireViewTab>('quest-book');
  const [filters, setFilters] = useState<EntryFilterState>(DEFAULT_FILTERS);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [highlightedEntryId, setHighlightedEntryId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const act1Entries = useMemo(
    () => ALL_ENTRIES.filter((entry) => entry.act === 'act1'),
    [],
  );

  const stats = useMemo(
    () => computeProgressStats(act1Entries, activeProfile, state.accountAchievements),
    [act1Entries, activeProfile, state.accountAchievements],
  );

  const filteredEntries = useMemo(
    () => filterEntries(act1Entries, activeProfile, filters, state.globalSpoilerMode),
    [act1Entries, activeProfile, filters, state.globalSpoilerMode],
  );

  const cutoffGroups = useMemo(
    () => groupEntriesByCutoff(act1Entries, ACT1_CUTOFFS, activeProfile),
    [act1Entries, activeProfile],
  );

  const ponrRemainingCount = useMemo(
    () => cutoffGroups.reduce((sum, group) => sum + group.remaining, 0),
    [cutoffGroups],
  );

  const setGroups = useMemo(
    () => groupEntriesByMultiActSet(act1Entries, MULTI_ACT_SETS, activeProfile),
    [act1Entries, activeProfile],
  );

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleJumpToEntry = useCallback(
    (entryId: string) => {
      const target = ENTRIES_BY_ID.get(entryId);
      setSelectedAct('act1');
      setActiveTab('quest-book');
      if (target) {
        setFilters((prev) =>
          clearConflictingFilters(prev, target, activeProfile, state.globalSpoilerMode),
        );
      } else {
        setFilters(DEFAULT_FILTERS);
      }

      setHighlightedEntryId(entryId);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedEntryId(null);
      }, 2800);

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(`entry-${entryId}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });
    },
    [activeProfile, state.globalSpoilerMode],
  );

  const handleQuickFilterCategory = useCallback((category: EntryCategory) => {
    setSelectedAct('act1');
    setActiveTab('quest-book');
    setFilters((prev) => ({
      ...prev,
      category: prev.category === category ? 'all' : category,
    }));
  }, []);

  const handleAcknowledgeScriptExtender = useCallback(() => {
    store.updateProfile(activeProfile.id, { scriptExtenderAchievements: true });
  }, [store, activeProfile.id]);

  const selectedActMeta = ACT_METADATA.find((a) => a.id === selectedAct) ?? ACT_METADATA[0];

  return (
    <div className="grimoire-shell">
      <div className="grimoire-container">
        <HeaderBar
          activeProfile={activeProfile}
          profileCount={state.profiles.length}
          globalSpoilerMode={state.globalSpoilerMode}
          onChangeSpoilerMode={store.setGlobalSpoilerMode}
          onOpenProfileModal={() => setProfileModalOpen(true)}
          onAcknowledgeScriptExtender={handleAcknowledgeScriptExtender}
        />

        <ActRibbon
          acts={ACT_METADATA}
          selectedAct={selectedAct}
          onSelectAct={setSelectedAct}
        />

        {selectedActMeta.status === 'coming_soon' ? (
          <main className="coming-soon-panel">
            <div className="coming-soon-panel__crest" aria-hidden="true">
              <Lock size={30} />
            </div>
            <span className="badge badge--gold">{selectedActMeta.levelRange}</span>
            <h2>{selectedActMeta.title}</h2>
            <p className="coming-soon-panel__subtitle">{selectedActMeta.subtitle}</p>
            <p className="coming-soon-panel__desc">{selectedActMeta.description}</p>
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => setSelectedAct('act1')}
            >
              <Compass size={16} aria-hidden="true" />
              Return to Act I — Fort Joy &amp; Reaper’s Eye
            </button>
          </main>
        ) : (
          <main>
            <ProgressDashboard
              stats={stats}
              activeTab={activeTab}
              ponrRemainingCount={ponrRemainingCount}
              setsCount={MULTI_ACT_SETS.length}
              selectedCategory={filters.category}
              onSelectTab={setActiveTab}
              onQuickFilterCategory={handleQuickFilterCategory}
            />

            {activeTab === 'quest-book' && (
              <section aria-label="Act I Quest Book">
                <FilterBar
                  filters={filters}
                  globalSpoilerMode={state.globalSpoilerMode}
                  stats={stats}
                  visibleCount={filteredEntries.length}
                  totalCount={act1Entries.length}
                  onChangeFilters={setFilters}
                  onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                />

                {act1Entries.length === 0 ? (
                  <div className="empty-state">
                    <BookOpen size={34} className="text-gold" aria-hidden="true" />
                    <h3>Act I Pages Awaiting Inscription</h3>
                    <p>
                      The Rivellon Grimoire framework is active and ready. Once Act I quests,
                      uniques, skills, achievements, collectables, and secrets are populated in{' '}
                      <code>src/data/act1</code>, they will appear here automatically.
                    </p>
                  </div>
                ) : filteredEntries.length === 0 ? (
                  <div className="empty-state">
                    <Compass size={32} className="text-gold" aria-hidden="true" />
                    <h3>No Entries Match Your Current Filters</h3>
                    <p>
                      Try clearing your search, switching region or status, or disabling the party /
                      missable toggles.
                    </p>
                    <button
                      type="button"
                      className="btn btn--gold-outline"
                      onClick={() => setFilters(DEFAULT_FILTERS)}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <div className="entry-list">
                    {filteredEntries.map((entry) => (
                      <EntryCard
                        key={entry.id}
                        entry={entry}
                        profile={activeProfile}
                        globalSpoilerMode={state.globalSpoilerMode}
                        accountAchievementUnlocked={
                          state.accountAchievements[entry.id] === true ||
                          activeProfile.entries[entry.id] === 'done'
                        }
                        entriesById={ENTRIES_BY_ID}
                        highlighted={highlightedEntryId === entry.id}
                        onToggleDone={store.toggleEntryDone}
                        onSetStatus={store.setEntryStatus}
                        onSetRevealed={store.setEntryRevealed}
                        onSetNote={store.setEntryNote}
                        onToggleAccountAchievement={store.toggleAccountAchievement}
                        onJumpToEntry={handleJumpToEntry}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === 'ponr' && (
              <PonrView
                cutoffGroups={cutoffGroups}
                profile={activeProfile}
                globalSpoilerMode={state.globalSpoilerMode}
                accountAchievements={state.accountAchievements}
                entriesById={ENTRIES_BY_ID}
                onToggleDone={store.toggleEntryDone}
                onSetStatus={store.setEntryStatus}
                onSetRevealed={store.setEntryRevealed}
                onSetNote={store.setEntryNote}
                onToggleAccountAchievement={store.toggleAccountAchievement}
                onJumpToEntry={handleJumpToEntry}
              />
            )}

            {activeTab === 'relics' && (
              <RelicsView
                setGroups={setGroups}
                profile={activeProfile}
                onToggleDone={store.toggleEntryDone}
                onJumpToEntry={handleJumpToEntry}
              />
            )}
          </main>
        )}

        <footer className="grimoire-footer">
          <span>
            Rivellon Completionist Grimoire · Divinity: Original Sin 2 — Definitive Edition
          </span>
          <span>Saved locally in your browser · Export JSON backups anytime</span>
        </footer>
      </div>

      <ProfileModal
        isOpen={profileModalOpen}
        profiles={state.profiles}
        activeProfileId={state.activeProfileId}
        onClose={() => setProfileModalOpen(false)}
        onSelectProfile={store.setActiveProfile}
        onCreateProfile={store.createProfile}
        onUpdateProfile={store.updateProfile}
        onDuplicateProfile={store.duplicateProfile}
        onDeleteProfile={store.deleteProfile}
        onExportJson={store.exportJson}
        onImportJson={store.importJson}
      />
    </div>
  );
}
