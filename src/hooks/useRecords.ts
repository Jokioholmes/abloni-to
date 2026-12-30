import { useCallback, useEffect, useState } from 'react';
import { isValidRecord } from '../domain/validation';
import { getRecords } from '../services/db';
import type { BusinessRecord } from '../types/record';

export function useRecords() {
  const [records, setRecords] = useState<BusinessRecord[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const load = useCallback(() => {
    setStatus('loading');
    getRecords()
      .then((all) => {
        // Une ligne abîmée ne doit pas bloquer l'écran.
        setRecords(all.filter(isValidRecord));
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  useEffect(load, [load]);

  return { records, status, reload: load };
}
