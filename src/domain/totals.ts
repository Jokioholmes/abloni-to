import type { BusinessRecord } from '../types/record';

// Les totaux acceptent des données abîmées : une ligne illisible compte pour zéro
// au lieu de fausser tout le bilan.
const toNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const toList = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? value : []);

export const sum = (values: unknown[]): number =>
  values.reduce<number>((total, value) => total + toNumber(value), 0);

export const itemsTotal = (record: { items?: unknown }): number =>
  sum(toList(record.items).map((item) => toNumber(item?.quantity) * toNumber(item?.price)));

export const feesTotal = (record: { fees?: unknown }): number =>
  sum(toList(record.fees).map((fee) => fee?.amount));

export function amountOf(record: BusinessRecord): number {
  if (record.type === 'sale') return itemsTotal(record);
  if (record.type === 'purchase') return itemsTotal(record) + feesTotal(record);
  return toNumber(record.amount);
}
