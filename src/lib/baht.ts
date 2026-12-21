import series from '../data/asia/series.json';

export const months = series.filter((p) => p.date >= '1997-06-30' && p.date <= '1998-06-30');
export const peak = months.findIndex((p) => p.value === Math.max(...months.map((m) => m.value)));

export function repayment(usd: number, index: number, covered: number) {
  const rate = months[index].value;
  const uncovered = usd * (1 - covered);
  const initial = Math.round(uncovered * months[0].value);
  const due = Math.round(uncovered * rate);
  return { rate, initial, due, extra: due - initial };
}
