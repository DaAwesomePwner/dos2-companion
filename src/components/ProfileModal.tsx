import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Plus, Shield, Trash2, Users, X } from 'lucide-react';
import type {
  DifficultyMode,
  GiftBagId,
  OriginCharacter,
  SaveProfile,
} from '../types/grimoire';
import { DIFFICULTY_LABELS, ORIGIN_CHARACTERS } from '../data/meta';
import {
  getActiveProfile,
  getMaxPartySize,
  normalizeParty,
  type ImportResult,
  type ProfileDraft,
} from '../state/profileStore';
import { BackupSection } from './BackupSection';
import { GiftBagSection } from './GiftBagSection';

interface ProfileModalProps {
  isOpen: boolean;
  storageWarning?: string;
  profiles: SaveProfile[];
  activeProfileId: string;
  onClose: () => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (draft: Partial<ProfileDraft>) => void;
  onUpdateProfile: (profileId: string, patch: Partial<ProfileDraft>) => void;
  onDuplicateProfile: (profileId: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onExportJson: () => string;
  onImportJson: (rawJson: string) => ImportResult;
}

const DIFFICULTY_LIST = Object.entries(DIFFICULTY_LABELS) as [
  DifficultyMode,
  { label: string; note: string },
][];

function draftFromProfile(profile: SaveProfile): ProfileDraft {
  return {
    name: profile.name,
    difficulty: profile.difficulty,
    loneWolf: profile.loneWolf,
    mainCharacter: profile.mainCharacter,
    party: [...profile.party],
    giftBagsEnabled: profile.giftBagsEnabled,
    enabledGiftBags: [...profile.enabledGiftBags],
    scriptExtenderAchievements: profile.scriptExtenderAchievements,
    currentAct: profile.currentAct,
  };
}

function emptyNewDraft(): ProfileDraft {
  return {
    name: 'New Rivellon Run',
    difficulty: 'tactician',
    loneWolf: false,
    mainCharacter: 'fane',
    party: ['fane', 'lohse', 'sebille', 'red-prince'],
    giftBagsEnabled: false,
    enabledGiftBags: [],
    scriptExtenderAchievements: false,
    currentAct: 'act1',
  };
}

export function ProfileModal({
  isOpen,
  storageWarning,
  profiles,
  activeProfileId,
  onClose,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfile,
  onDuplicateProfile,
  onDeleteProfile,
  onExportJson,
  onImportJson,
}: ProfileModalProps) {
  const [editingId, setEditingId] = useState<string | 'new'>(activeProfileId);
  const [draft, setDraft] = useState<ProfileDraft>(() => {
    const active = profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
    return active ? draftFromProfile(active) : emptyNewDraft();
  });
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);
  const prevActiveIdRef = useRef(activeProfileId);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    const activeChanged = activeProfileId !== prevActiveIdRef.current;
    wasOpenRef.current = isOpen;
    prevActiveIdRef.current = activeProfileId;

    if (!isOpen) return;

    if (justOpened) {
      setSaveFeedback(null);
      const active = profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
      if (active) {
        setEditingId(active.id);
        setDraft(draftFromProfile(active));
      }
      dialogRef.current?.focus();
      return;
    }

    if (activeChanged) {
      const active = profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
      if (active) {
        setEditingId(active.id);
        setDraft(draftFromProfile(active));
      }
      return;
    }

    if (editingId !== 'new' && !profiles.some((p) => p.id === editingId)) {
      const active = profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
      if (active) {
        setEditingId(active.id);
        setDraft(draftFromProfile(active));
      }
    }
  }, [isOpen, activeProfileId, profiles, editingId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxParty = getMaxPartySize(draft.loneWolf);
  const canDelete = profiles.length > 1;

  const loadIntoEditor = (profile: SaveProfile) => {
    setEditingId(profile.id);
    setDraft(draftFromProfile(profile));
    setSaveFeedback(null);
  };

  const handleStartNew = () => {
    setEditingId('new');
    setDraft(emptyNewDraft());
    setSaveFeedback(null);
  };

  const handleChangeMain = (origin: OriginCharacter) => {
    setDraft((prev) => ({
      ...prev,
      mainCharacter: origin,
      party: normalizeParty(origin, [origin, ...prev.party], prev.loneWolf),
    }));
  };

  const handleToggleLoneWolf = (loneWolf: boolean) => {
    setDraft((prev) => ({
      ...prev,
      loneWolf,
      party: normalizeParty(prev.mainCharacter, prev.party, loneWolf),
    }));
  };

  const handleToggleCompanion = (origin: OriginCharacter) => {
    if (origin === draft.mainCharacter) return;
    setDraft((prev) => {
      const exists = prev.party.includes(origin);
      if (exists) {
        return { ...prev, party: prev.party.filter((m) => m !== origin) };
      }
      if (prev.party.length >= getMaxPartySize(prev.loneWolf)) {
        return prev;
      }
      return {
        ...prev,
        party: normalizeParty(prev.mainCharacter, [...prev.party, origin], prev.loneWolf),
      };
    });
  };

  const handleToggleGiftBag = (bagId: GiftBagId) => {
    setDraft((prev) => {
      const exists = prev.enabledGiftBags.includes(bagId);
      const nextBags = exists
        ? prev.enabledGiftBags.filter((id) => id !== bagId)
        : [...prev.enabledGiftBags, bagId];
      return { ...prev, enabledGiftBags: nextBags };
    });
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId === 'new') {
      onCreateProfile(draft);
      setSaveFeedback(`Created and switched to "${draft.name.trim() || 'New Rivellon Run'}".`);
    } else {
      onUpdateProfile(editingId, draft);
      setSaveFeedback(`Saved changes to "${draft.name.trim() || 'Profile'}".`);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
      >
        <div className="modal-dialog__header">
          <div>
            <p className="modal-dialog__eyebrow">Save Ledger &amp; Party Roster</p>
            <h2 id="profile-modal-title">Save Profiles &amp; Backups</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close Profile Manager"
          >
            <X size={20} />
          </button>
        </div>

        {storageWarning && (
          <div className="storage-modal-warning" role="alert">
            {storageWarning} Close this dialog for recovery options. You can still export JSON here.
          </div>
        )}
        <div className="modal-dialog__body">
          <aside className="profile-sidebar" aria-label="Saved Playthrough Profiles">
            <div className="profile-sidebar__head">
              <h3>Playthroughs ({profiles.length})</h3>
              <button
                type="button"
                className="btn btn--gold-outline btn--sm"
                onClick={handleStartNew}
              >
                <Plus size={14} aria-hidden="true" /> New
              </button>
            </div>

            <div className="profile-list">
              {profiles.map((profile) => {
                const isActive = profile.id === activeProfileId;
                const isEditing = profile.id === editingId;
                const sealedCount = Object.values(profile.entries).filter(
                  (s) => s === 'done',
                ).length;

                return (
                  <div
                    key={profile.id}
                    className={`profile-row ${isActive ? 'profile-row--active' : ''} ${
                      isEditing ? 'profile-row--editing' : ''
                    }`}
                  >
                    <button
                      type="button"
                      className="profile-row__select"
                      onClick={() => {
                        onSelectProfile(profile.id);
                        loadIntoEditor(profile);
                      }}
                    >
                      <div className="profile-row__name">
                        {profile.name}
                        {isActive && <span className="badge badge--gold">Active</span>}
                      </div>
                      <div className="profile-row__sub">
                        {DIFFICULTY_LABELS[profile.difficulty].label} ·{' '}
                        {profile.loneWolf ? 'Lone Wolf' : `${profile.party.length} Party`} ·{' '}
                        {sealedCount} sealed
                      </div>
                    </button>

                    <div className="profile-row__actions">
                      <button
                        type="button"
                        className="icon-btn icon-btn--sm"
                        title="Duplicate profile"
                        aria-label={`Duplicate ${profile.name}`}
                        onClick={() => {
                          onDuplicateProfile(profile.id);
                          setSaveFeedback(`Duplicated "${profile.name}".`);
                        }}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--sm icon-btn--danger"
                        disabled={!canDelete}
                        title={
                          canDelete
                            ? 'Delete profile'
                            : 'Cannot delete the last remaining profile'
                        }
                        aria-label={`Delete ${profile.name}`}
                        onClick={() => {
                          onDeleteProfile(profile.id);
                          setSaveFeedback(`Deleted "${profile.name}".`);
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <BackupSection
              draft={draft}
              onExportJson={onExportJson}
              onImportJson={onImportJson}
              onImported={(state) => loadIntoEditor(getActiveProfile(state))}
            />
          </aside>

          <form className="profile-editor" onSubmit={handleSaveForm}>
            <div className="profile-editor__head">
              <h3>
                {editingId === 'new' ? 'Create New Playthrough' : `Edit Profile: ${draft.name}`}
              </h3>
              <button type="submit" className="btn btn--gold">
                <Check size={15} aria-hidden="true" />
                {editingId === 'new' ? 'Create Profile' : 'Save Profile'}
              </button>
            </div>

            {saveFeedback && !storageWarning && (
              <div className="inline-alert inline-alert--emerald" role="status">
                {saveFeedback}
              </div>
            )}

            <div className="form-grid-two">
              <label className="field">
                <span className="field__label">Playthrough Name</span>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={draft.name}
                  onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Tactician Fane + Sebille"
                />
              </label>

              <label className="field">
                <span className="field__label">
                  <Shield size={13} aria-hidden="true" /> Difficulty
                </span>
                <select
                  value={draft.difficulty}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      difficulty: e.target.value as DifficultyMode,
                    }))
                  }
                >
                  {DIFFICULTY_LIST.map(([id, meta]) => (
                    <option key={id} value={id}>
                      {meta.label} — {meta.note}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-section">
              <div className="form-section__head">
                <h4>
                  <Users size={15} aria-hidden="true" />
                  Avatar &amp; Party Composition ({draft.party.length} / {maxParty})
                </h4>
                <label className="inline-switch">
                  <input
                    type="checkbox"
                    checked={draft.loneWolf}
                    onChange={(e) => handleToggleLoneWolf(e.target.checked)}
                  />
                  <span>Lone Wolf (Max 2)</span>
                </label>
              </div>

              <label className="field">
                <span className="field__label">Main Character (Avatar)</span>
                <select
                  value={draft.mainCharacter}
                  onChange={(e) => handleChangeMain(e.target.value as OriginCharacter)}
                >
                  {ORIGIN_CHARACTERS.map((origin) => (
                    <option key={origin.id} value={origin.id}>
                      {origin.name} ({origin.race} — {origin.tags.join(', ')})
                    </option>
                  ))}
                </select>
              </label>

              <div className="origin-grid" role="group" aria-label="Party Companions">
                {ORIGIN_CHARACTERS.map((origin) => {
                  const isMain = origin.id === draft.mainCharacter;
                  const isInParty = draft.party.includes(origin.id);
                  const disabled = !isInParty && draft.party.length >= maxParty;

                  return (
                    <label
                      key={origin.id}
                      className={`origin-chip ${isInParty ? 'origin-chip--selected' : ''} ${
                        disabled ? 'origin-chip--disabled' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isInParty}
                        disabled={isMain || disabled}
                        onChange={() => handleToggleCompanion(origin.id)}
                      />
                      <span
                        className="origin-chip__dot"
                        style={{ backgroundColor: origin.accentColor }}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="origin-chip__name">
                          {origin.name} {isMain && <span className="badge badge--gold">Main</span>}
                        </div>
                        <div className="origin-chip__meta">
                          {origin.race} · {origin.tags.join(', ')}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <GiftBagSection
              giftBagsEnabled={draft.giftBagsEnabled}
              enabledGiftBags={draft.enabledGiftBags}
              scriptExtenderAchievements={draft.scriptExtenderAchievements}
              onChangeGiftBagsEnabled={(enabled) =>
                setDraft((prev) => ({ ...prev, giftBagsEnabled: enabled }))
              }
              onToggleGiftBag={handleToggleGiftBag}
              onSetAllGiftBags={(ids) =>
                setDraft((prev) => ({ ...prev, enabledGiftBags: ids }))
              }
              onChangeScriptExtender={(enabled) =>
                setDraft((prev) => ({ ...prev, scriptExtenderAchievements: enabled }))
              }
            />
          </form>
        </div>
      </div>
    </div>
  );
}
