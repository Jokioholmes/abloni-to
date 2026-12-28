import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Field } from '../components/ui/Field';
import { Toast } from '../components/ui/Toast';
import { formatDate } from '../domain/dates';
import { type Filters, describe, editPaths, filterRecords, typeLabels } from '../domain/history';
import { money } from '../domain/money';
import { amountOf } from '../domain/totals';
import { useRecords } from '../hooks/useRecords';
import type { Notice } from '../hooks/useSale';
import { deleteRecord, saveRecord } from '../services/db';
import type { BusinessRecord } from '../types/record';

const types = [['all', 'Tout'], ['sale', 'Ventes'], ['purchase', 'Achats'], ['expense', 'Dépenses']] as const;

export function History() {
  const { records, status, reload } = useRecords();
  const location = useLocation();
  const [filters, setFilters] = useState<Filters>({ type: 'all', text: '', date: '' });
  const [deleted, setDeleted] = useState<BusinessRecord | null>(null);
  const [notice, setNotice] = useState<Notice | null>(location.state?.message ? { message: location.state.message } : null);
  const shown = filterRecords(records, filters);

  // Seuls les messages sans « Annuler » disparaissent seuls, pour ne pas masquer la liste.
  useEffect(() => {
    if (!notice || notice.undoId) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function remove(record: BusinessRecord) {
    try {
      await deleteRecord(record.id);
      setDeleted(record);
      setNotice({ message: `${typeLabels[record.type]} : suppression faite.`, undoId: record.id });
      reload();
    } catch {
      setNotice({ message: 'Suppression impossible. Réessayez.' });
    }
  }

  async function restore() {
    if (!deleted) return;
    try {
      await saveRecord(deleted);
      setDeleted(null);
      setNotice({ message: 'Opération rétablie.' });
      reload();
    } catch {
      setNotice({ message: 'Rétablissement impossible. Touchez à nouveau « Annuler ».', undoId: deleted.id });
    }
  }

  return (
    <>
      <h1 tabIndex={-1} className="text-2xl font-bold">Historique</h1>

      <div role="group" aria-label="Type d’opération" className="mt-4 flex flex-wrap gap-2">
        {types.map(([type, label]) => (
          <button key={type} type="button" aria-pressed={filters.type === type} onClick={() => setFilters({ ...filters, type })} className="pressable min-h-12 rounded-lg border border-field bg-surface px-4 aria-pressed:border-action aria-pressed:bg-selected aria-pressed:font-semibold aria-pressed:text-action">
            {label}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="Rechercher" type="search" value={filters.text} onChange={(event) => setFilters({ ...filters, text: event.target.value })} />
        <Field label="Date" type="date" value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })} />
      </div>

      {status === 'error' && (
        <div role="alert" className="mt-4">
          <p className="text-error">Impossible de lire les données.</p>
          <button type="button" onClick={reload} className="min-h-12 font-semibold underline">Réessayer</button>
        </div>
      )}
      {status === 'loading' && !records.length && <p role="status" className="mt-4 text-muted">Chargement…</p>}
      {status === 'ready' && !shown.length && (
        <p className="mt-4 text-muted">{records.length ? 'Aucune opération ne correspond.' : 'Aucune opération pour le moment.'}</p>
      )}

      <ul className="mt-4 grid gap-3">
        {shown.map((record) => (
          <li key={record.id} className="rounded-2xl bg-surface p-4">
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{typeLabels[record.type]}</p>
                <p className="text-sm break-words text-muted">{describe(record)}</p>
                <p className="text-sm text-muted">{formatDate(record.date)}</p>
              </div>
              <p className="shrink-0 font-bold">{money(amountOf(record))}</p>
            </div>
            <div className="mt-2 flex justify-end gap-2">
              <Link to={`/${editPaths[record.type]}/${record.id}`} className="flex min-h-12 items-center px-3 font-semibold text-action">
                Modifier<span className="sr-only"> : {describe(record)}</span>
              </Link>
              <button type="button" onClick={() => remove(record)} className="min-h-12 px-3 text-error">
                Supprimer<span className="sr-only"> : {describe(record)}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="sticky bottom-24 lg:bottom-4">
        <Toast notice={notice} onUndo={restore} />
      </div>
    </>
  );
}
