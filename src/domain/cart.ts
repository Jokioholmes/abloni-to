import type { Item } from '../types/record';

/** Prix gardé en texte tant que la saisie est en cours : un champ vide n'est pas un prix de 0. */
export interface CartLine {
  quantity: number;
  price: string;
}

export type Cart = Partial<Record<string, CartLine>>;

export const hasValidPrice = (line: CartLine): boolean =>
  /^\d+$/.test(line.price) && Number.isSafeInteger(Number(line.price) * line.quantity);

export const toItems = (cart: Cart): Item[] =>
  Object.entries(cart).flatMap(([category, line]) =>
    line ? [{ category, quantity: line.quantity, price: Number(line.price) }] : [],
  );

/** Dernier prix saisi par article. Les opérations sont triées ici de la plus récente à la plus ancienne. */
export function lastPrices(records: { type: string; date: string; createdAt?: string; items?: Item[] }[]) {
  const prices: Record<string, number> = {};
  const sales = records
    .filter((record) => record.type === 'sale')
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
  for (const sale of sales) {
    for (const item of sale.items ?? []) prices[item.category] ??= item.price;
  }
  return prices;
}
