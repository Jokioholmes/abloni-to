import type { BusinessRecord } from '../types/record';

type Unknown = Record<string, unknown>;

const isObject = (value: unknown): value is Unknown => typeof value === 'object' && value !== null;

const isAmount = (value: unknown): boolean =>
  value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0;

const isWholeFrom = (value: unknown, minimum: number): boolean =>
  Number.isSafeInteger(Number(value)) && Number(value) >= minimum;

const isItem = (item: unknown): boolean =>
  isObject(item) &&
  typeof item.category === 'string' &&
  item.category.length > 0 &&
  isWholeFrom(item.quantity, 1) &&
  isWholeFrom(item.price, 0);

const isFee = (fee: unknown): boolean =>
  isObject(fee) && typeof fee.name === 'string' && isAmount(fee.amount);

export function isValidRecord(record: unknown): record is BusinessRecord {
  if (!isObject(record) || !record.id) return false;
  if (typeof record.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(record.date)) return false;

  if (record.type === 'expense') return isAmount(record.amount);
  if (record.type !== 'sale' && record.type !== 'purchase') return false;
  if (!Array.isArray(record.items) || !record.items.length || !record.items.every(isItem)) return false;
  if (record.type === 'sale') return true;

  if (!isAmount(record.cash)) return false;
  return record.fees === undefined || (Array.isArray(record.fees) && record.fees.every(isFee));
}
