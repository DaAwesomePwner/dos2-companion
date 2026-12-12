import { AlertTriangle, BookOpen, RotateCcw } from 'lucide-react';

export function ActContentStatus({ failed }: { failed: boolean }) {
  if (!failed) {
    return (
      <div className="empty-state" role="status">
        <BookOpen size={32} className="text-gold" aria-hidden="true" />
        <h3>Loading act entries…</h3>
      </div>
    );
  }

  return (
    <div className="empty-state" role="alert">
      <AlertTriangle size={32} className="text-crimson" aria-hidden="true" />
      <h3>Could not load this act</h3>
      <p>Check your connection and reload to try again.</p>
      <button type="button" className="btn btn--gold-outline" onClick={() => window.location.reload()}>
        <RotateCcw size={14} aria-hidden="true" /> Reload Page
      </button>
    </div>
  );
}
