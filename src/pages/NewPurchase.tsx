import { type FormEvent, useRef } from 'react';
import { LotFields } from '../components/purchase/LotFields';
import { DateWarning } from '../components/ui/DateWarning';
import { Field } from '../components/ui/Field';
import { Toast } from '../components/ui/Toast';
import { today } from '../domain/dates';
import { money } from '../domain/money';
import { usePurchase } from '../hooks/usePurchase';
import type { Purchase } from '../types/record';

const secondary = 'pressable min-h-12 rounded-lg border border-field bg-surface px-4 font-semibold';
const digits = (value: string) => value.replace(/\D/g, '');

export function NewPurchase({ original }: { original?: Purchase }) {
  const purchase = usePurchase(original);
  const { draft, errors } = purchase;
  const form = useRef<HTMLFormElement>(null);
  const remaining = Number(draft.cash) - purchase.spent;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!(await purchase.save())) {
      // Attend l'affichage des erreurs avant de viser le premier champ fautif.
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    }
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-6">
      <h1 tabIndex={-1} className="text-2xl font-bold">{original ? 'Modifier l’achat' : 'Ravitaillement'}</h1>

      <div className="grid gap-3">
        <Field label="Date" type="date" max={today()} value={purchase.date} error={errors.date} onChange={(event) => purchase.setDate(event.target.value)} />
        <DateWarning date={purchase.date} />
        <Field label="Argent emporté (F CFA)" inputMode="numeric" value={draft.cash} error={errors.cash} onChange={(event) => purchase.set({ cash: digits(event.target.value) })} />
        <Field label="Marché ou lieu (facultatif)" value={draft.place} onChange={(event) => purchase.set({ place: event.target.value })} />
      </div>

      <section aria-labelledby="lots" className="grid gap-3">
        <h2 id="lots" className="text-xl font-bold">Marchandises</h2>
        {draft.lots.map((lot, index) => (
          <LotFields key={lot.key} lot={lot} number={index + 1} errors={errors} onChange={(patch) => purchase.changeLot(lot.key, patch)} onRemove={() => purchase.removeLot(lot.key)} />
        ))}
        {errors.lots && <p role="alert" className="text-sm text-error">{errors.lots}</p>}
        <button type="button" onClick={purchase.addLot} className={secondary}>Ajouter une marchandise</button>
      </section>

      <section aria-labelledby="fees" className="grid gap-3">
        <h2 id="fees" className="text-xl font-bold">Frais</h2>
        {draft.fees.map((fee, index) => (
          <fieldset key={fee.key} className="grid grid-cols-2 gap-3 rounded-2xl bg-surface p-4">
            <legend className="sr-only">Frais {index + 1}</legend>
            <Field label="Motif" value={fee.name} error={errors[`${fee.key}.name`]} onChange={(event) => purchase.changeFee(fee.key, { name: event.target.value })} />
            <Field label="Montant (F CFA)" inputMode="numeric" value={fee.amount} error={errors[`${fee.key}.amount`]} onChange={(event) => purchase.changeFee(fee.key, { amount: digits(event.target.value) })} />
            <button type="button" onClick={() => purchase.removeFee(fee.key)} className="col-span-2 min-h-12 text-error">Retirer le frais {index + 1}</button>
          </fieldset>
        ))}
        <div className="flex flex-wrap gap-2">
          {['Transport', 'Repas', ''].map((name) => (
            <button key={name} type="button" onClick={() => purchase.addFee(name)} className={secondary}>
              + {name || 'Autre frais'}
            </button>
          ))}
        </div>
      </section>

      <Field label="Note (facultatif)" value={draft.description} onChange={(event) => purchase.set({ description: event.target.value })} />

      <div className="rounded-2xl bg-surface p-4">
        <Toast notice={purchase.notice} onUndo={purchase.undo} />
        <p className="flex justify-between gap-3"><span className="text-muted">Total dépensé</span><strong>{money(purchase.spent)}</strong></p>
        {draft.cash && (
          <p className={`flex justify-between gap-3 text-xl font-bold ${remaining < 0 ? 'text-error' : ''}`}>
            <span>{remaining < 0 ? 'Il manque' : 'Reste'}</span>
            <span>{money(Math.abs(remaining))}</span>
          </p>
        )}
        <button type="submit" disabled={purchase.saving} className="pressable mt-3 h-14 w-full rounded-lg bg-action font-semibold text-white disabled:bg-selected disabled:text-muted">
          {purchase.saving ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}
