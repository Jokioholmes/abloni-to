import type { Expense } from '../types/record';

export interface ExpenseDraft {
  amount: string;
  category: string;
  description: string;
}

export function expenseErrors(draft: ExpenseDraft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!/^\d+$/.test(draft.amount) || !Number.isSafeInteger(Number(draft.amount))) errors.amount = 'Saisissez le montant.';
  if (!draft.category.trim()) errors.category = 'Indiquez le motif.';
  return errors;
}

export const toExpense = (draft: ExpenseDraft, id: string, date: string): Expense => ({
  id,
  type: 'expense',
  date,
  createdAt: new Date().toISOString(),
  amount: Number(draft.amount),
  category: draft.category.trim(),
  description: draft.description.trim(),
});
