export const today = (now = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lome',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
