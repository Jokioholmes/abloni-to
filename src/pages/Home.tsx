import { Link } from 'react-router';
import { WeekChart } from '../components/home/WeekChart';
import { today } from '../domain/dates';
import { money } from '../domain/money';
import { dayTotals, lastDays, latest, totalFor } from '../domain/summary';
import { amountOf } from '../domain/totals';
import { useRecords } from '../hooks/useRecords';
import type { BusinessRecord } from '../types/record';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const formatDate = (date: string) => dateFormat.format(new Date(`${date}T00:00:00Z`));

const labels: Record<BusinessRecord['type'], string> = { sale: 'Vente', purchase: 'Achat', expense: 'Dépense' };

function detail(record: BusinessRecord) {
  if (record.type === 'expense') return record.category || record.description || '';
  return record.items.map((item) => `${item.quantity} ${item.category}`).join(', ');
}

export function Home() {
  const { records, status, reload } = useRecords();
  const date = today();
  const totals = dayTotals(records, date);
  const week = lastDays(date).map((day) => ({ date: day, total: totalFor(records, 'sale', day) }));

  return (
    <>
      <h1 tabIndex={-1} className="text-2xl font-bold">Accueil</h1>
      <p className="text-muted first-letter:uppercase">{formatDate(date)}</p>

      {status === 'loading' && <p role="status" className="mt-6 text-muted">Chargement…</p>}

      {status === 'error' && (
        <div role="alert" className="mt-6 rounded-2xl bg-surface p-4">
          <p className="text-error">Impossible de lire les données de cet appareil.</p>
          <button type="button" onClick={reload} className="pressable mt-3 min-h-12 rounded-lg border border-field px-4 font-semibold">
            Réessayer
          </button>
        </div>
      )}

      {status === 'ready' && (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="col-span-2 rounded-2xl bg-action p-4 text-white">
              <dt>Ventes du jour</dt>
              <dd className="text-4xl font-bold break-words">{money(totals.sales)}</dd>
            </div>
            {([['Marchandises du jour', totals.goods], ['Dépenses du jour', totals.expenses]] as const).map(([label, total]) => (
              <div key={label} className="rounded-2xl bg-surface p-4">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="text-xl font-bold break-words">{money(total)}</dd>
              </div>
            ))}
          </dl>

          <WeekChart days={week} />

          <section aria-labelledby="latest" className="mt-6">
            <h2 id="latest" className="text-xl font-bold">Dernières opérations</h2>
            {records.length === 0 ? (
              <div className="mt-3 rounded-2xl bg-surface p-4">
                <p className="text-muted">Aucune opération pour le moment.</p>
                <Link to="/vente" className="pressable mt-3 inline-flex min-h-14 items-center rounded-lg bg-action px-6 font-semibold text-white">
                  Nouvelle vente
                </Link>
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-selected rounded-2xl bg-surface px-4">
                {latest(records).map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{labels[record.type]}</p>
                      <p className="truncate text-sm text-muted">{detail(record)}</p>
                      <p className="text-sm text-muted">{formatDate(record.date)}</p>
                    </div>
                    <p className="shrink-0 font-bold">{money(amountOf(record))}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
