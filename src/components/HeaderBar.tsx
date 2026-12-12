import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  RefreshCw,
  Rows2,
  Rows4,
  ScrollText,
  Settings2,
  Shield,
  Users,
} from 'lucide-react';
import type { SaveProfile, SpoilerLevel } from '../types/grimoire';
import { DIFFICULTY_LABELS } from '../data/meta';
import { getOriginName, shouldShowGiftBagWarning } from '../state/selectors';
import type { HashRoute } from '../state/hashRoute';
import type { LayoutDensity } from '../state/uiPrefs';
import { PageNav } from './PageNav';

interface HeaderBarProps {
  route: HashRoute;
  activeProfile: SaveProfile;
  profileCount: number;
  globalSpoilerMode: SpoilerLevel;
  onChangeSpoilerMode: (mode: SpoilerLevel) => void;
  density: LayoutDensity;
  onChangeDensity: (density: LayoutDensity) => void;
  onOpenProfileModal: () => void;
  onOpenSaveSyncModal: () => void;
  onAcknowledgeScriptExtender: () => void;
}

const SPOILER_OPTIONS: {
  id: SpoilerLevel;
  label: string;
  title: string;
  icon: typeof EyeOff;
}[] = [
  {
    id: 'blind',
    label: 'Blind',
    title: 'Blind Shield — hides hints, coordinates, rewards, and walkthrough steps',
    icon: EyeOff,
  },
  {
    id: 'hint',
    label: 'Hints',
    title: 'Gentle Nudges — reveals non-spoilery hints and approximate coordinates',
    icon: Eye,
  },
  {
    id: 'walkthrough',
    label: 'Full Guide',
    title: 'Full Definitive Edition Guide — reveals complete walkthroughs and exact rewards',
    icon: BookOpen,
  },
];

const DENSITY_OPTIONS: {
  id: LayoutDensity;
  label: string;
  title: string;
  icon: typeof Rows2;
}[] = [
  {
    id: 'comfortable',
    label: 'Comfortable',
    title: 'Comfortable layout — roomier cards and spacing',
    icon: Rows2,
  },
  {
    id: 'compact',
    label: 'Compact',
    title: 'Compact layout — denser cards so more entries fit on screen',
    icon: Rows4,
  },
];

export function HeaderBar({
  route,
  activeProfile,
  profileCount,
  globalSpoilerMode,
  onChangeSpoilerMode,
  density,
  onChangeDensity,
  onOpenProfileModal,
  onOpenSaveSyncModal,
  onAcknowledgeScriptExtender,
}: HeaderBarProps) {
  const showGiftBagBanner = shouldShowGiftBagWarning(activeProfile);
  const difficultyLabel = DIFFICULTY_LABELS[activeProfile.difficulty].label;
  const partyNames = activeProfile.party.map((id) => getOriginName(id)).join(', ');

  return (
    <header className="grimoire-header">
      <div className="grimoire-header__top">
        <div className="grimoire-brand">
          <div className="grimoire-brand__crest" aria-hidden="true">
            <ScrollText size={26} />
          </div>
          <div className="grimoire-brand__text">
            <p className="grimoire-brand__eyebrow">Divinity: Original Sin 2 — Definitive Edition</p>
            <h1 className="grimoire-brand__title">Rivellon Completionist Grimoire</h1>
          </div>
        </div>

        <div className="grimoire-header__controls">
          <div className="spoiler-control">
            <span className="spoiler-control__label">
              <Shield size={13} aria-hidden="true" />
              Spoiler Shield
            </span>
            <div className="spoiler-segmented" role="group" aria-label="Global Spoiler Shield Mode">
              {SPOILER_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = globalSpoilerMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`spoiler-segmented__btn spoiler-segmented__btn--${opt.id} ${
                      active ? 'spoiler-segmented__btn--active' : ''
                    }`}
                    aria-pressed={active}
                    title={opt.title}
                    onClick={() => onChangeSpoilerMode(opt.id)}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="spoiler-control density-control">
            <span className="spoiler-control__label">
              <Rows4 size={13} aria-hidden="true" />
              Layout
            </span>
            <div className="spoiler-segmented density-segmented" role="group" aria-label="Layout density">
              {DENSITY_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = density === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`spoiler-segmented__btn density-segmented__btn ${
                      active ? 'spoiler-segmented__btn--active' : ''
                    }`}
                    aria-pressed={active}
                    title={opt.title}
                    onClick={() => onChangeDensity(opt.id)}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span className="density-segmented__label">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="btn btn--gold-outline"
            onClick={onOpenSaveSyncModal}
            aria-haspopup="dialog"
            title="Preview a local DOS2:DE .lsv save for this profile"
          >
            <RefreshCw size={15} aria-hidden="true" />
            Sync Save
          </button>

          <button
            type="button"
            className="profile-trigger"
            onClick={onOpenProfileModal}
            aria-label="Open Save Profiles and Party Settings"
          >
            <div className="profile-trigger__meta">
              <div className="profile-trigger__name-row">
                <span className="profile-trigger__name">{activeProfile.name}</span>
                <span className="badge badge--gold">{difficultyLabel}</span>
                {activeProfile.loneWolf && <span className="badge badge--source">Lone Wolf</span>}
              </div>
              <div className="profile-trigger__party">
                <Users size={12} aria-hidden="true" />
                <span>{partyNames}</span>
                {profileCount > 1 && (
                  <span className="profile-trigger__count">({profileCount} saves)</span>
                )}
              </div>
            </div>
            <span className="profile-trigger__action">
              <Settings2 size={16} aria-hidden="true" />
              <span>Profiles</span>
            </span>
          </button>
        </div>
      </div>

      <PageNav route={route} />

      {showGiftBagBanner && (
        <div className="giftbag-banner" role="alert">
          <div className="giftbag-banner__body">
            <AlertTriangle size={20} className="giftbag-banner__icon" aria-hidden="true" />
            <div>
              <strong>Larian Gift Bags Active — Steam Achievements Disabled Natively</strong>
              <p>
                This save profile has{' '}
                {activeProfile.enabledGiftBags.length > 0
                  ? `${activeProfile.enabledGiftBags.length} Gift Bag mod${
                      activeProfile.enabledGiftBags.length === 1 ? '' : 's'
                    }`
                  : 'Gift Bags'}{' '}
                enabled. Larian’s built-in Gift Bags disable Steam achievements unless you run
                Norbyte’s Script Extender (PC).
              </p>
            </div>
          </div>
          <div className="giftbag-banner__actions">
            <button
              type="button"
              className="btn btn--ghost-amber"
              onClick={onOpenProfileModal}
            >
              Profile Settings
            </button>
            <button
              type="button"
              className="btn btn--emerald-outline"
              onClick={onAcknowledgeScriptExtender}
            >
              <CheckCircle2 size={14} aria-hidden="true" />
              I Use Script Extender
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
