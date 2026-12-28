import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router';
import { Field } from '../components/ui/Field';
import { categories } from '../data/categories';
import { today } from '../domain/dates';
import { money } from '../domain/money';
import { itemsTotal } from '../domain/totals';
import { isValidRecord } from '../domain/validation';
import { saveRecord } from '../services/db';
import type { Sale } from '../types/record';

const digits = (value: string) => value.replace(/\D/g, '');

// Ligne par ligne, et non en tuiles : deux lignes d'un même article peuvent avoir des prix différents.
export function EditSale({ original }: { original: Sale }) {
  const navigate = useNavigate();
  const [date, setDate] = useState(original.date);
  const [lines, setLines] = useState(() =>
    original.items.map((item, key) => ({ key, item, quantity: String(item.quantity), price: String(item.price), category: item.category })),
  );
  const [error, setError] = useState('');

  const items = lines.map(({ item, category, quantity, price }) => ({
    ...item,
    category,
    quantity: Number(quantity),
    price: price === '' ? Number.NaN : Number(price),
  }));

  const change = (key: number, patch: Partial<(typeof lines)[number]>) =>
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const record: Sale = { ...original, date, items };
    if (!isValidRecord(record) || date > today()) {
      setError('Vérifiez la date, les quantités et les prix. Il faut au moins une ligne.');
      return;
    }
    try {
      await saveRecord(record);
      navigate('/historique', { replace: true, state: { message: 'Vente modifiée.' } });
    } catch {
      setError('Vente non enregistrée. Réessayez.');
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <h1 tabIndex={-1} className="text-2xl font-bold">Modifier la vente</h1>
      <Field label="Date" type="date" max={today()} value={date} onChange={(event) => setDate(event.target.value)} />

      {lines.map((line, index) => (
        <fieldset key={line.key} className="grid grid-cols-2 gap-3 rounded-2xl bg-surface p-4">
          <legend className="sr-only">Ligne {index + 1}</legend>
          <label className="col-span-2 text-sm text-muted">
            Article
            <select value={line.category} onChange={(event) => change(line.key, { category: event.target.value })} className="mt-1 h-12 w-full rounded-lg border border-field bg-surface px-3 text-base text-ink">
              {[...new Set<string>([...categories, line.category])].map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <Field label="Quantité" inputMode="numeric" value={line.quantity} onChange={(event) => change(line.key, { quantity: digits(event.target.value) })} />
          <Field label="Prix (F CFA)" inputMode="numeric" value={line.price} onChange={(event) => change(line.key, { price: digits(event.target.value) })} />
          <button type="button" onClick={() => setLines(lines.filter((other) => other.key !== line.key))} className="col-span-2 min-h-12 text-error">
            Retirer la ligne {index + 1}
          </button>
        </fieldset>
      ))}

      <button type="button" onClick={() => setLines([...lines, { key: Date.now(), item: { category: categories[0], quantity: 1, price: 0 }, category: categories[0], quantity: '1', price: '' }])} className="pressable min-h-12 rounded-lg border border-field bg-surface font-semibold">
        Ajouter une ligne
      </button>

      <p className="flex justify-between text-xl font-bold"><span>Total</span><span>{money(itemsTotal({ items }))}</span></p>
      {error && <p role="alert" className="text-error">{error}</p>}
      <button type="submit" className="pressable h-14 rounded-lg bg-action font-semibold text-white">Enregistrer les changements</button>
    </form>
  );
}
