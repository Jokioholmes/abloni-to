import { HashRouter, Route, Routes } from 'react-router';
import { Layout } from '../components/layout/Layout';
import { RouteFocus } from '../components/layout/RouteFocus';
import { Home } from '../pages/Home';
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
          <Route path="historique" element={<Placeholder title="Historique" />} />
          <Route path="bilans" element={<Placeholder title="Bilans" />} />
          <Route path="reglages" element={<Placeholder title="Réglages" />} />
          <Route path="achat" element={<NewPurchase />} />
          <Route path="depense" element={<NewExpense />} />
        </Route>
        <Route path="vente" element={<NewSale />} />
      </Routes>
    </HashRouter>
  );
}
