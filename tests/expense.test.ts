import { describe, expect, it } from 'vitest';
import { expenseErrors, toExpense } from '../src/domain/expense';
import { isValidRecord } from '../src/domain/validation';

describe('dépense', () => {
  it('produit un enregistrement valide', () => {
    const draft = { amount: '800', category: ' Transport ', description: '' };
    expect(expenseErrors(draft)).toEqual({});
    const expense = toExpense(draft, 'id', '2026-12-01');
    expect(isValidRecord(expense)).toBe(true);
    expect(expense.category).toBe('Transport');
  });

  it('exige un montant et un motif', () => {
    expect(Object.keys(expenseErrors({ amount: '', category: ' ', description: '' }))).toEqual(['amount', 'category']);
  });
});
