import { useState } from 'react';
import { categories } from '../data/categories';
import { today } from '../domain/dates';
import { newId } from '../domain/id';
import { type FeeDraft, type LotDraft, type PurchaseDraft, draftSpent, purchaseErrors, toPurchase } from '../domain/purchase';
import { deleteRecord, saveRecord } from '../services/db';
import { useDraft } from './useDraft';
import type { Notice } from './useSale';

const newLot = (): LotDraft => ({ key: newId(), category: categories[0], name: '', quantity: '1', price: '', units: '' });
const empty = (): PurchaseDraft => ({ cash: '', place: '', description: '', lots: [newLot()], fees: [] });

export function usePurchase() {
  const [draft, setDraft] = useDraft('abloni-to:achat', empty);
  const [date, setDate] = useState(today);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Les erreurs n'apparaissent qu'après une tentative d'enregistrement.
  const errors = submitted ? purchaseErrors(draft) : {};
  if (submitted && (!date || date > today())) errors.date = 'Choisissez aujourd’hui ou une date passée.';

  const update = (change: (current: PurchaseDraft) => PurchaseDraft) => {
    setNotice(null);
    setDraft(change);
  };

  async function save(): Promise<boolean> {
    setSubmitted(true);
    if (saving || Object.keys(purchaseErrors(draft)).length || !date || date > today()) return false;
    setSaving(true);
    const id = newId();
    try {
      await saveRecord(toPurchase(draft, id, date));
      setDraft(empty());
      setDate(today());
      setSubmitted(false);
      setNotice({ message: 'Achat enregistré.', undoId: id });
    } catch {
      setNotice({ message: 'Achat non enregistré. Votre saisie est conservée.' });
    } finally {
      setSaving(false);
    }
    return true;
  }

  async function undo(id: string) {
    try {
      await deleteRecord(id);
      setNotice({ message: 'Achat annulé.' });
    } catch {
      setNotice({ message: 'Annulation impossible. L’achat est toujours enregistré.' });
    }
  }

  return {
    draft, date, setDate, errors, saving, notice, save, undo,
    spent: draftSpent(draft),
    set: (patch: Partial<PurchaseDraft>) => update((current) => ({ ...current, ...patch })),
    addLot: () => update((current) => ({ ...current, lots: [...current.lots, newLot()] })),
    changeLot: (key: string, patch: Partial<LotDraft>) =>
      update((current) => ({ ...current, lots: current.lots.map((lot) => (lot.key === key ? { ...lot, ...patch } : lot)) })),
    removeLot: (key: string) => update((current) => ({ ...current, lots: current.lots.filter((lot) => lot.key !== key) })),
    addFee: (name: string) => update((current) => ({ ...current, fees: [...current.fees, { key: newId(), name, amount: '' }] })),
    changeFee: (key: string, patch: Partial<FeeDraft>) =>
      update((current) => ({ ...current, fees: current.fees.map((fee) => (fee.key === key ? { ...fee, ...patch } : fee)) })),
    removeFee: (key: string) => update((current) => ({ ...current, fees: current.fees.filter((fee) => fee.key !== key) })),
  };
}
