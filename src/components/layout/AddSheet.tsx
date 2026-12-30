import type { Ref } from 'react';
import { Link } from 'react-router';

const actions = [
  { to: '/vente', label: 'Vente' },
  { to: '/achat', label: 'Achat' },
  { to: '/depense', label: 'Dépense' },
];

// <dialog> natif : piège le focus et se ferme avec Échap sans dépendance.
export function AddSheet({ ref }: { ref: Ref<HTMLDialogElement> }) {
  return (
    <dialog
      ref={ref}
      aria-label="Ajouter une opération"
      className="sheet m-0 mt-auto w-full max-w-none rounded-t-2xl bg-surface p-4 text-ink backdrop:bg-ink/40 lg:m-auto lg:max-w-sm lg:rounded-2xl"
      onClick={(event) => {
        // Ferme après un choix ou un toucher sur le fond.
        if (event.target === event.currentTarget || (event.target as HTMLElement).closest('a, button')) {
          event.currentTarget.close();
        }
      }}
    >
      <div className="grid gap-2">
        {actions.map((action) => (
          <Link key={action.to} to={action.to} className="pressable flex min-h-14 items-center rounded-lg bg-selected px-4 font-semibold text-action">
            {action.label}
          </Link>
        ))}
        <button type="button" className="min-h-12 text-muted">
          Fermer
        </button>
      </div>
    </dialog>
  );
}
