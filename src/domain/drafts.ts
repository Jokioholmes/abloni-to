import type { Expense, Purchase } from '../types/record';
import type { ExpenseDraft } from './expense';
import { newId } from './id';
import type { PurchaseDraft } from './purchase';

export const expenseDraft = (record: Expense): ExpenseDraft => ({
  amount: String(record.amount),
  category: record.category ?? '',
  description: record.description ?? '',
});

export const purchaseDraft = (record: Purchase): PurchaseDraft => ({
  cash: String(record.cash),
  place: record.place ?? '',
  description: record.description ?? '',
  lots: record.items.map((item) => ({
    key: newId(),
    category: item.category,
    name: item.name ?? '',
    quantity: String(item.quantity),
    price: String(item.price),
    units: item.units ? String(item.units) : '',
  })),
  fees: (record.fees ?? []).map((fee) => ({ key: newId(), name: fee.name, amount: String(fee.amount) })),
});
