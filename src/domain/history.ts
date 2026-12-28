import type { BusinessRecord } from '../types/record';
import { latest } from './summary';

export const typeLabels: Record<BusinessRecord['type'], string> = { sale: 'Vente', purchase: 'Achat', expense: 'Dépense' };
export const editPaths: Record<BusinessRecord['type'], string> = { sale: 'vente', purchase: 'achat', expense: 'depense' };

export function describe(record: BusinessRecord): string {
  if (record.type === 'expense') return record.category || record.description || '';
  return record.items.map((item) => `${item.quantity} ${item.category}`).join(', ');
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function searchable(record: BusinessRecord): string {
  const extra = record.type === 'expense' ? [record.category]
    : [...record.items.flatMap((item) => [item.category, item.name]), record.type === 'purchase' ? record.place : ''];
  return plain([typeLabels[record.type], record.description, ...extra].join(' '));
}

export interface Filters { type: BusinessRecord['type'] | 'all'; text: string; date: string }

export const filterRecords = (records: BusinessRecord[], { type, text, date }: Filters): BusinessRecord[] =>
  latest(records, records.length).filter(
    (record) =>
      (type === 'all' || record.type === type) &&
      (!date || record.date === date) &&
      searchable(record).includes(plain(text.trim())),
  );
