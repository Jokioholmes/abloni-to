export const today = (now = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lome',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

const longDate = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

export const formatDate = (date: string): string => longDate.format(new Date(`${date}T00:00:00Z`)).replace(/ 1 /, ' 1er ');
