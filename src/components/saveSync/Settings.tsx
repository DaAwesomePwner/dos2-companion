import { DIFFICULTY_LABELS, GIFT_BAGS } from '../../data/meta';
import { getOriginName } from '../../state/selectors';
import type { ActId, SaveProfile } from '../../types/grimoire';
import type { Choice, Preview, Setting } from '../../save/sync/selection';

export const actLabels: Record<ActId, string> = {
  act1: 'Act I', act2: 'Act II', act3: 'Act III', act4: 'Act IV',
};

function display(profile: SaveProfile) {
  const bags = profile.enabledGiftBags.map((id) => GIFT_BAGS.find((bag) => bag.id === id)?.name);
  return {
    currentAct: actLabels[profile.currentAct],
    difficulty: DIFFICULTY_LABELS[profile.difficulty].label,
    roster: profile.party.map((id) =>
      getOriginName(id) + (id === profile.mainCharacter ? ' (main)' : '')).join(', ') +
      ' · Lone Wolf ' + (profile.loneWolf ? 'on' : 'off'),
    giftBags: (profile.giftBagsEnabled ? 'On' : 'Off') + (bags.length ? ' · ' + bags.join(', ') : ''),
  };
}

const labels: Record<Setting, string> = {
  currentAct: 'Current act', difficulty: 'Difficulty', roster: 'Party', giftBags: 'Gift Bags',
};

export function Settings({ preview, choose }: { preview: Preview; choose: (choice: Choice) => void }) {
  const { expectedProfile, profileMetaPatch } = preview.plan;
  const before = display(expectedProfile);
  const after = display({ ...expectedProfile, ...profileMetaPatch });
  const changed = (Object.keys(labels) as Setting[]).filter((id) => before[id] !== after[id]);
  if (!changed.length) return null;
  return (
    <section className="sync-panel">
      <h3>Optional profile settings</h3>
      {changed.map((id) => (
        <label className="sync-row" key={id}>
          <input type="checkbox" checked={preview.settings.has(id)}
            onChange={() => choose({ group: 'settings', id })} />
          <span>
            <strong>{labels[id]}</strong>
            <small>{before[id]} → {after[id]}</small>
            {id === 'giftBags' && <small>Gift Bags can disable in-game Steam achievements.</small>}
          </span>
        </label>
      ))}
    </section>
  );
}
