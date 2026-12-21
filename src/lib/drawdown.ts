import type { Point } from './chart';

// Use the value of one local currency unit in dollars for exchange-rate series.
export function drawdowns(series: Point[], invert = false) {
  let high = 0;
  return series.map(({ date, value }) => {
    const price = invert ? 1 / value : value;
    high = Math.max(high, price);
    return { date, loss: 100 * (1 - price / high) };
  });
}
