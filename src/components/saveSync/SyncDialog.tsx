import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** Keep focus containment and dismissal available even while the reader chunk loads. */
export function SyncDialog({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="modal-dialog sync-dialog" aria-labelledby="sync-title"
      onDragOver={(event) => event.preventDefault()} onDrop={(event) => event.preventDefault()}
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="modal-dialog__header">
        <div>
          <p className="modal-dialog__eyebrow">Divinity: Original Sin 2 · Definitive Edition</p>
          <h2 id="sync-title">Sync a local save</h2>
        </div>
        <button type="button" className="icon-btn" aria-label="Close save sync" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
