import type { BusinessRecord } from '../types/record';
import { amountOf, feesTotal, itemsTotal, sum } from './totals';

/** Les `count` derniers jours jusqu'à `end` inclus, au format AAAA-MM-JJ. */
export function lastDays(end: string, count = 7): string[] {
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(`${end}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() - (count - 1 - index));
    return day.toISOString().slice(0, 10);
  });
}

export const totalFor = (records: BusinessRecord[], type: BusinessRecord['type'], date: string): number =>
  sum(records.filter((record) => record.type === type && record.date === date).map(amountOf));

/** Les frais de ravitaillement sont des dépenses ; les achats ne comptent que les marchandises. */
export function dayTotals(records: BusinessRecord[], date: string) {
  const day = records.filter((record) => record.date === date);
  const purchases = day.filter((record) => record.type === 'purchase');
  return {
    sales: totalFor(day, 'sale', date),
    goods: sum(purchases.map(itemsTotal)),
    expenses: totalFor(day, 'expense', date) + sum(purchases.map(feesTotal)),
  };
}

export const latest = (records: BusinessRecord[], count = 5): BusinessRecord[] =>
  [...records]
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    .slice(0, count);
