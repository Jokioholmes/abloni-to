import type { Purchase } from '../types/record';
import { amountOf } from './totals';

// Les champs restent en texte pendant la saisie : un champ vide n'est pas un zéro.
export interface LotDraft { key: string; category: string; name: string; quantity: string; price: string; units: string }
export interface FeeDraft { key: string; name: string; amount: string }
export interface PurchaseDraft { cash: string; place: string; description: string; lots: LotDraft[]; fees: FeeDraft[] }

const isWhole = (text: string, minimum = 0): boolean =>
  /^\d+$/.test(text) && Number.isSafeInteger(Number(text)) && Number(text) >= minimum;

/** Erreurs indexées par champ : "cash", "<clé>.quantity", etc. */
export function purchaseErrors(draft: PurchaseDraft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!isWhole(draft.cash)) errors.cash = 'Saisissez l’argent emporté.';
  if (!draft.lots.length) errors.lots = 'Ajoutez au moins une marchandise.';
  for (const lot of draft.lots) {
    if (!isWhole(lot.quantity, 1)) errors[`${lot.key}.quantity`] = 'Au moins 1.';
    if (!isWhole(lot.price)) errors[`${lot.key}.price`] = 'Saisissez le prix.';
    if (lot.units && !isWhole(lot.units, 1)) errors[`${lot.key}.units`] = 'Au moins 1, ou laissez vide.';
  }
  for (const fee of draft.fees) {
    if (!fee.name.trim()) errors[`${fee.key}.name`] = 'Nommez ce frais.';
    if (!isWhole(fee.amount)) errors[`${fee.key}.amount`] = 'Saisissez le montant.';
  }
  return errors;
}

export function toPurchase(draft: PurchaseDraft, id: string, date: string): Purchase {
  return {
    id,
    type: 'purchase',
    date,
    createdAt: new Date().toISOString(),
    cash: Number(draft.cash),
    place: draft.place.trim(),
    description: draft.description.trim(),
    items: draft.lots.map((lot) => ({
      category: lot.category,
      name: lot.name.trim(),
      quantity: Number(lot.quantity),
      price: Number(lot.price),
      units: lot.units ? Number(lot.units) : null,
    })),
    fees: draft.fees.map((fee) => ({ name: fee.name.trim(), amount: Number(fee.amount) })),
  };
}

/** Total affiché en direct ; les champs incomplets comptent pour zéro. */
export const draftSpent = (draft: PurchaseDraft): number => amountOf(toPurchase(draft, '', ''));
