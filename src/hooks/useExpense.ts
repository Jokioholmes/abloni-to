import { useState } from 'react';
import { today } from '../domain/dates';
import { type ExpenseDraft, expenseErrors, toExpense } from '../domain/expense';
import { newId } from '../domain/id';
import { deleteRecord, saveRecord } from '../services/db';
import { useDraft } from './useDraft';
import type { Notice } from './useSale';

const empty = (): ExpenseDraft => ({ amount: '', category: '', description: '' });

export function useExpense() {
  const [draft, setDraft] = useDraft('abloni-to:depense', empty);
  const [date, setDate] = useState(today);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const validDate = date !== '' && date <= today();
  const errors = submitted ? expenseErrors(draft) : {};
  if (submitted && !validDate) errors.date = 'Choisissez aujourd’hui ou une date passée.';

  function set(patch: Partial<ExpenseDraft>) {
    setNotice(null);
    setDraft((current) => ({ ...current, ...patch }));
  }

  async function save(): Promise<boolean> {
    setSubmitted(true);
    if (saving || !validDate || Object.keys(expenseErrors(draft)).length) return false;
    setSaving(true);
    const id = newId();
    try {
      await saveRecord(toExpense(draft, id, date));
      setDraft(empty());
      setDate(today());
      setSubmitted(false);
      setNotice({ message: 'Dépense enregistrée.', undoId: id });
    } catch {
      setNotice({ message: 'Dépense non enregistrée. Votre saisie est conservée.' });
    } finally {
      setSaving(false);
    }
    return true;
  }

  async function undo(id: string) {
    try {
      await deleteRecord(id);
      setNotice({ message: 'Dépense annulée.' });
    } catch {
      setNotice({ message: 'Annulation impossible. La dépense est toujours enregistrée.' });
    }
  }

  return { draft, date, setDate, errors, saving, notice, set, save, undo };
}
