import { ChevronDown, Flag, LockKeyhole, StickyNote, type LucideIcon } from 'lucide-react';
import { REQUIREMENT_LABELS } from '../../data/meta';
import { getEntryStatus, getOriginLockReason } from '../../state/selectors';
import type { EntryCategory } from '../../types/grimoire';
import { EntryCard, type EntryCardProps } from '../EntryCard';

const categories: Record<Exclude<EntryCategory, 'quest'>, string> = {
  'unique-item': 'Unique item', achievement: 'Achievement', skill: 'Skill',
  collectable: 'Collectable', secret: 'Secret',
};

function Cue({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return <Icon size={15} role="img" aria-label={label}><title>{label}</title></Icon>;
}

interface EntryRowProps extends EntryCardProps {
  highlighted: boolean;
  expanded: boolean;
  onExpand: () => void;
}

export function EntryRow({ highlighted, expanded, onExpand, ...props }: EntryRowProps) {
  const { entry, profile, onToggleDone, domIdPrefix = 'entry' } = props;
  const status = getEntryStatus(profile, entry.id);
  const lock = getOriginLockReason(entry, profile);
  const id = `${domIdPrefix}-${entry.id}`;
  return (
    <article id={id} className="entry-row" data-highlighted={highlighted} data-status={status}>
      <div className="entry-summary">
        <label>
          <input type="checkbox" checked={status === 'done'} onChange={() => onToggleDone(entry.id)}
            aria-label={`${status === 'done' ? 'Unmark' : 'Mark'} "${entry.title}" as completed`} />
        </label>
        <button className="entry-disclosure" type="button" aria-expanded={expanded}
          aria-controls={expanded ? `details-${id}` : undefined} onClick={onExpand}>
          <span className="entry-title">{entry.title}</span>
          <span className="entry-kind">{entry.category === 'quest' ? entry.subCategory : categories[entry.category]}</span>
          <span className="entry-requirements">
            {entry.requirements.length > 0 && <span className="sr-only">Requirements </span>}
            {entry.requirements.map(req => REQUIREMENT_LABELS[req]).join(' · ')}
          </span>
          <span className="entry-cues">
            {profile.notes[entry.id]?.trim() && <Cue icon={StickyNote} label="Personal note saved" />}
            {lock && <Cue icon={LockKeyhole} label={lock} />}
            {status === 'todo' && entry.missable && <Cue icon={Flag} label="Missable" />}
            {status !== 'todo' && <span>{status}</span>}
          </span>
          <ChevronDown className="entry-chevron" size={17} aria-hidden />
        </button>
      </div>
      {expanded && <EntryCard {...props} />}
    </article>
  );
}
