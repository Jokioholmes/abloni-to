import type { Notice } from '../../hooks/useSale';

export function Toast({ notice, onUndo }: { notice: Notice | null; onUndo: (id: string) => void }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 top-4 z-10 mx-auto max-w-sm">
      {notice && (
        <div className="toast pointer-events-auto flex min-h-14 items-center justify-between gap-4 rounded-lg bg-ink px-4 text-white">
          <span>{notice.message}</span>
          {notice.undoId && (
            <button type="button" onClick={() => onUndo(notice.undoId!)} className="min-h-12 font-semibold underline">
              Annuler
            </button>
          )}
        </div>
      )}
    </div>
  );
}
