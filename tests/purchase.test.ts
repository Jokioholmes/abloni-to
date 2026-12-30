import { describe, expect, it } from 'vitest';
import { type PurchaseDraft, draftSpent, purchaseErrors, toPurchase } from '../src/domain/purchase';
import { isValidRecord } from '../src/domain/validation';

const draft: PurchaseDraft = {
  cash: '35000',
  place: ' Grand marché ',
  description: '',
  lots: [{ key: 'a', category: 'T-shirts', name: '', quantity: '2', price: '5000', units: '' }],
  fees: [{ key: 'b', name: 'Transport', amount: '2000' }],
};

describe('achat', () => {
  it('produit un enregistrement valide', () => {
    const purchase = toPurchase(draft, 'id', '2026-12-01');
    expect(purchaseErrors(draft)).toEqual({});
    expect(isValidRecord(purchase)).toBe(true);
    expect(purchase.place).toBe('Grand marché');
    expect(draftSpent(draft)).toBe(12000);
  });

  it('signale chaque champ à corriger', () => {
    const errors = purchaseErrors({ ...draft, cash: '', lots: [{ ...draft.lots[0], quantity: '0', price: '' }], fees: [{ key: 'b', name: ' ', amount: '' }] });
    expect(Object.keys(errors).sort()).toEqual(['a.price', 'a.quantity', 'b.amount', 'b.name', 'cash']);
  });
});
