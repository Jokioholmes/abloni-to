import { type FormEvent, useState } from 'react';
import { DateWarning } from '../components/ui/DateWarning';
import { Field } from '../components/ui/Field';
import { Toast } from '../components/ui/Toast';
import { today } from '../domain/dates';
import { money } from '../domain/money';
import { useExpense } from '../hooks/useExpense';
import type { Expense } from '../types/record';

export function NewExpense({ original }: { original?: Expense }) {
  const expense = useExpense(original);
  const { draft, errors } = expense;
  const [form, setForm] = useState<HTMLFormElement | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!(await expense.save())) {
      requestAnimationFrame(() => form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    }
  }

  return (
    <form ref={setForm} onSubmit={submit} noValidate className="grid gap-4">
      <h1 tabIndex={-1} className="text-2xl font-bold">{original ? 'Modifier la dépense' : 'Dépense'}</h1>

      <Field label="Montant (F CFA)" inputMode="numeric" value={draft.amount} error={errors.amount} onChange={(event) => expense.set({ amount: event.target.value.replace(/\D/g, '') })} />

      <div role="group" aria-label="Motifs courants" className="flex gap-2">
        {['Transport', 'Repas'].map((name) => (
          <button key={name} type="button" aria-pressed={draft.category === name} onClick={() => expense.set({ category: name })} className="pressable min-h-12 rounded-lg border border-field bg-surface px-4 font-semibold aria-pressed:border-action aria-pressed:bg-selected aria-pressed:text-action">
            {name}
          </button>
        ))}
      </div>

      <Field label="Motif" value={draft.category} error={errors.category} onChange={(event) => expense.set({ category: event.target.value })} />
      <Field label="Note (facultatif)" value={draft.description} onChange={(event) => expense.set({ description: event.target.value })} />
      <Field label="Date" type="date" max={today()} value={expense.date} error={errors.date} onChange={(event) => expense.setDate(event.target.value)} />
      <DateWarning date={expense.date} />

      <div>
        <Toast notice={expense.notice} onUndo={expense.undo} />
        <button type="submit" disabled={expense.saving} className="pressable h-14 w-full rounded-lg bg-action font-semibold text-white disabled:bg-selected disabled:text-muted">
          {expense.saving ? 'Enregistrement…' : draft.amount ? `Enregistrer ${money(Number(draft.amount))}` : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}
