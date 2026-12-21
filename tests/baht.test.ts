import { test, expect } from 'vitest';
import { months, peak, repayment } from '../src/lib/baht';

test('comparison uses month-end quotes over one year including the January peak', () => {
  expect(months).toHaveLength(13);
  expect(months[0]).toEqual({ date: '1997-06-30', value: 25.15 });
  expect(months[peak].date).toBe('1998-01-30');
  expect(repayment(1e6, peak, 0)).toEqual({
    rate: 53.1,
    initial: 25150000,
    due: 53100000,
    extra: 27950000,
  });
  expect(repayment(1e6, 12, 0).due).toBe(42150000);
});

test('dollar receipts offset only the portion of principal they cover', () => {
  expect(repayment(1e6, peak, 0.5).extra).toBe(13975000);
  months.forEach((_, i) => {
    expect(repayment(5e6, i, 1).due).toBe(0);
    expect(repayment(1e5, i, 0).extra).toBeGreaterThanOrEqual(0);
  });
});
