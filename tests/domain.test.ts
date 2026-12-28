import { describe, expect, it } from 'vitest';
import { today } from '../src/domain/dates';
import { amountOf, feesTotal, itemsTotal, sum } from '../src/domain/totals';
import { isValidRecord } from '../src/domain/validation';
import type { Expense, Purchase, Sale } from '../src/types/record';

const sale: Sale = { id: 'a', type: 'sale', date: '2026-12-01', items: [{ category: 'Culottes', quantity: 2, price: 500 }] };
const purchase: Purchase = {
  id: 'b',
  type: 'purchase',
  date: '2026-12-01',
  cash: 35000,
  items: [{ category: 'T-shirts', quantity: 1, price: 5000 }],
  fees: [{ name: 'Transport', amount: 2000 }],
};
const expense: Expense = { id: 'c', type: 'expense', date: '2026-12-01', amount: 1500 };
const item = sale.items[0];

describe('validation', () => {
  it('accepte les enregistrements valides', () => {
    for (const record of [sale, purchase, expense, { ...purchase, fees: undefined }]) {
      expect(isValidRecord(record)).toBe(true);
    }
  });

  it.each([
    null,
    { ...sale, id: '' },
    { ...sale, type: 'autre' },
    { ...sale, date: '01/12/2026' },
    { ...sale, items: [] },
    { ...sale, items: 'abc' },
    { ...sale, items: [{ ...item, category: '' }] },
    { ...sale, items: [{ ...item, quantity: 0 }] },
    { ...sale, items: [{ ...item, quantity: 1.5 }] },
    { ...sale, items: [{ ...item, price: -5 }] },
    { ...purchase, cash: undefined },
    { ...purchase, cash: -1 },
    { ...purchase, fees: 'x' },
    { ...purchase, fees: [{ name: 'Transport', amount: -1 }] },
    { ...expense, amount: 'abc' },
    { ...expense, amount: -100 },
  ])('rejette %j', (record) => {
    expect(isValidRecord(record)).toBe(false);
  });
});

describe('totaux', () => {
  it('calcule le montant de chaque type', () => {
    expect(amountOf(sale)).toBe(1000);
    expect(amountOf(purchase)).toBe(7000);
    expect(amountOf(expense)).toBe(1500);
  });

  it('ignore les données corrompues', () => {
    expect(itemsTotal({ items: 'abc' })).toBe(0);
    expect(itemsTotal({ items: [{ quantity: 1, price: 'abc' }] })).toBe(0);
    expect(feesTotal({ fees: 'x' })).toBe(0);
    expect(sum([100, 'abc', NaN, undefined, 50])).toBe(150);
  });
});

describe('dates', () => {
  it('utilise le jour de Lomé', () => {
    expect(today(new Date('2026-12-31T23:30:00Z'))).toBe('2026-12-31');
  });
});

describe('cas métier', () => {
  it('additionne une vente à plusieurs lignes', () => {
    const items = [
      { quantity: 1, price: 100 },
      { quantity: 1, price: 500 },
      { quantity: 2, price: 300 },
    ];
    expect(itemsTotal({ items })).toBe(1200);
  });

  it('compte les frais d’un ravitaillement une seule fois', () => {
    const trip: Purchase = {
      ...purchase,
      items: [
        { category: 'T-shirts', quantity: 1, price: 5000 },
        { category: 'Culottes', quantity: 2, price: 5000 },
        { category: 'Pantalons', quantity: 1, price: 8000 },
        { category: 'Grandes jupes', quantity: 1, price: 4000 },
      ],
      fees: [
        { name: 'Transport', amount: 2000 },
        { name: 'Repas', amount: 1000 },
      ],
    };
    expect(itemsTotal(trip)).toBe(27000);
    expect(feesTotal(trip)).toBe(3000);
    expect(amountOf(trip)).toBe(30000);
    expect(trip.cash - amountOf(trip)).toBe(5000);
  });
});
