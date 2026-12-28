import { Link } from 'react-router';
import { ArticleTile } from '../components/sale/ArticleTile';
import { Toast } from '../components/ui/Toast';
import { categories } from '../data/categories';
import { today } from '../domain/dates';
import { money } from '../domain/money';
import { useSale } from '../hooks/useSale';

export function NewSale() {
  const sale = useSale();
  const count = sale.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="min-h-dvh pb-60 lg:grid lg:grid-cols-[1fr_20rem] lg:pb-0">
      <main className="px-4 pt-4 lg:px-8">
        <header className="flex flex-wrap items-center gap-2">
          <Link to="/" aria-label="Retour à l’accueil" className="flex size-12 items-center justify-center text-2xl">
            ←
          </Link>
          <h1 tabIndex={-1} className="flex-1 text-2xl font-bold">Vente</h1>
          <input
            type="date"
            aria-label="Date de la vente"
            value={sale.date}
            max={today()}
            onChange={(event) => sale.setDate(event.target.value)}
            className="h-12 rounded-lg border border-field bg-surface px-3"
          />
        </header>
        {sale.date !== today() && (
          <p className="mt-2 rounded-lg bg-surface p-3 text-sm font-semibold text-warning">
            Attention : la date n’est pas celle d’aujourd’hui.
          </p>
        )}

        <ul className="mt-4 grid grid-cols-2 items-start gap-3 sm:grid-cols-3">
          {categories.map((category) => (
            <ArticleTile
              key={category}
              category={category}
              line={sale.cart[category]}
              lastPrice={sale.prices[category]}
              onQuantity={sale.changeQuantity}
              onPrice={sale.changePrice}
            />
          ))}
        </ul>
      </main>

      <aside className="fixed inset-x-0 bottom-0 border-t border-selected bg-surface p-4 pb-[max(16px,env(safe-area-inset-bottom))] lg:sticky lg:top-0 lg:h-dvh lg:border-t-0 lg:border-l">
        <h2 className="mb-4 hidden text-xl font-bold lg:block">Vente en cours</h2>
        <ul className="hidden lg:block">
          {sale.items.map((item) => (
            <li key={item.category} className="flex justify-between gap-2 py-2">
              <span>{item.quantity} × {item.category}</span>
              <span>{item.price ? money(item.quantity * item.price) : '—'}</span>
            </li>
          ))}
        </ul>
        <Toast notice={sale.notice} onUndo={sale.undo} />
        <p className="flex items-baseline justify-between gap-2 lg:mt-4">
          <span className="text-muted">{count} {count > 1 ? 'articles' : 'article'}</span>
          <strong className="text-4xl">{money(sale.total)}</strong>
        </p>
        {count > 0 && !sale.ready && <p className="text-sm text-warning">Complétez les prix et la date.</p>}
        <button
          type="button"
          disabled={!sale.ready || sale.saving}
          onClick={sale.save}
          className="pressable mt-3 h-14 w-full rounded-lg bg-action font-semibold text-white disabled:bg-selected disabled:text-muted"
        >
          {sale.saving ? 'Enregistrement…' : 'Encaisser'}
        </button>
      </aside>

    </div>
  );
}
