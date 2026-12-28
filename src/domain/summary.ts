import type { BusinessRecord } from '../types/record';
import { amountOf, sum } from './totals';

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

export const latest = (records: BusinessRecord[], count = 5): BusinessRecord[] =>
  [...records]
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    .slice(0, count);
