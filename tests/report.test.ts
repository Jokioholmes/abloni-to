import { describe, expect, it } from 'vitest';
import { report } from '../src/domain/report';
import type { BusinessRecord } from '../src/types/record';

const records: BusinessRecord[] = [
  { id: 's', type: 'sale', date: '2026-12-02', items: [{ category: 'Culottes', quantity: 2, price: 500 }, { category: 'T-shirts', quantity: 1, price: 2000 }] },
  { id: 'p', type: 'purchase', date: '2026-12-01', cash: 9000, items: [{ category: 'T-shirts', quantity: 1, price: 5000 }], fees: [{ name: 'Transport', amount: 1000 }] },
  { id: 'e', type: 'expense', date: '2026-11-30', amount: 300 },
];

describe('bilan', () => {
  it('compte chaque montant une seule fois sur la période', () => {
    expect(report(records, '2026-12-01', '2026-12-31')).toMatchObject({
      revenue: 3000, saleCount: 1, itemCount: 3, goods: 5000, purchaseCount: 1, expenses: 1000,
      categories: [['T-shirts', 2000], ['Culottes', 1000]],
    });
  });

  it('accepte des bornes vides et inclusives', () => {
    expect(report(records, '', '').expenses).toBe(1300);
    expect(report(records, '2026-11-30', '2026-11-30').expenses).toBe(300);
  });
});
