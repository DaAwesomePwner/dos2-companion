import { eligibleSteps, type Choice, type Preview } from '../../save/sync/selection';
import type { SaveSyncChange } from '../../save/grimoireMapper';
import { actLabels, Settings } from './Settings';

interface ReviewProps {
  preview: Preview;
  choose: (choice: Choice) => void;
  loadSteps: () => void;
  busy: boolean;
}

export function Review({ preview, choose, loadSteps, busy }: ReviewProps) {
  const { plan, entries } = preview;
  const { save, unknown, activeEntryIds, expectedProfile } = plan;
  const steps = eligibleSteps(preview);

  function changes(title: string, items: SaveSyncChange[]) {
    if (!items.length) return null;
    return (
      <section className="sync-panel">
        <h3>{title} · {items.length}</h3>
        {items.map(({ entryId, act, title, from, to, reason }) => (
          <label key={entryId} className="sync-row">
            <input type="checkbox" checked={entries.has(entryId)}
              onChange={() => choose({ group: 'entries', id: entryId })} />
            <span>
              <strong>{actLabels[act]} · {title}</strong>{' '}
              <b className={from === 'missed' || to === 'missed' ? 'text-crimson' : 'sync-done'}>
                {from === 'todo' ? 'To do' : 'Missed'} → {to === 'done' ? 'Done' : 'Missed'}
              </b>
              <small>{reason}</small>
            </span>
          </label>
        ))}
      </section>
    );
  }

  return (
    <fieldset className="sync-review" disabled={busy} aria-label="Review save changes">
      <section className="sync-panel sync-source">
        <h3 role="status"><bdi>{preview.source}</bdi> → <bdi>{expectedProfile.name}</bdi></h3>
        <p>
          {save.currentAct ? actLabels[save.currentAct] : 'Act unknown'}
          {save.party.length > 0 && save.partyLevel > 0 &&
            <> · Level {save.partyLevel} ({save.partyXpPercent}% XP)</>}
          {save.saveTimeIso && <> · {save.saveTimeIso.replace('T', ' ')}</>}
        </p>
        <p>Apply always replaces the last sync record with this file name, save and sync times,
          detected act, level, XP, party abilities and active journal matches ({activeEntryIds.length}).
          Your current act stays unchanged unless selected below.</p>
        <small>
          {save.coverage.inventory === 'direct' ? 'Only directly held items checked.' : 'Inventory unavailable.'}
          {save.coverage.journal === 'empty' && ' No journal records found.'}
          {plan.unmappedJournalQuests.length > 0 &&
            ' Unmatched journal records · ' + plan.unmappedJournalQuests.length}
        </small>
      </section>

      {plan.newlyCompleted.length || plan.inferredCompletions.length || plan.newlyMissed.length ? (
        <p>Only confirmed completions start checked. Review each suggestion before applying.</p>
      ) : <p>No new entry changes detected.</p>}
      {changes('Confirmed completions', plan.newlyCompleted)}
      {changes('Possible completions', plan.inferredCompletions)}
      {changes('Possible past misses', plan.newlyMissed)}
      {unknown.length > 0 && (
        <details className="sync-panel">
          <summary>Uncertain · {unknown.length} unchanged</summary>
          {unknown.map((item) => (
            <p key={item.entryId}>{actLabels[item.act]} · {item.title}<small>{item.reason}</small></p>
          ))}
        </details>
      )}
      <Settings preview={preview} choose={choose} />
      <section className="sync-panel">
        <h3>Optional Tactician progress</h3>
        <p>Review unfinished steps whose linked entries are all done or selected for completion.</p>
        {!preview.steps ? (
          <button type="button" className="btn btn--subtle btn--sm" onClick={loadSteps}>
            Review Tactician steps
          </button>
        ) : steps.length ? steps.map((step) => (
          <label key={step.id} className="sync-row">
            <input type="checkbox" checked={preview.selectedSteps.has(step.id)}
              onChange={() => choose({ group: 'selectedSteps', id: step.id })} />
            <span>{actLabels[step.act]} · {step.title} <b className="sync-done">To do → Done</b></span>
          </label>
        )) : <small>No steps qualify with this selection.</small>}
      </section>
    </fieldset>
  );
}
