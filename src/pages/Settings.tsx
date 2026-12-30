import { type ChangeEvent, useState } from 'react';
import { Toast } from '../components/ui/Toast';
import { parseBackup, toCsv, toJson } from '../domain/backup';
import { today } from '../domain/dates';
import { useRecords } from '../hooks/useRecords';
import type { Notice } from '../hooks/useSale';
import { getRecords, replaceRecords } from '../services/db';
import { download } from '../services/download';
import type { BusinessRecord } from '../types/record';

const button = 'pressable min-h-14 rounded-lg border border-field bg-surface px-4 font-semibold disabled:opacity-50';

export function Settings() {
  const { status } = useRecords();
  const [pending, setPending] = useState<{ records: BusinessRecord[]; current: number } | null>(null);
  const [previous, setPrevious] = useState<BusinessRecord[] | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);

  // Lit la base telle quelle : la copie ne doit écarter aucune ligne, même abîmée.
  async function exportFile(kind: 'json' | 'csv') {
    setError('');
    try {
      const records = await getRecords();
      if (kind === 'json') download(`abloni-sauvegarde-${today()}.json`, toJson(records), 'application/json');
      else download(`abloni-operations-${today()}.csv`, toCsv(records), 'text/csv;charset=utf-8');
      setNotice({ message: 'Fichier préparé. Vérifiez l’endroit où il est enregistré.' });
    } catch {
      setError('Export impossible. Réessayez.');
    }
  }

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setError('');
    setNotice(null);
    setPending(null);
    try {
      const records = parseBackup(await file.text());
      setPending({ records, current: (await getRecords()).length });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Lecture impossible.');
    }
    input.value = '';
  }

  async function restore() {
    if (!pending) return;
    try {
      const before = await getRecords();
      await replaceRecords(pending.records);
      setPrevious(before);
      setPending(null);
      setNotice({ message: 'Sauvegarde restaurée.', undoId: 'restore' });
    } catch {
      setError('Restauration impossible. Vos données n’ont pas changé.');
    }
  }

  async function undo() {
    if (!previous) return;
    try {
      await replaceRecords(previous);
      setPrevious(null);
      setNotice({ message: 'Restauration annulée.' });
    } catch {
      setError('Annulation impossible.');
    }
  }

  return (
    <div className="grid gap-4">
      <h1 tabIndex={-1} className="text-2xl font-bold">Réglages</h1>

      <section aria-labelledby="save" className="grid gap-3 rounded-2xl bg-surface p-4">
        <h2 id="save" className="text-xl font-bold">Sauvegarder</h2>
        <p className="text-muted">Vos données restent sur cet appareil. Gardez régulièrement une copie ailleurs.</p>
        <button type="button" disabled={status !== 'ready'} onClick={() => exportFile('json')} className="pressable min-h-14 rounded-lg bg-action px-4 font-semibold text-white disabled:opacity-50">
          Télécharger une sauvegarde
        </button>
        <button type="button" disabled={status !== 'ready'} onClick={() => exportFile('csv')} className={button}>
          Exporter en CSV (tableur)
        </button>
      </section>

      <section aria-labelledby="restore" className="grid gap-3 rounded-2xl bg-surface p-4">
        <h2 id="restore" className="text-xl font-bold">Restaurer</h2>
        <label className="text-sm text-muted">
          Fichier de sauvegarde (.json)
          <input type="file" accept="application/json,.json" onChange={choose} className="mt-1 block min-h-12 w-full text-base text-ink" />
        </label>
        {pending && (
          <div role="group" aria-label="Confirmer la restauration" className="grid gap-2 rounded-lg border-2 border-error p-3">
            <p>
              La sauvegarde contient <strong>{pending.records.length}</strong> opération(s). Elle remplacera les{' '}
              <strong>{pending.current}</strong> présentes sur cet appareil.
            </p>
            <button type="button" onClick={restore} className="pressable min-h-14 rounded-lg bg-error font-semibold text-white">Remplacer les données</button>
            <button type="button" onClick={() => setPending(null)} className="min-h-12">Garder les données actuelles</button>
          </div>
        )}
      </section>

      {error && <p role="alert" className="text-error">{error}</p>}
      <Toast notice={notice} onUndo={undo} />

      <p className="text-sm text-muted">
        Il n’y a pas encore de code PIN et les données ne sont pas chiffrées. Utilisez le verrouillage de votre téléphone.
      </p>
    </div>
  );
}
