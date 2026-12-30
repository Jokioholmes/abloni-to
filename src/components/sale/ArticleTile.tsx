import { useId, useRef, useState } from 'react';
import { type CartLine, hasValidPrice } from '../../domain/cart';
import { money } from '../../domain/money';

interface Props {
  category: string;
  line?: CartLine;
  lastPrice?: number;
  onQuantity: (category: string, step: 1 | -1) => void;
  onPrice: (category: string, price: string) => void;
}

export function ArticleTile({ category, line, lastPrice, onQuantity, onPrice }: Props) {
  const addButton = useRef<HTMLButtonElement>(null);
  const errorId = useId();
  // L'erreur attend que le champ soit quitté, jamais pendant la frappe.
  const [touched, setTouched] = useState(false);
  const invalid = touched && line !== undefined && !hasValidPrice(line);

  function remove() {
    // La dernière unité fait disparaître ce bouton : le focus revient sur la tuile.
    if (line?.quantity === 1) addButton.current?.focus();
    onQuantity(category, -1);
  }

  return (
    <li className={`flex flex-col rounded-2xl border-2 ${line ? 'border-action bg-selected' : 'border-transparent bg-surface'}`}>
      <button
        ref={addButton}
        type="button"
        aria-label={`Ajouter un article : ${category}`}
        onClick={() => onQuantity(category, 1)}
        className="pressable min-h-24 flex-1 p-3 text-left"
      >
        <span className="block font-semibold">{category}</span>
        <span className="mt-1 block text-sm text-muted">{lastPrice === undefined ? 'Prix à saisir' : money(lastPrice)}</span>
      </button>

      {line && (
        <div className="grid gap-2 px-3 pb-3">
          <div className="flex items-center justify-between">
            <button type="button" aria-label={`Retirer un article : ${category}`} onClick={remove} className="pressable size-12 rounded-lg border border-field bg-surface text-2xl">
              −
            </button>
            <output className="text-xl font-bold">{line.quantity}</output>
            <button type="button" aria-label={`Ajouter encore : ${category}`} onClick={() => onQuantity(category, 1)} className="pressable size-12 rounded-lg border border-field bg-surface text-2xl">
              +
            </button>
          </div>
          <label className="text-sm text-muted">
            Prix (F CFA)
            <input
              inputMode="numeric"
              value={line.price}
              onChange={(event) => onPrice(category, event.target.value)}
              onFocus={() => setTouched(false)}
              onBlur={() => setTouched(true)}
              aria-invalid={invalid}
              aria-describedby={invalid ? errorId : undefined}
              className="mt-1 h-12 w-full rounded-lg border border-field bg-surface px-3 text-base text-ink"
            />
          </label>
          {invalid && (
            <p id={errorId} role="alert" className="text-sm text-error">
              Saisissez le prix.
            </p>
          )}
        </div>
      )}
    </li>
  );
}
