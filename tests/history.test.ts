import { describe, expect, it } from 'vitest';
import { purchaseDraft } from '../src/domain/drafts';
import { filterRecords } from '../src/domain/history';
import { toPurchase } from '../src/domain/purchase';
import type { BusinessRecord, Purchase } from '../src/types/record';

const trip: Purchase = { id: 'p', type: 'purchase', date: '2026-12-02', cash: 9000, place: 'Marché', description: '', items: [{ category: 'T-shirts', name: 'Lot A', quantity: 2, price: 3000, units: 10 }], fees: [{ name: 'Transport', amount: 500 }] };
const records: BusinessRecord[] = [{ id: 'e', type: 'expense', date: '2026-12-01', amount: 200, category: 'Repas' }, trip];

describe('historique', () => {
  it('filtre par type, texte sans accent et date', () => {
    const ids = (text: string, date = '') => filterRecords(records, { type: 'all', text, date }).map((record) => record.id);
    expect(ids('')).toEqual(['p', 'e']);
    expect(ids('marche')).toEqual(['p']);
    expect(ids('', '2026-12-01')).toEqual(['e']);
    expect(filterRecords(records, { type: 'sale', text: '', date: '' })).toEqual([]);
  });

  it('conserve tous les champs d’un achat modifié', () => {
    const { createdAt: _ignored, ...again } = toPurchase(purchaseDraft(trip), trip.id, trip.date);
    expect(again).toEqual(trip);
  });
});
