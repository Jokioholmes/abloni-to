import { describe, expect, it } from 'vitest';
import { lastDays, latest, totalFor } from '../src/domain/summary';
import type { BusinessRecord } from '../src/types/record';

const expense = (id: string, date: string, amount: number): BusinessRecord => ({ id, type: 'expense', date, amount });

describe('résumé', () => {
  it('passe d’un mois et d’une année à l’autre', () => {
    expect(lastDays('2027-01-02', 4)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
  });

  it('additionne un type sur un seul jour', () => {
    const records = [expense('a', '2026-12-01', 500), expense('b', '2026-12-01', 200), expense('c', '2026-12-02', 900)];
    expect(totalFor(records, 'expense', '2026-12-01')).toBe(700);
    expect(totalFor(records, 'sale', '2026-12-01')).toBe(0);
  });

  it('classe les opérations de la plus récente à la plus ancienne', () => {
    const records = [expense('a', '2026-12-01', 1), expense('b', '2026-12-03', 1), expense('c', '2026-12-02', 1)];
    expect(latest(records, 2).map((record) => record.id)).toEqual(['b', 'c']);
  });
});
