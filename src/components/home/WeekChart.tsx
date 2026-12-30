import { money } from '../../domain/money';

const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', timeZone: 'UTC' });

export function WeekChart({ days }: { days: { date: string; total: number }[] }) {
  const highest = Math.max(...days.map((day) => day.total), 1);
  const sum = days.reduce((total, day) => total + day.total, 0);

  return (
    <section aria-labelledby="week" className="mt-6 rounded-2xl bg-surface p-4">
      <h2 id="week" className="text-xl font-bold">Ventes sur 7 jours</h2>
      <p className="text-muted">{money(sum)}</p>
      <ul className="mt-4 grid grid-cols-7 gap-2">
        {days.map((day, index) => {
          const name = weekday.format(new Date(`${day.date}T00:00:00Z`));
          return (
            <li key={day.date} className="text-center">
              <div aria-hidden="true" className="flex h-24 items-end">
                <div
                  className={`w-full rounded-t ${index === days.length - 1 ? 'bg-action' : 'bg-field'}`}
                  style={{ height: day.total ? `${Math.max((day.total / highest) * 100, 4)}%` : '2px' }}
                />
              </div>
              <span aria-hidden="true" className="text-sm text-muted">{name}</span>
              <span className="sr-only">{name} : {money(day.total)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
