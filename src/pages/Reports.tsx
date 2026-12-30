import { useState } from 'react';
import { Field } from '../components/ui/Field';
import { formatDate, today } from '../domain/dates';
import { money } from '../domain/money';
import { report } from '../domain/report';
import { lastDays } from '../domain/summary';
import { useRecords } from '../hooks/useRecords';
import { android } from '../services/android';

const periods = () => {
  const end = today();
  return [
    { label: 'Aujourd’hui', from: end, to: end },
    { label: '7 jours', from: lastDays(end)[0], to: end },
    { label: 'Ce mois', from: `${end.slice(0, 7)}-01`, to: end },
  ];
};

export function Reports() {
  const { records, status, reload } = useRecords();
  const [range, setRange] = useState(() => periods()[2]);
  const data = report(records, range.from, range.to);
  const inverted = Boolean(range.from && range.to && range.from > range.to);
  const largest = data.categories[0]?.[1] || 1;

  const stats = [
    ['Ventes', money(data.revenue), `${data.saleCount} vente(s)`],
    ['Articles vendus', String(data.itemCount), 'sur la période'],
    ['Marchandises achetées', money(data.goods), `${data.purchaseCount} ravitaillement(s)`],
    ['Dépenses et frais', money(data.expenses), 'frais de ravitaillement inclus'],
  ];

  return (
    <>
      <h1 tabIndex={-1} className="text-2xl font-bold">Bilans</h1>
      {(range.from || range.to) && (
        <p className="text-muted">
          {range.from && `Du ${formatDate(range.from)} `}
          {range.to && `au ${formatDate(range.to)}`}
        </p>
      )}

      <div className="print:hidden">
        <div role="group" aria-label="Période" className="mt-4 flex flex-wrap gap-2">
          {periods().map((period) => (
            <button key={period.label} type="button" aria-pressed={range.from === period.from && range.to === period.to} onClick={() => setRange(period)} className="pressable min-h-12 rounded-lg border border-field bg-surface px-4 aria-pressed:border-action aria-pressed:bg-selected aria-pressed:font-semibold aria-pressed:text-action">
              {period.label}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Du" type="date" value={range.from} onChange={(event) => setRange({ ...range, label: '', from: event.target.value })} />
          <Field label="Au" type="date" value={range.to} error={inverted ? 'Avant la date de début.' : undefined} onChange={(event) => setRange({ ...range, label: '', to: event.target.value })} />
        </div>
      </div>

      {status === 'loading' && <p role="status" className="mt-6 text-muted">Chargement…</p>}
      {status === 'error' && (
        <div role="alert" className="mt-6">
          <p className="text-error">Impossible de lire les données.</p>
          <button type="button" onClick={reload} className="min-h-12 font-semibold underline">Réessayer</button>
        </div>
      )}

      {status === 'ready' && !inverted && (
        <>
          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {stats.map(([label, value, hint]) => (
              <div key={label} className="rounded-2xl bg-surface p-4">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="text-2xl font-bold break-words">{value}</dd>
                <dd className="text-sm text-muted">{hint}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="categories" className="mt-6 rounded-2xl bg-surface p-4">
            <h2 id="categories" className="text-xl font-bold">Ventes par article</h2>
            {!data.categories.length && <p className="mt-2 text-muted">Aucune vente sur cette période.</p>}
            <ul>
              {data.categories.map(([category, total]) => (
                <li key={category} className="mt-3">
                  <p className="flex justify-between gap-3"><span>{category}</span><strong>{money(total)}</strong></p>
                  <div aria-hidden="true" className="mt-1 h-2 rounded bg-selected print:hidden">
                    <div className="h-2 rounded bg-action" style={{ width: `${(total / largest) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <p className="mt-4 text-sm text-muted">
            Les ventes moins les achats ne donnent pas le bénéfice réel : il faudrait connaître le coût des articles vendus.
          </p>
          <button type="button" onClick={() => (android() ? android()?.print() : window.print())} className="pressable mt-4 min-h-12 rounded-lg border border-field bg-surface px-4 font-semibold print:hidden">
            Imprimer ou enregistrer en PDF
          </button>
        </>
      )}
    </>
  );
}
