export type Conditions = { rate: number; loan: number; momentum: number };
export const presets: Record<string, Conditions> = {
  'Cash buyers': { rate: 4, loan: 0, momentum: 40 },
  'Credit boom': { rate: 3, loan: 85, momentum: 75 },
  'Tight credit': { rate: 10, loan: 50, momentum: 45 },
};

export function simulate({ rate, loan, momentum }: Conditions) {
  // This is a deterministic classroom example. The parameters are invented.
  const debt = loan / 100,
    trend = momentum / 100;
  const history = [{ quarter: 0, price: 100, change: 0, forced: false }];
  let high = 100,
    sold = false;
  for (let quarter = 1; quarter <= 24; quarter++) {
    const prev = history[quarter - 1];
    // At the peak a cohort buys with debt. A breach of its equity cushion
    // leads to one round of forced selling in the following quarter.
    const forced = !sold && debt > 0 && prev.price < (high * debt) / 0.95;
    if (forced) sold = true;
    const demand = quarter <= 10 ? 0.025 : quarter === 11 ? -0.1 : 0;
    const feedback = prev.change * trend * (0.5 + debt * 0.7);
    const reversion = 0.09 * (100 / prev.price - 1);
    const carryingCost = ((4 - rate) * debt) / 400;
    const raw = demand + feedback + reversion + carryingCost - (forced ? 0.12 * debt : 0);
    const change = Math.max(-0.25, Math.min(0.18, raw));
    const price = prev.price * (1 + change);
    high = Math.max(high, price);
    history.push({ quarter, price, change, forced });
  }
  const peak = history.reduce((a, b) => (a.price >= b.price ? a : b));
  const bottom = history.slice(peak.quarter).reduce((a, b) => (a.price <= b.price ? a : b));
  return {
    history,
    peak,
    bottom,
    loss: 100 * (1 - bottom.price / peak.price),
    sale: history.find((p) => p.forced)?.quarter,
  };
}

export function chartFor(input: Conditions) {
  const result = simulate(input);
  const top = Math.ceil(result.peak.price / 50) * 50;
  const x = (q: number) => 52 + 24 * q;
  const y = (p: number) => 302 - (264 * p) / top;
  const points = result.history.map((p) => [x(p.quarter), +y(p.price).toFixed(2)]);
  return {
    ...result,
    line: points.map((p) => p.join(',')).join(' '),
    peakPoint: points[result.peak.quarter],
    lowPoint: points[result.bottom.quarter],
    ticks: [top, top * 0.75, top * 0.5, top * 0.25, 0],
    base: y(100),
  };
}
