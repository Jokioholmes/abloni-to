import { Link, useParams } from 'react-router';
import { useRecords } from '../hooks/useRecords';
import { EditSale } from './EditSale';
import { NewExpense } from './NewExpense';
import { NewPurchase } from './NewPurchase';

export function Edit() {
  const { id } = useParams();
  const { records, status } = useRecords();
  const record = records.find((candidate) => candidate.id === id);

  if (status === 'loading') return <p role="status" className="text-muted">Chargement…</p>;
  if (!record) {
    return (
      <>
        <h1 tabIndex={-1} className="text-2xl font-bold">Opération introuvable</h1>
        <Link to="/historique" className="mt-4 inline-flex min-h-12 items-center font-semibold text-action">Retour à l’historique</Link>
      </>
    );
  }
  if (record.type === 'sale') return <EditSale key={record.id} original={record} />;
  if (record.type === 'purchase') return <NewPurchase key={record.id} original={record} />;
  return <NewExpense key={record.id} original={record} />;
}
