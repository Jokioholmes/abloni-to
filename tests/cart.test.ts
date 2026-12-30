import { describe, expect, it } from 'vitest';
import { hasValidPrice, lastPrices, toItems } from '../src/domain/cart';

describe('panier', () => {
  it('refuse un prix vide mais accepte zéro', () => {
    expect(hasValidPrice({ quantity: 1, price: '' })).toBe(false);
    expect(hasValidPrice({ quantity: 1, price: '0' })).toBe(true);
  });

  it('transforme le panier en lignes de vente', () => {
    expect(toItems({ Culottes: { quantity: 2, price: '500' } })).toEqual([{ category: 'Culottes', quantity: 2, price: 500 }]);
  });

  it('retient le prix de la vente la plus récente', () => {
    const sale = (date: string, price: number) => ({ type: 'sale', date, items: [{ category: 'Culottes', quantity: 1, price }] });
    expect(lastPrices([sale('2026-12-01', 500), sale('2026-12-03', 700)])).toEqual({ Culottes: 700 });
  });
});
