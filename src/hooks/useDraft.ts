import { useEffect, useState } from 'react';

/** Saisie en cours conservée pour la session : un retour arrière involontaire ne la vide pas. */
export function useDraft<T>(key: string | null, initial: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = key ? sessionStorage.getItem(key) : null;
      return stored ? (JSON.parse(stored) as T) : initial();
    } catch {
      return initial();
    }
  });

  useEffect(() => {
    try {
      if (key) sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Sans stockage de session, la saisie reste utilisable.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
