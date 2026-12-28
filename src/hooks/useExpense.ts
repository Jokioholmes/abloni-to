import { useState } from 'react';
import { useNavigate } from 'react-router';
import { expenseDraft } from '../domain/drafts';
import { today } from '../domain/dates';
import { type ExpenseDraft, expenseErrors, toExpense } from '../domain/expense';
import { newId } from '../domain/id';
import { deleteRecord, saveRecord } from '../services/db';
import type { Expense } from '../types/record';
import { useDraft } from './useDraft';
import type { Notice } from './useSale';

const empty = (): ExpenseDraft => ({ amount: '', category: '', description: '' });

export function useExpense(original?: Expense) {
  const navigate = useNavigate();
  const [draft, setDraft] = useDraft(original ? null : 'abloni-to:depense', original ? () => expenseDraft(original) : empty);
  const [date, setDate] = useState(original?.date ?? today);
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
    const id = original?.id ?? newId();
    try {
      const record = toExpense(draft, id, date);
      await saveRecord(original ? { ...original, ...record, createdAt: original.createdAt } : record);
      if (original) {
        navigate('/historique', { replace: true, state: { message: 'Dépense modifiée.' } });
        return true;
      }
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
