import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertTriangle, BookOpen, BookOpenCheck, Compass, Lock, Map as MapIcon, RotateCcw } from 'lucide-react';
import type { ActId, EntryCategory, GrimoireEntry } from './types/grimoire';
import {
  ACT_METADATA,
  CUTOFFS_BY_ACT,
  MULTI_ACT_SETS,
  REGIONS_BY_ACT,
} from './data/meta';
import { CATALOG, CATALOG_BY_ID, ACHIEVEMENT_IDS } from './data/catalog';
import { useActContent } from './state/useActContent';
import { clearConflictingFilters } from './state/actContentJump';
import { ActContentStatus } from './components/ActContentStatus';
import { useGrimoireStore } from './state/profileStore';
import { useLayoutDensity } from './state/uiPrefs';
import {
  getPageScrollAction,
  getRouteDocumentTitle,
  GRIMOIRE_ROUTE,
  useHashRoute,
} from './state/hashRoute';
import {
  computeProgressStats,
  DEFAULT_FILTERS,
  filterEntries,
  getEntryStatus,
  groupEntriesByCutoff,
  groupEntriesByMultiActSet,
  type EntryFilterState,
} from './state/selectors';
import { HeaderBar } from './components/HeaderBar';
import { ActRibbon } from './components/ActRibbon';
import { ProgressDashboard, type GrimoireViewTab } from './components/ProgressDashboard';
import { FilterBar } from './components/FilterBar';
import { NextUpAdvisor } from './components/NextUpAdvisor';
import { EntryCard } from './components/EntryCard';
import { PonrView } from './components/PonrView';
import { RelicsView } from './components/RelicsView';
import { StorageNotice } from './components/StorageNotice';
import { SyncDialog } from './components/saveSync/SyncDialog';
import { ProfileModal } from './components/ProfileModal';
// Type-only: erased at build time, so the guide's code and data stay out of the main chunk.
import type { TacticianSection } from './components/tactician/TacticianView';

const SaveSyncModal = lazy(() => import('./components/SaveSyncModal'));
const TacticianView = lazy(() => import('./components/tactician/TacticianView'));
const ActMapView = lazy(() => import('./components/map/ActMapView'));

const ACT_ROMAN_LABEL: Record<ActId, string> = {
  act1: 'Act I',
  act2: 'Act II',
  act3: 'Act III',
  act4: 'Act IV',
};

const EMPTY_ENTRIES: GrimoireEntry[] = [];
const getEntryTitle = (entryId: string) => CATALOG_BY_ID.get(entryId)?.title;

interface LazyPageCopy {
  icon: typeof BookOpenCheck;
  loadingTitle: string;
  loadingText: string;
  failedTitle: string;
  failedText: string;
}

const SYNC_COPY: LazyPageCopy = {
  icon: RotateCcw,
  loadingTitle: 'Opening save sync…',
  loadingText: 'Loading the local save reader.',
  failedTitle: 'Could not open save sync',
  failedText: 'Close this dialog to keep using the Grimoire, or reload to try again.',
};

const GUIDE_PAGE_COPY: LazyPageCopy = {
  icon: BookOpenCheck,
  loadingTitle: 'Unrolling the Tactician Guide…',
  loadingText: 'Fetching walkthrough pages, builds, and party compositions.',
  failedTitle: 'The Tactician Guide Failed to Load',
  failedText:
    'Something went wrong loading or displaying the guide. Reload to try again — your saved progress is safe in this browser.',
};

const MAP_PAGE_COPY: LazyPageCopy = {
  icon: MapIcon,
  loadingTitle: 'Unfurling the Act Maps…',
  loadingText: 'Fetching coastlines, level zones, waypoints, and pins.',
  failedTitle: 'The Act Maps Failed to Load',
  failedText:
    'Something went wrong loading or displaying the maps. Reload to try again — your saved progress is safe in this browser.',
};

function LazyPageLoading({ copy }: { copy: LazyPageCopy }) {
  const Icon = copy.icon;
  return (
    <div className="empty-state" role="status" aria-live="polite">
      <Icon size={32} className="text-gold" aria-hidden="true" />
      <h3>{copy.loadingTitle}</h3>
      <p>{copy.loadingText}</p>
    </div>
  );
}

/** Catches a failed lazy page chunk load (offline, or a stale tab after a redeploy). */
class LazyPageBoundary extends Component<{ copy: LazyPageCopy; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const { copy } = this.props;
    return (
      <div className="empty-state" role="alert">
        <AlertTriangle size={32} className="text-crimson" aria-hidden="true" />
        <h3>{copy.failedTitle}</h3>
        <p>{copy.failedText}</p>
        <button
          type="button"
          className="btn btn--gold-outline"
          onClick={() => window.location.reload()}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Reload Page
        </button>
      </div>
    );
  }
}

/** Lazy page wrapper: error boundary + loading state (key per page so a failure stays on that page). */
function LazyPage({ copy, children }: { copy: LazyPageCopy; children: ReactNode }) {
  return (
    <LazyPageBoundary copy={copy}>
      <Suspense fallback={<LazyPageLoading copy={copy} />}>{children}</Suspense>
    </LazyPageBoundary>
  );
}

export default function App() {
  const store = useGrimoireStore(ACHIEVEMENT_IDS);
  const { state, activeProfile } = store;
  const [route, navigate] = useHashRoute();
  const [density, setDensity] = useLayoutDensity();
  const onGrimoire = route.page === 'grimoire';

  const [selectedAct, setSelectedAct] = useState<ActId>(activeProfile.currentAct);
  const [activeTab, setActiveTab] = useState<GrimoireViewTab>('quest-book');
  const [savedFilters, setFilters] = useState<EntryFilterState>(DEFAULT_FILTERS);
  const [saveSyncModalOpen, setSaveSyncModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [highlightedEntryId, setHighlightedEntryId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  // Pending scroll-into-view for a jumped-to entry; consumed once the Grimoire has rendered it.
  const [scrollRequest, setScrollRequest] = useState<{ entryId: string } | null>(null);
  const lastPageRef = useRef(route.page);

  // Follow the save's act when the profile is switched or its act is edited elsewhere
  // (Profiles modal, Tactician). Cross-act jumps change only the view, not the save, so a
  // jump to another act's entry is never overridden here.
  const profileActKey = `${activeProfile.id}:${activeProfile.currentAct}`;
  const [syncedProfileActKey, setSyncedProfileActKey] = useState(profileActKey);
  if (syncedProfileActKey !== profileActKey) {
    setSyncedProfileActKey(profileActKey);
    setScrollRequest(null);
    if (selectedAct !== activeProfile.currentAct) {
      setSelectedAct(activeProfile.currentAct);
      setFilters((prev) => ({ ...prev, region: 'all' }));
    }
  }

  const content = useActContent(onGrimoire ? selectedAct : null);
  const act = typeof content === 'string' ? null : content;
  const actEntries = act?.entries ?? EMPTY_ENTRIES;
  // A search may match a hint or walkthrough. Resolve it against the actual
  // destination before rendering the jump, even after a slow cross-act load.
  const target = scrollRequest && act?.byId.get(scrollRequest.entryId);
  const filters = useMemo(
    () => target
      ? clearConflictingFilters(savedFilters, target, activeProfile, state.globalSpoilerMode)
      : savedFilters,
    [savedFilters, target, activeProfile, state.globalSpoilerMode],
  );

  const actRegions = REGIONS_BY_ACT[selectedAct];
  const actCutoffs = CUTOFFS_BY_ACT[selectedAct];
  const actLabel = ACT_ROMAN_LABEL[selectedAct];

  // Grimoire-only derived data is skipped while the Tactician Guide is open.
  const actProgressById = useMemo(() => {
    const map: Partial<Record<ActId, { done: number; total: number; percent: number }>> = {};
    if (!onGrimoire) return map;
    for (const actMeta of ACT_METADATA) {
      const items = CATALOG.filter((e) => e.act === actMeta.id);
      const done = items.filter((e) => getEntryStatus(activeProfile, e.id) === 'done').length;
      const total = items.length;
      map[actMeta.id] = {
        done,
        total,
        percent: total > 0 ? Math.round((done / total) * 100) : 0,
      };
    }
    return map;
  }, [activeProfile, onGrimoire]);

  const campaignAchievements = useMemo(() => {
    const accountDone = [...ACHIEVEMENT_IDS].filter((id) => state.accountAchievements[id] === true).length;
    return {
      accountDone,
      accountTotal: ACHIEVEMENT_IDS.size,
    };
  }, [state.accountAchievements]);

  const stats = useMemo(
    () => computeProgressStats(actEntries, activeProfile, state.accountAchievements),
    [actEntries, activeProfile, state.accountAchievements],
  );

  const filteredEntries = useMemo(
    () =>
      onGrimoire ? filterEntries(actEntries, activeProfile, filters, state.globalSpoilerMode) : [],
    [onGrimoire, actEntries, activeProfile, filters, state.globalSpoilerMode],
  );

  const cutoffGroups = useMemo(
    () => (onGrimoire ? groupEntriesByCutoff(actEntries, actCutoffs, activeProfile) : []),
    [onGrimoire, actEntries, actCutoffs, activeProfile],
  );

  const ponrRemainingCount = useMemo(
    () => cutoffGroups.reduce((sum, group) => sum + group.remaining, 0),
    [cutoffGroups],
  );

  const setGroups = useMemo(
    () => (onGrimoire ? groupEntriesByMultiActSet(CATALOG, MULTI_ACT_SETS, activeProfile) : []),
    [onGrimoire, activeProfile],
  );

  const { updateProfile } = store;
  const { id: activeProfileId, currentAct: savedAct } = activeProfile;
  const handleSelectAct = useCallback(
    (actId: ActId) => {
      setScrollRequest(null);
      setSelectedAct(actId);
      setFilters((prev) => ({ ...prev, region: 'all' }));
      // Persist so the Tactician Guide (and a reload) open on the same act.
      if (actId !== savedAct) updateProfile(activeProfileId, { currentAct: actId });
    },
    [updateProfile, activeProfileId, savedAct],
  );

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleJumpToEntry = useCallback((entryId: string) => {
    const destination = CATALOG_BY_ID.get(entryId);
    if (!destination) return;
    setSelectedAct(destination.act);
    setActiveTab('quest-book');
    setHighlightedEntryId(null);
    setScrollRequest({ entryId });
  }, []);

  // Runs after the commit that rendered the jump's act/tab/filters — and, for jumps from the
  // guide, only once the route is back on the Grimoire — so the target card exists in the DOM.
  useEffect(() => {
    const action = getPageScrollAction(lastPageRef.current, route.page, scrollRequest !== null);
    lastPageRef.current = route.page;
    if (action === 'entry' && scrollRequest) {
      if (!target) return;
      const frame = window.requestAnimationFrame(() => {
        const el = document.getElementById(`entry-${scrollRequest.entryId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        else window.scrollTo(0, 0);
        setFilters(filters);
        setScrollRequest(null);
        setHighlightedEntryId(scrollRequest.entryId);
        if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = window.setTimeout(() => setHighlightedEntryId(null), 2800);
      });
      return () => window.cancelAnimationFrame(frame);
    }
    if (action === 'discard-jump') setScrollRequest(null);
    if (action === 'top' || action === 'discard-jump') window.scrollTo(0, 0);
    return undefined;
  }, [route.page, scrollRequest, target, filters]);

  useEffect(() => {
    document.title = getRouteDocumentTitle(route);
  }, [route]);

  const handleJumpFromGuide = useCallback(
    (entryId: string) => {
      handleJumpToEntry(entryId);
      navigate(GRIMOIRE_ROUTE);
    },
    [handleJumpToEntry, navigate],
  );

  const handleGuideSectionChange = useCallback(
    (section: TacticianSection) => navigate({ page: 'tactician', section }),
    [navigate],
  );

  const handleSelectMapAct = useCallback(
    (act: ActId) => navigate({ page: 'map', act }),
    [navigate],
  );

  // The Tactician Guide opens on the save's act, so follow the map's act before jumping there.
  const handleJumpToTactician = useCallback(
    (act: ActId) => {
      if (act !== savedAct) updateProfile(activeProfileId, { currentAct: act });
      navigate({ page: 'tactician', section: 'walkthrough' });
    },
    [updateProfile, activeProfileId, savedAct, navigate],
  );

  const handleQuickFilterCategory = useCallback((category: EntryCategory) => {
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
    <div className="grimoire-shell" data-density={density}>
      <div className="grimoire-container">
        <HeaderBar
          route={route}
          activeProfile={activeProfile}
          profileCount={state.profiles.length}
          globalSpoilerMode={state.globalSpoilerMode}
          onChangeSpoilerMode={store.setGlobalSpoilerMode}
          density={density}
          onChangeDensity={setDensity}
          onOpenSaveSyncModal={() => setSaveSyncModalOpen(true)}
          onOpenProfileModal={() => setProfileModalOpen(true)}
          onAcknowledgeScriptExtender={handleAcknowledgeScriptExtender}
        />

        <StorageNotice store={store} />

        {route.page === 'grimoire' && (
          <ActRibbon
            acts={ACT_METADATA}
            selectedAct={selectedAct}
            actProgressById={actProgressById}
            onSelectAct={handleSelectAct}
          />
        )}

        {route.page === 'tactician' ? (
          <main>
            <LazyPage key="tactician" copy={GUIDE_PAGE_COPY}>
              <TacticianView
                profile={activeProfile}
                spoilerMode={state.globalSpoilerMode}
                section={route.section}
                onSectionChange={handleGuideSectionChange}
                onToggleStep={store.toggleTacticianStep}
                onSetSteps={store.setTacticianSteps}
                onResetProgress={store.resetTacticianProgress}
                onJumpToEntry={handleJumpFromGuide}
                getEntryTitle={getEntryTitle}
              />
            </LazyPage>
          </main>
        ) : route.page === 'map' ? (
          <main>
            <LazyPage key="map" copy={MAP_PAGE_COPY}>
              <ActMapView
                profile={activeProfile}
                spoilerMode={state.globalSpoilerMode}
                selectedAct={route.act ?? activeProfile.currentAct}
                onSelectAct={handleSelectMapAct}
                onToggleStep={store.toggleTacticianStep}
                onToggleEntryDone={store.toggleEntryDone}
                onJumpToEntry={handleJumpFromGuide}
                onJumpToTactician={handleJumpToTactician}
              />
            </LazyPage>
          </main>
        ) : selectedActMeta.status === 'coming_soon' ? (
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
              onClick={() => handleSelectAct('act1')}
            >
              <Compass size={16} aria-hidden="true" />
              Return to Act I — Fort Joy &amp; Reaper’s Eye
            </button>
          </main>
        ) : !act ? (
          <main><ActContentStatus failed={content === 'failed'} /></main>
        ) : (
          <main>
            <ProgressDashboard
              actLabel={actLabel}
              stats={stats}
              campaignAchievements={campaignAchievements}
              activeTab={activeTab}
              ponrRemainingCount={ponrRemainingCount}
              setsCount={MULTI_ACT_SETS.length}
              selectedCategory={filters.category}
              onSelectTab={setActiveTab}
              onQuickFilterCategory={handleQuickFilterCategory}
            />

            <NextUpAdvisor
              act={selectedAct}
              spoilerMode={state.globalSpoilerMode}
              onOpenGuide={() => handleJumpToTactician(selectedAct)}
              actLabel={actLabel}
              profile={activeProfile}
              actEntries={actEntries}
              actCutoffs={actCutoffs}
              entriesById={act.byId}
              onJumpToEntry={handleJumpToEntry}
              onOpenPonrTab={() => setActiveTab('ponr')}
              onOpenSaveSync={() => setSaveSyncModalOpen(true)}
            />

            {activeTab === 'quest-book' && (
              <section className="grimoire-workspace" aria-label={`${actLabel} Quest Book`}>
                <FilterBar
                  actLabel={actLabel}
                  regions={actRegions}
                  filters={filters}
                  globalSpoilerMode={state.globalSpoilerMode}
                  stats={stats}
                  visibleCount={filteredEntries.length}
                  totalCount={actEntries.length}
                  onChangeFilters={setFilters}
                  onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                />

                <div className="grimoire-workspace__results">
                  {actEntries.length === 0 ? (
                    <div className="empty-state">
                      <BookOpen size={34} className="text-gold" aria-hidden="true" />
                      <h3>{actLabel} Pages Awaiting Inscription</h3>
                      <p>
                        The Rivellon Grimoire framework is active and ready. Once {actLabel} quests,
                        uniques, skills, achievements, collectables, and secrets are populated, they
                        will appear here automatically.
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
                            state.accountAchievements[entry.id] === true
                          }
                          entriesById={CATALOG_BY_ID}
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
                </div>
              </section>
            )}

            {activeTab === 'ponr' && (
              <PonrView
                actLabel={actLabel}
                cutoffGroups={cutoffGroups}
                profile={activeProfile}
                globalSpoilerMode={state.globalSpoilerMode}
                accountAchievements={state.accountAchievements}
                entriesById={CATALOG_BY_ID}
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
          <span>{store.storageIssue ? 'Check browser storage' : 'Local browser storage'} · Export JSON backups anytime</span>
        </footer>
      </div>

      {saveSyncModalOpen && (
        <SyncDialog onClose={() => setSaveSyncModalOpen(false)}>
          <LazyPage copy={SYNC_COPY}>
            <SaveSyncModal
              activeProfile={activeProfile}
              allEntries={CATALOG}
              storageWarning={store.storageIssue?.message}
              onApplySync={store.applySaveSync}
              onClose={() => setSaveSyncModalOpen(false)}
            />
          </LazyPage>
        </SyncDialog>
      )}

      <ProfileModal
        isOpen={profileModalOpen}
        storageWarning={store.storageIssue?.message}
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
