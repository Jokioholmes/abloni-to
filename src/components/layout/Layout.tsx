import { useRef } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import logo from '../../assets/abloni-to-horizontal.svg';
import { AddSheet } from './AddSheet';

const tabs = [
  { to: '/', label: 'Accueil' },
  { to: '/historique', label: 'Historique' },
  { to: '/bilans', label: 'Bilans' },
  { to: '/reglages', label: 'Réglages' },
];

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-12 items-center justify-center rounded-lg px-1 text-sm lg:justify-start lg:px-4 ${
    isActive ? 'bg-selected font-semibold text-action' : 'text-muted'
  }`;

export function Layout() {
  const sheet = useRef<HTMLDialogElement>(null);

  return (
    <div className="min-h-dvh lg:pl-60 print:pl-0">
      <main className="mx-auto max-w-3xl px-4 pt-6 pb-32 lg:px-8 lg:pb-8">
        <img src={logo} alt="abloni-to" width={995} height={256} className="mb-6 h-9 w-auto lg:hidden print:block" />
        <Outlet />
      </main>

      <nav
        aria-label="Navigation principale"
        className="print:!hidden fixed inset-x-0 bottom-0 grid grid-cols-5 items-center gap-1 border-t border-selected bg-surface px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:inset-y-0 lg:right-auto lg:flex lg:w-60 lg:flex-col lg:items-stretch lg:border-t-0 lg:border-r lg:p-4"
      >
        <Link to="/" className="mb-6 hidden px-4 text-xl font-bold text-action lg:block">
          <img src={logo} alt="abloni-to, accueil" width={995} height={256} className="w-full" />
        </Link>
        {tabs.map((tab, index) => (
          <NavLink key={tab.to} to={tab.to} end className={(state) => `${tabClass(state)} ${index === 2 ? 'col-start-4' : ''}`}>
            {tab.label}
          </NavLink>
        ))}
        <button
          type="button"
          aria-label="Ajouter une opération"
          onClick={() => sheet.current?.showModal()}
          className="pressable col-start-3 row-start-1 mx-auto size-14 rounded-full bg-action text-3xl text-white lg:order-last lg:mt-4 lg:w-full lg:rounded-lg"
        >
          +
        </button>
      </nav>

      <AddSheet ref={sheet} />
    </div>
  );
}
