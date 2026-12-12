import type { ReactNode } from 'react';
import {
  AlertTriangle, CheckCircle2, ChevronDown, RefreshCw, Rows2, Rows4, Settings2, Shield, SlidersHorizontal,
} from 'lucide-react';
import type { SaveProfile, SpoilerLevel } from '../types/grimoire';
import { shouldShowGiftBagWarning } from '../state/selectors';
import type { HashRoute } from '../state/hashRoute';
import type { LayoutDensity } from '../state/uiPrefs';
import { PageNav } from './PageNav';
import { SaveSwitcher } from './reference/SaveSwitcher';

interface HeaderBarProps {
  route: HashRoute;
  activeProfile: SaveProfile;
  profiles: SaveProfile[];
  onSelectProfile: (id: string) => void;
  globalSpoilerMode: SpoilerLevel;
  onChangeSpoilerMode: (mode: SpoilerLevel) => void;
  density: LayoutDensity;
  onChangeDensity: (density: LayoutDensity) => void;
  onOpenProfileModal: () => void;
  onOpenSaveSyncModal: () => void;
  onAcknowledgeScriptExtender: () => void;
  children?: ReactNode;
  indexOpen: boolean;
  onToggleIndex?: () => void;
}

const SPOILER_OPTIONS = {
  blind: ['Blind', 'Hide hints, coordinates, rewards and walkthroughs'],
  hint: ['Hints', 'Reveal gentle hints and approximate coordinates'],
  walkthrough: ['Full guide', 'Show complete walkthroughs and exact rewards'],
};

function BookCompass() {
  return (
    <svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M24 26C19 21 12 19 6 19v19c7 0 13 1 18 5 5-4 11-5 18-5V19c-6 0-13 2-18 7Zm0 0v17" />
      <path d="M10 23c4 .5 7 1.7 10 4v10c-3-2-7-3-10-3Zm28 0c-4 .5-7 1.7-10 4v10c3-2 7-3 10-3Z" strokeWidth="1" />
      <path d="m24 2 2.4 8.4L34 13l-7.6 2.4L24 23l-2.4-7.6L14 13l7.6-2.6Z" fill="currentColor" stroke="none" />
      <path d="M11 15a13 13 0 0 1 9-10m8 0a13 13 0 0 1 9 10M15 9l1 1m16 0 1-1" />
    </svg>
  );
}

export function HeaderBar({
  route, activeProfile, profiles, onSelectProfile, globalSpoilerMode, onChangeSpoilerMode,
  density, onChangeDensity, onOpenProfileModal, onOpenSaveSyncModal, onAcknowledgeScriptExtender,
  children, indexOpen, onToggleIndex,
}: HeaderBarProps) {
  return (
    <header className="grimoire-header">
      <div className="masthead">
        <div className="grimoire-brand">
          <BookCompass />
          <div>
            <span>Divinity: Original Sin 2</span>
            <h1>Rivellon Grimoire</h1>
          </div>
        </div>
        <PageNav route={route} />
        <div className="save-actions">
          <SaveSwitcher {...{ activeProfile, profiles, onSelectProfile }} />
          <button type="button" onClick={onOpenProfileModal} aria-haspopup="dialog"
            aria-label="Manage profiles and party settings" title="Manage profiles, party and backups">
            <Settings2 size={16} aria-hidden="true" /> Profiles
          </button>
          <button type="button" onClick={onOpenSaveSyncModal} aria-haspopup="dialog"
            aria-label="Sync save" title="Preview a local DOS2:DE save for this profile">
            <RefreshCw size={15} aria-hidden="true" /> Sync
          </button>
        </div>
      </div>

      {shouldShowGiftBagWarning(activeProfile) && (
        <div className="giftbag-banner" role="alert">
          <div className="giftbag-banner__body">
            <AlertTriangle size={18} className="giftbag-banner__icon" aria-hidden="true" />
            <div>
              <strong>Gift Bags disable Steam achievements</strong>
              <p>For this save, achievements require Norbyte’s Script Extender on PC.</p>
            </div>
          </div>
          <div className="giftbag-banner__actions">
            <button type="button" className="btn btn--subtle" onClick={onOpenProfileModal}>
              Profile Settings
            </button>
            <button type="button" className="btn btn--gold-outline" onClick={onAcknowledgeScriptExtender}>
              <CheckCircle2 size={14} aria-hidden="true" />
              I Use Script Extender
            </button>
          </div>
        </div>
      )}

      <div className="reference-tools">
        {children}
        <div className="reading-controls">
          {onToggleIndex && (
            <button type="button" className="index-toggle" aria-label="Index – Categories, filters and guides"
              aria-expanded={indexOpen} aria-controls="reference-index" onClick={onToggleIndex}>
              <SlidersHorizontal size={16} aria-hidden="true" /> Index
            </button>
          )}
          <label className="spoiler-control" title={SPOILER_OPTIONS[globalSpoilerMode][1]}>
            <Shield size={15} aria-hidden="true" />
            Spoilers
            <select aria-label="Global Spoiler Shield Mode" value={globalSpoilerMode}
              onChange={event => onChangeSpoilerMode(event.target.value as SpoilerLevel)}>
              {Object.entries(SPOILER_OPTIONS).map(([id, [label, description]]) => (
                <option key={id} value={id} title={description}>{label}</option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
          <div className="density-control" role="group" aria-label="Layout density">
            {(['comfortable', 'compact'] as const).map(id => {
              const Icon = id === 'comfortable' ? Rows2 : Rows4;
              const label = id === 'comfortable' ? 'Comfortable' : 'Compact';
              return (
                <button type="button" key={id} aria-pressed={density === id} aria-label={label}
                  title={`${label} layout`} onClick={() => onChangeDensity(id)}>
                  <Icon size={17} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
