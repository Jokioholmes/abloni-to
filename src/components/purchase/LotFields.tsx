import { categories } from '../../data/categories';
import type { LotDraft } from '../../domain/purchase';
import { Field } from '../ui/Field';

interface Props {
  lot: LotDraft;
  number: number;
  errors: Record<string, string>;
  onChange: (patch: Partial<LotDraft>) => void;
  onRemove: () => void;
}

const digits = (value: string) => value.replace(/\D/g, '');

export function LotFields({ lot, number, errors, onChange, onRemove }: Props) {
  return (
    <fieldset className="grid grid-cols-2 gap-3 rounded-2xl bg-surface p-4">
      <legend className="sr-only">Marchandise {number}</legend>
      <label className="col-span-2 text-sm text-muted">
        Article
        <select value={lot.category} onChange={(event) => onChange({ category: event.target.value })} className="mt-1 h-12 w-full rounded-lg border border-field bg-surface px-3 text-base text-ink">
          {[...new Set<string>([...categories, lot.category])].map((category) => <option key={category}>{category}</option>)}
        </select>
      </label>
      <Field label="Nombre de lots" inputMode="numeric" value={lot.quantity} error={errors[`${lot.key}.quantity`]} onChange={(event) => onChange({ quantity: digits(event.target.value) })} />
      <Field label="Prix d’un lot (F CFA)" inputMode="numeric" value={lot.price} error={errors[`${lot.key}.price`]} onChange={(event) => onChange({ price: digits(event.target.value) })} />
      <Field label="Nom du lot (facultatif)" value={lot.name} onChange={(event) => onChange({ name: event.target.value })} />
      <Field label="Articles par lot (facultatif)" inputMode="numeric" value={lot.units} error={errors[`${lot.key}.units`]} onChange={(event) => onChange({ units: digits(event.target.value) })} />
      <button type="button" onClick={onRemove} className="col-span-2 min-h-12 text-error">
        Retirer la marchandise {number}
      </button>
    </fieldset>
  );
}
