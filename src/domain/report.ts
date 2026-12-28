import type { BusinessRecord } from '../types/record';
import { amountOf, feesTotal, itemsTotal, sum } from './totals';

export function report(records: BusinessRecord[], from: string, to: string) {
  const period = records.filter((record) => (!from || record.date >= from) && (!to || record.date <= to));
  const sales = period.filter((record) => record.type === 'sale');
  const purchases = period.filter((record) => record.type === 'purchase');
  const expenses = period.filter((record) => record.type === 'expense');
  const byCategory: Record<string, number> = {};
  for (const sale of sales) {
    for (const item of sale.items) byCategory[item.category] = (byCategory[item.category] ?? 0) + item.quantity * item.price;
  }

  return {
    revenue: sum(sales.map(amountOf)),
    saleCount: sales.length,
    itemCount: sum(sales.flatMap((sale) => sale.items.map((item) => item.quantity))),
    goods: sum(purchases.map(itemsTotal)),
    purchaseCount: purchases.length,
    expenses: sum(expenses.map(amountOf)) + sum(purchases.map(feesTotal)),
    categories: Object.entries(byCategory).sort(([, a], [, b]) => b - a),
  };
}
