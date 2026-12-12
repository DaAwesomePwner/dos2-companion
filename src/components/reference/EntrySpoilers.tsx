import { useState } from 'react';
import { Eye, EyeOff, Link2 } from 'lucide-react';
import { canRehideEntry, getEffectiveSpoilerLevel } from '../../state/selectors';
import type { EntryCardProps } from '../EntryCard';

export function EntrySpoilers(props: EntryCardProps) {
  const { entry, profile, globalSpoilerMode, onSetRevealed } = props;
  const revealed = profile.revealed[entry.id];
  const level = getEffectiveSpoilerLevel(globalSpoilerMode, revealed);
  const rehide = canRehideEntry(globalSpoilerMode, revealed) && (
    <button type="button" onClick={() => onSetRevealed(entry.id, 'blind')}>
      <EyeOff size={15} aria-hidden /> Re-hide
    </button>
  );

  // Keep hidden fields out of the DOM entirely, including on a jump.
  return (
    <>
      {level === 'blind' ? (
        <div className="entry-actions entry-shield">
          <button type="button" onClick={() => onSetRevealed(entry.id, 'hint')}>
            <Eye size={15} aria-hidden /> Reveal Hint
          </button>
          <span>Spoiler Shield active</span>
        </div>
      ) : (
        <div className="entry-hint">
          <div className="spoiler-panel__head">
            <strong>Gentle Hint</strong>
            {entry.coordinates && <span>{entry.coordinates}</span>}
            {level === 'hint' && rehide}
          </div>
          <p>{entry.hint}</p>
          {level === 'hint' && (
            <button type="button" onClick={() => onSetRevealed(entry.id, 'walkthrough')}>
              <Eye size={15} aria-hidden /> Reveal Full Walkthrough
            </button>
          )}
        </div>
      )}
      {level === 'walkthrough' && (
        <div className="entry-guide">
          <div className="spoiler-panel__head">
            <strong>Definitive Edition Walkthrough</strong>
            {rehide}
          </div>
          {entry.statsOrReward && <p><strong>Reward / Stats</strong> · {entry.statsOrReward}</p>}
          {entry.walkthrough.length > 0 && (
            <ol>{entry.walkthrough.map((step, index) => <li key={index}>{step}</li>)}</ol>
          )}
          {entry.deNotes && <p><strong>Definitive Edition Note</strong> · {entry.deNotes}</p>}
        </div>
      )}
      <EntryLinks key={`${profile.id}:${entry.id}:${level}`} {...props} blind={level === 'blind'} />
    </>
  );
}

function EntryLinks({
  entry, entriesById, onJumpToEntry, blind,
}: EntryCardProps & { blind: boolean }) {
  const [optedIn, setOptedIn] = useState(false);
  const count = entry.relatedIds.length + (entry.exclusiveWith?.length ?? 0);
  if (!count) return null;
  const links = (label: string, ids: string[]) => ids.length > 0 && (
    <div className="entry-links">
      <strong>{label}</strong>
      {ids.map(id => (
        <button type="button" key={id} onClick={() => onJumpToEntry(id)}>
          {entriesById.get(id)?.title ?? id}
        </button>
      ))}
    </div>
  );
  return (
    <>
      {blind && (
        <button type="button" aria-expanded={optedIn} onClick={() => setOptedIn(!optedIn)}>
          <Link2 size={15} aria-hidden />
          {optedIn ? 'Hide linked names' : `Related / exclusive entries (${count}) · May spoil`}
        </button>
      )}
      {(!blind || optedIn) && (
        <>
          {links('Exclusive with', entry.exclusiveWith ?? [])}
          {links('Related', entry.relatedIds)}
        </>
      )}
    </>
  );
}
