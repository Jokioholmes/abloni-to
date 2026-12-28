import { today } from '../../domain/dates';

export function DateWarning({ date }: { date: string }) {
  if (date === today()) return null;
  return (
    <p className="mt-2 rounded-lg bg-surface p-3 text-sm font-semibold text-warning">
      Attention : la date n’est pas celle d’aujourd’hui.
    </p>
  );
}
