import { useCallback, useEffect, useState } from 'react';
import { type Cart, hasValidPrice, lastPrices, toItems } from '../domain/cart';
import { today } from '../domain/dates';
import { itemsTotal } from '../domain/totals';
import { deleteRecord, getRecords, saveRecord } from '../services/db';

export interface Notice {
  message: string;
  undoId?: string;
}

const newId = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export function useSale() {
  const [cart, setCart] = useState<Cart>({});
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
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  const changeQuantity = useCallback(
    (category: string, step: 1 | -1) =>
      setCart((current) => {
        const line = current[category];
        const quantity = (line?.quantity ?? 0) + step;
        const next = { ...current };
        if (quantity < 1) delete next[category];
        else next[category] = { quantity, price: line?.price ?? String(prices[category] ?? '') };
        return next;
      }),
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
  const ready = lines.length > 0 && lines.every(hasValidPrice) && date !== '';

  async function save() {
    if (!ready || saving) return;
    setSaving(true);
    const id = newId();
    try {
      await saveRecord({ id, type: 'sale', date, createdAt: new Date().toISOString(), items });
      setPrices((current) => ({ ...current, ...Object.fromEntries(items.map((item) => [item.category, item.price])) }));
      setCart({});
      setNotice({ message: 'Vente enregistrée.', undoId: id });
    } catch {
      setNotice({ message: 'Vente non enregistrée. Libérez de l’espace puis réessayez.' });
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
