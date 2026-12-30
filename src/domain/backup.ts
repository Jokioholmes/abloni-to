import type { BusinessRecord } from '../types/record';
import { typeLabels } from './history';
import { amountOf } from './totals';
import { isValidRecord } from './validation';

// Format identique à la première version : les anciennes sauvegardes restent lisibles.
export const toJson = (records: BusinessRecord[]): string =>
  JSON.stringify({ app: 'ABLONI-To', version: 1, records }, null, 2);

export function parseBackup(text: string): BusinessRecord[] {
  const invalid = new Error('Ce fichier n’est pas une sauvegarde ABLONI-To valide.');
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw invalid;
  }
  const { app, version, records } = (data ?? {}) as Record<string, unknown>;
  if (app !== 'ABLONI-To' || version !== 1 || !Array.isArray(records) || !records.every(isValidRecord)) throw invalid;
  return records;
}

// Un tableur exécute une cellule qui commence par = + - ou @ : l'apostrophe l'en empêche.
const cell = (value: unknown): string => {
  const text = String(value ?? '');
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

export function toCsv(records: BusinessRecord[]): string {
  const rows = records.map((record) => [
    record.date,
    typeLabels[record.type],
    record.type === 'sale' ? record.items.map((item) => item.category).join(', ')
      : record.type === 'purchase' ? record.place : record.category,
    amountOf(record),
  ]);
  // Le BOM permet à Excel d'afficher les accents.
  return '\ufeff' + [['Date', 'Type', 'Description', 'Montant FCFA'], ...rows].map((row) => row.map(cell).join(';')).join('\r\n');
}
