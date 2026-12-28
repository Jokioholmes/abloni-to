import type { CartLine } from '../../domain/cart';
import { money } from '../../domain/money';

interface Props {
  category: string;
  line?: CartLine;
  lastPrice?: number;
  onQuantity: (category: string, step: 1 | -1) => void;
  onPrice: (category: string, price: string) => void;
}

export function ArticleTile({ category, line, lastPrice, onQuantity, onPrice }: Props) {
  return (
    <li className={`flex flex-col rounded-2xl border-2 ${line ? 'border-action bg-selected' : 'border-transparent bg-surface'}`}>
      <button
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
            <button type="button" aria-label={`Retirer un article : ${category}`} onClick={() => onQuantity(category, -1)} className="pressable size-12 rounded-lg border border-field bg-surface text-2xl">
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
              className="mt-1 h-12 w-full rounded-lg border border-field bg-surface px-3 text-base text-ink"
            />
          </label>
        </div>
      )}
    </li>
  );
}
