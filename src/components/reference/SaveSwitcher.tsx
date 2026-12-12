import { ChevronDown, Users } from 'lucide-react';
import type { SaveProfile } from '../../types/grimoire';
import { DIFFICULTY_LABELS } from '../../data/meta';
import { ACT_LABELS } from '../../state/reference';
import { getOriginName } from '../../state/selectors';

interface SaveSwitcherProps {
  activeProfile: SaveProfile;
  profiles: SaveProfile[];
  onSelectProfile: (id: string) => void;
}

export function saveDescription(profile: SaveProfile) {
  return [
    ACT_LABELS[profile.currentAct],
    DIFFICULTY_LABELS[profile.difficulty].label,
    profile.mainCharacter === 'custom' ? 'Custom' : getOriginName(profile.mainCharacter),
    ...(profile.loneWolf ? ['Lone Wolf'] : []),
  ].join(' · ');
}

export function SaveSwitcher({ activeProfile, profiles, onSelectProfile }: SaveSwitcherProps) {
  const sameName = profiles.some(p => p.id !== activeProfile.id && p.name === activeProfile.name);
  const description = saveDescription(activeProfile);
  const party = activeProfile.party.map(getOriginName).join(', ');
  return (
    <label className="save-switcher" title={`${activeProfile.name} · ${description}\nParty: ${party}`}>
      <Users size={18} aria-hidden="true" />
      <span aria-hidden="true">
        <strong>
          {sameName && `${profiles.findIndex(p => p.id === activeProfile.id) + 1}. `}
          {activeProfile.name}
        </strong>
        <small>{description}</small>
      </span>
      <ChevronDown size={16} aria-hidden="true" />
      <select
        aria-label="Active save"
        value={activeProfile.id}
        onChange={event => onSelectProfile(event.target.value)}
      >
        {profiles.map((profile, index) => (
          <option key={profile.id} value={profile.id}>
            {index + 1}. {profile.name} · {saveDescription(profile)}
          </option>
        ))}
      </select>
    </label>
  );
}
