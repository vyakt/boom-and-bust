// A deterministic classroom economy. Dollar quantities are billions unless stated.
export const settings = {
  leverage: [
    'Fund leverage',
    1,
    40,
    1,
    '×',
    'A $100bn Treasury position divided by the fund’s own money.',
  ],
  funding: ['Repo rate', 1, 9, 0.25, '%', 'Annual borrowing cost before any policy change.'],
  haircut: [
    'Required haircut',
    0,
    20,
    1,
    '%',
    'Share of collateral value the lender refuses to finance at renewal.',
  ],
  shock: [
    'Initial yield rise',
    0,
    150,
    5,
    'bp',
    'A rise of 100 basis points equals one percentage point.',
  ],
  depth: ['Dealer capacity', 1, 40, 1, 'bn', 'Sales absorbed each round before prices move.'],
  impact: ['Price sensitivity', 0, 8, 0.5, 'bp', 'Additional yield rise per $1bn sold beyond capacity.'],
  debt: ['Government debt', 1, 10, 1, 'tn', 'Existing bonds pay 4% a year.'],
  rollover: ['Debt renewed this year', 0, 100, 5, '%', 'Only this share takes the closing yield.'],
  withdrawals: [
    'Coins redeemed',
    0,
    100,
    5,
    '%',
    'A $100bn stablecoin issuer pays customers in dollars.',
  ],
  cash: ['Cash reserve', 0, 100, 5, '%', 'The issuer holds the rest in short Treasury bills.'],
  purchases: ['Purchase limit', 0, 150, 5, 'bn', 'Total bond purchases available across all rounds.'],
  rate: [
    'Policy rate change',
    -100,
    100,
    25,
    'bp',
    'Assume full pass-through to overnight borrowing and the starting yield.',
  ],
  inflation: [
    'Inflation backdrop',
    0,
    8,
    0.25,
    '%',
    'Held fixed to compare the policy rate with inflation.',
  ],
} as const;
export type Key = keyof typeof settings;
export type Inputs = Record<Key, number>;
export const initial: Inputs = {
  leverage: 16,
  funding: 3.5,
  haircut: 5,
  shock: 40,
  depth: 8,
  impact: 3,
  debt: 4,
  rollover: 20,
  withdrawals: 25,
  cash: 10,
  purchases: 0,
  rate: 0,
  inflation: 3,
};
export const desks = [
  ['Treasury trade', 'leverage', 'funding'],
  ['Haircut shock', 'haircut', 'shock'],
  ['Margin spiral', 'depth', 'impact'],
  ['Sovereign debt', 'debt', 'rollover'],
  ['Stablecoin run', 'withdrawals', 'cash'],
  ['Central bank', 'purchases', 'rate', 'inflation'],
] as const;

export function stress(input: Inputs, policy = false) {
  const change = policy ? input.rate : 0;
  let budget = policy ? input.purchases : 0;
  const borrowing = 100 - 100 / input.leverage;
  const carry = 4 - (borrowing * (input.funding + change / 100)) / 100;
  let debt = borrowing,
    face = 100;
  const bills = Math.max(0, input.withdrawals - input.cash);
  const h = input.haircut / 100;
  let bp = input.shock + change;
  // A five-year zero-coupon price index is normalised to 100 at a 4% yield.
  const price = () => 100 * Math.pow(1.04 / (1.04 + bp / 10000), 5);
  const rounds = [];
  for (let step = 1; step <= 6; step++) {
    const open = price();
    const collateral = (face * open) / 100;
    const gap = Math.max(0, debt - (1 - h) * collateral);
    // Repaying $1 through sales also removes (1-h) of borrowing capacity.
    const sale = gap < 1e-9 ? 0 : Math.min(collateral, h === 0 ? collateral : gap / h);
    face = Math.max(0, face - (sale * 100) / open);
    debt = Math.max(0, debt - sale);
    const orders = sale + (step === 1 ? bills : 0);
    const excess = Math.max(0, orders - input.depth);
    const bought = Math.min(excess, budget);
    budget -= bought;
    bp += (excess - bought) * input.impact;
    const close = price();
    const equity = (face * close) / 100 - debt;
    const unmet = Math.max(0, debt - ((1 - h) * face * close) / 100);
    rounds.push({ step, open, close, gap, sale, orders, bought, equity, unmet, face, debt, bp });
  }
  const last = rounds[rounds.length - 1];
  const interest = (((input.debt * 1000 * input.rollover) / 100) * last.bp) / 10000;
  const spent = rounds.reduce((total, row) => total + row.bought, 0);
  const sold = rounds.reduce((total, row) => total + row.sale, 0);
  return {
    rounds,
    borrowing,
    carry,
    bills,
    last,
    interest,
    spent,
    sold,
    real: 4 + change / 100 - input.inflation,
  };
}

export function figures(x: Inputs, policy: boolean) {
  const run = stress(x, policy);
  const first = run.rounds[0];
  return [
    [
      'Annual carry',
      bn(run.carry),
      'Bond income less repo interest on the opening position, before any price change.',
    ],
    ['First margin call', bn(first.gap), 'Cash the fund would need to post if it kept all its bonds.'],
    ['Fund sales', bn(run.sold), 'Cash raised by selling bonds to repay repo debt over six rounds.'],
    [
      'Extra annual interest',
      bn(run.interest),
      'Change in the government’s annual bill on the portion refinanced.',
    ],
    [
      'Issuer bill sales',
      bn(run.bills),
      'Redemptions above the issuer’s cash reserve reach dealers in round one.',
    ],
    [
      'Purchases used',
      bn(run.spent),
      'Bonds bought after private dealers reach capacity. This is a balance sheet amount, not a loss.',
    ],
  ];
}
export function bn(n: number) {
  return (n < -0.000001 ? '−' : '') + '$' + Math.abs(n).toFixed(2) + 'bn';
}
export function show(key: Key, n: number) {
  const unit = settings[key][4];
  return (unit === 'bn' || unit === 'tn' ? '$' : '') + n + (unit === 'bp' ? ' ' : '') + unit;
}

export const experiments = [
  [
    'Borrow to buy',
    'At 16× leverage a fund owns $100bn of bonds with $6.25bn of its own money. Try a repo rate above the bond yield. How long would you want to keep borrowing?',
  ],
  [
    'Renew the loan',
    'The lender values the bonds again and sets a haircut. Try raising it with the yield shock set to zero. Can funding alone force a sale?',
  ],
  [
    'Find the next buyer',
    'Dealers absorb a limited amount at the quoted price. Beyond that, sales push yields up and prices down. Watch the lender call for more cash in the next round.',
  ],
  [
    'Refinance the debt',
    'Choose how much debt matures. A higher yield raises interest on newly issued bonds. Set renewals to zero to see why old fixed payments can stay unchanged.',
  ],
  [
    'Redeem a dollar',
    'A stablecoin promises a dollar on demand. Push withdrawals above its cash reserve. The issuer sells Treasury bills through the same dealers the fund needs.',
  ],
  [
    'Take the central bank seat',
    'Compare two responses. Buy bonds to absorb excess sales, or change the policy rate. Try to preserve fund equity while keeping the policy rate above inflation.',
  ],
] as const;

export const shocks = [
  { name: 'Quiet market', tab: 0, values: { shock: 0, withdrawals: 0 } },
  { name: 'Funding squeeze', tab: 1, values: { shock: 0, haircut: 9, withdrawals: 0 } },
  { name: 'Bond sell-off', tab: 2, values: { shock: 55, withdrawals: 0 } },
  { name: 'Run on a stablecoin', tab: 4, values: { shock: 0, withdrawals: 65 } },
] as const;

export function lines(a: ReturnType<typeof stress>, b: ReturnType<typeof stress>) {
  const prices = (r: typeof a) => [100, r.rounds[0].open, ...r.rounds.map((v) => v.close)];
  const all = [...prices(a), ...prices(b)];
  const low = Math.min(95, Math.floor(Math.min(...all) / 5) * 5);
  const high = Math.max(100, Math.ceil(Math.max(...all) / 5) * 5);
  const path = (r: typeof a) =>
    prices(r).map((v, i) => [48 + i * 73, 18 + (180 * (high - v)) / (high - low)]);
  return { a: path(a), b: path(b), ticks: [high, (low + high) / 2, low] };
}

// Each pair shares a scale. Keep quantities separate when their units differ.
export function comparison(x: Inputs, r: ReturnType<typeof stress>, tab: number, policy: boolean) {
  const cost = (r.borrowing * (x.funding + (policy ? x.rate / 100 : 0))) / 100;
  const first = r.rounds[0];
  const rows: [string, number, string, number, string][] = [
    ['Annual bond income', 4, 'Annual funding cost', cost, 'bn'],
    ['Repo debt', r.borrowing, 'New lending limit', first.open * (1 - x.haircut / 100), 'bn'],
    ['First-round orders', first.orders, 'Private capacity', x.depth, 'bn'],
    ['Old annual interest', x.debt * 40, 'New annual interest', x.debt * 40 + r.interest, 'bn'],
    ['Dollars requested', x.withdrawals, 'Cash on hand', x.cash, 'bn'],
    ['Policy rate', 4 + (policy ? x.rate / 100 : 0), 'Inflation', x.inflation, '%'],
  ];
  const [a, av, b, bv, unit] = rows[tab];
  const max = Math.max(Math.abs(av), Math.abs(bv), 0.01);
  const row = (label: string, n: number) => ({
    label,
    width: (Math.abs(n) * 100) / max,
    text: unit === 'bn' ? bn(n) : n.toFixed(2) + '%',
  });
  return [row(a, av), row(b, bv)];
}
