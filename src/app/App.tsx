import { HashRouter, Route, Routes } from 'react-router';
import { Layout } from '../components/layout/Layout';
import { RouteFocus } from '../components/layout/RouteFocus';
import { Reports } from '../pages/Reports';
import { Home } from '../pages/Home';
import { Edit } from '../pages/Edit';
import { History } from '../pages/History';
import { NewExpense } from '../pages/NewExpense';
import { NewPurchase } from '../pages/NewPurchase';
import { NewSale } from '../pages/NewSale';
import { Placeholder } from '../pages/Placeholder';

// HashRouter : le bouton retour d'Android revient à l'écran précédent, sans serveur à configurer.
export function App() {
  return (
    <HashRouter>
      <RouteFocus />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="historique" element={<History />} />
          <Route path="bilans" element={<Reports />} />
          <Route path="reglages" element={<Placeholder title="Réglages" />} />
          <Route path="achat" element={<NewPurchase />} />
          <Route path="depense" element={<NewExpense />} />
          {['vente/:id', 'achat/:id', 'depense/:id'].map((path) => (
            <Route key={path} path={path} element={<Edit />} />
          ))}
        </Route>
        <Route path="vente" element={<NewSale />} />
      </Routes>
    </HashRouter>
  );
}
