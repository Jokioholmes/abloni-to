import { useCallback, useEffect, useState } from 'react';
import { type Cart, hasValidPrice, lastPrices, toItems } from '../domain/cart';
import { today } from '../domain/dates';
import { itemsTotal } from '../domain/totals';
import { deleteRecord, getRecords, saveRecord } from '../services/db';

export interface Notice {
  message: string;
  undoId?: string;
}

const DRAFT = 'abloni-to:vente';

// Brouillon : un retour arrière involontaire ne doit pas vider le panier.
function readDraft(): Cart {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

const newId = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export function useSale() {
  const [cart, setCart] = useState<Cart>(readDraft);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [date, setDate] = useState(today);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    getRecords()
      .then((records) => setPrices(lastPrices(records)))
      .catch(() => setNotice({ message: 'Impossible de lire les données de cet appareil.' }));
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify(cart));
    } catch {
      // Sans stockage de session, la vente reste utilisable.
    }
  }, [cart]);

  const changeQuantity = useCallback(
    (category: string, step: 1 | -1) => {
      // Le message reste jusqu'à la vente suivante : « Annuler » n'est pas chronométré.
      setNotice(null);
      setCart((current) => {
        const line = current[category];
        const quantity = (line?.quantity ?? 0) + step;
        const next = { ...current };
        if (quantity < 1) delete next[category];
        else next[category] = { quantity, price: line?.price ?? String(prices[category] ?? '') };
        return next;
      });
    },
    [prices],
  );

  const changePrice = useCallback(
    (category: string, price: string) =>
      setCart((current) => {
        const line = current[category];
        return line ? { ...current, [category]: { ...line, price: price.replace(/\D/g, '') } } : current;
      }),
    [],
  );

  const lines = Object.values(cart).filter((line) => line !== undefined);
  const items = toItems(cart);
  const ready = lines.length > 0 && lines.every(hasValidPrice) && date !== '' && date <= today();

  async function save() {
    if (!ready || saving) return;
    setSaving(true);
    const id = newId();
    try {
      await saveRecord({ id, type: 'sale', date, createdAt: new Date().toISOString(), items });
      setPrices((current) => ({ ...current, ...Object.fromEntries(items.map((item) => [item.category, item.price])) }));
      setCart({});
      setDate(today());
      setNotice({ message: 'Vente enregistrée.', undoId: id });
    } catch {
      setNotice({ message: 'Vente non enregistrée. Vos articles sont conservés, réessayez.' });
    } finally {
      setSaving(false);
    }
  }

  async function undo(id: string) {
    try {
      await deleteRecord(id);
      setNotice({ message: 'Vente annulée.' });
    } catch {
      setNotice({ message: 'Annulation impossible. La vente est toujours enregistrée.' });
    }
  }

  return {
    cart, prices, date, setDate, saving, notice, ready, items,
    total: itemsTotal({ items }),
    changeQuantity, changePrice, save, undo,
  };
}
