const format = new Intl.NumberFormat('fr-FR');

export const money = (value: number): string => `${format.format(value)} F CFA`;
