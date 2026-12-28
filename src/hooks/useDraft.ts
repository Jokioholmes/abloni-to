import { useEffect, useState } from 'react';

/** Saisie en cours conservée pour la session : un retour arrière involontaire ne la vide pas. */
export function useDraft<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = sessionStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initial();
    } catch {
      return initial();
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Sans stockage de session, la saisie reste utilisable.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
