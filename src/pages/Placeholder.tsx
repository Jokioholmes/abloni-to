import { Link } from 'react-router';

export function Placeholder({ title }: { title: string }) {
  return (
    <>
      <h1 tabIndex={-1} className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">Cet écran arrive dans une prochaine étape.</p>
      <Link to="/vente" className="pressable mt-6 inline-flex min-h-14 items-center rounded-lg bg-action px-6 font-semibold text-white">
        Nouvelle vente
      </Link>
    </>
  );
}
