// Node names describe increases in stress. Coordinates belong to the full map.
export const nodes = {
  ai: [
    110,
    537,
    'AI funding',
    'stress',
    'AI firms struggle to raise money or honour purchase commitments.',
  ],
  orders: [
    110,
    755,
    'Fewer new',
    'AI orders',
    'A lab postpones its next purchase of chips or computing power. Existing commitments may still bind.',
  ],
  supplier: [
    355,
    755,
    'Supplier',
    'cash strain',
    'A chipmaker or cloud provider receives less cash than it expected from its customers.',
  ],
  build: [
    600,
    755,
    'AI building',
    'race',
    'Rivals rush to build data centres before they know how much capacity customers will need.',
  ],
  scarcity: [
    845,
    755,
    'Power & chip',
    'shortages',
    'Data centres compete for electricity, grid equipment and advanced chips.',
  ],
  contracts: [
    1090,
    755,
    'Long-term',
    'commitments',
    'Firms sign contracts today to reserve future capacity, even if demand later disappoints.',
  ],
  credit: [
    355,
    537,
    'Private credit',
    'losses',
    'Funds that lent to companies face weaker repayments or lower loan values.',
  ],
  banks: [
    110,
    303,
    'Bank funding',
    'pressure',
    'Banks exposed to stressed borrowers and funds have less room to extend financing.',
  ],
  debt: [
    355,
    303,
    'Debt service',
    'costs',
    'Governments pay more as maturing debt rolls over. This can take years.',
  ],
  fiscal: [
    355,
    69,
    'Fiscal',
    'concerns',
    'Investors question whether the government can service its debts without painful adjustments.',
  ],
  yields: [
    600,
    303,
    'Bond yields',
    'rise',
    'Higher yields mean lower prices for existing fixed-rate bonds.',
  ],
  calls: [
    600,
    69,
    'Margin',
    'calls',
    'Lenders or derivatives counterparties demand additional cash or collateral.',
  ],
  sales: [845, 69, 'Forced', 'sales', 'A fund sells bonds to raise cash by a deadline.'],
  depth: [
    845,
    303,
    'Market depth',
    'falls',
    'Fewer buyers stand ready at the quoted price. Each extra sale can move prices further.',
  ],
  repo: [
    845,
    537,
    'Repo funding',
    'pressure',
    'Dealers have less capacity to lend cash against securities.',
  ],
  fx: [
    600,
    537,
    'Dollar funding',
    'stress',
    'Investors struggle to renew currency swaps or find dollars to close them.',
  ],
  run: [
    1090,
    537,
    'Stablecoin',
    'redemptions',
    'Holders ask the issuer to turn their tokens into dollars.',
  ],
  bills: [
    1090,
    303,
    'Treasury bill',
    'sales',
    'An issuer holding bills as reserves sells some to meet withdrawals.',
  ],
  trust: [
    1090,
    69,
    'Doubts about',
    'reserves',
    'Holders question whether reserves can be sold quickly enough to pay everyone at par.',
  ],
} as const;
export type NodeKey = keyof typeof nodes;
export const ids = Object.keys(nodes) as NodeKey[];
export const title = (k: NodeKey) => nodes[k][2] + ' ' + nodes[k][3];
export interface Link {
  from: NodeKey;
  to: NodeKey;
  verb: string;
  reason: string;
  page: number;
  weight: number;
  inferred: boolean;
}
function link(
  from: NodeKey,
  to: NodeKey,
  verb: string,
  reason: string,
  page: number,
  weight = 1,
  inferred = false,
): Link {
  return { from, to, verb, reason, page, weight, inferred };
}
// Page references are printed pages, ten behind the PDF viewer. All weights are illustrative.
export const links = [
  link(
    'yields',
    'calls',
    'Erodes collateral',
    'Falling bond prices reduce the value of pledged securities. A leveraged fund may have to post more collateral.',
    52,
  ),
  link(
    'calls',
    'sales',
    'Needs cash',
    'A fund that cannot get cash in time sells what it can, often government bonds.',
    52,
  ),
  link(
    'sales',
    'depth',
    'Uses up bids',
    'Several funds selling together can exhaust the orders waiting at the best price.',
    53,
  ),
  link(
    'depth',
    'yields',
    'Pushes prices down',
    'With fewer buyers, sellers accept lower bond prices. The same future payments now imply a higher yield.',
    54,
  ),
  link(
    'yields',
    'debt',
    'Raises rollover cost',
    'Old coupons stay fixed. As bonds mature, new borrowing carries the higher yield.',
    56,
    0.69,
  ),
  link(
    'debt',
    'fiscal',
    'Strains budgets',
    'More tax revenue goes to interest. Without an offset elsewhere, borrowing needs increase.',
    42,
  ),
  link(
    'fiscal',
    'yields',
    'Adds risk premium',
    'Investors demand more compensation to hold debt they view as riskier.',
    53,
    0.91,
  ),
  link(
    'depth',
    'repo',
    'Ties up dealers',
    'Dealers carrying unwanted inventory may ration the cash they lend against bonds.',
    55,
    0.44,
    true,
  ),
  link(
    'repo',
    'fx',
    'Crowds out swaps',
    'Many dealers intermediate both repos and currency swaps. A squeeze in one can consume risk capacity needed in the other.',
    55,
  ),
  link(
    'fx',
    'yields',
    'Triggers exits',
    'Without a renewed swap, investors may sell local government bonds to obtain dollars. This link can cross borders.',
    55,
    0.84,
  ),
  link(
    'run',
    'bills',
    'Uses reserves',
    'Once cash runs down, an issuer backed by government bills may have to sell those bills to repay holders.',
    96,
  ),
  link(
    'bills',
    'trust',
    'Tests the peg',
    'If rushed sales realise losses and the issuer has little capital, remaining holders may doubt the next redemption.',
    96,
    0.94,
    true,
  ),
  link(
    'trust',
    'run',
    'Speeds exits',
    'If holders expect others to redeem first, they have a reason to join the queue.',
    91,
  ),
  link(
    'bills',
    'depth',
    'Competes for bids',
    'A large block of bills can strain money markets. Spillover to longer bonds depends on shared dealers.',
    96,
    0.43,
    true,
  ),
  link(
    'ai',
    'credit',
    'Impairs loans',
    'A shortfall in expected AI revenues may leave some indebted firms unable to pay their lenders.',
    25,
    0.98,
  ),
  link(
    'credit',
    'banks',
    'Passes on losses',
    'Banks have exposures to non-bank lenders. Losses and draws on credit lines can strain those banks.',
    26,
  ),
  link(
    'banks',
    'ai',
    'Restricts credit',
    'If banks pull financing from lenders and project vehicles, new AI projects may struggle to refinance.',
    26,
    0.95,
    true,
  ),
  link(
    'banks',
    'fiscal',
    'May need support',
    'If a government supports weak banks, investors may expect larger public obligations.',
    56,
    0.29,
    true,
  ),
  link(
    'yields',
    'credit',
    'Raises financing costs',
    'Higher benchmark rates can make floating-rate borrowing harder to service, depending on loan terms.',
    26,
    0.23,
    true,
  ),
  link(
    'ai',
    'orders',
    'Delays purchases',
    'An AI lab short of funding may defer new orders. It may still owe money on earlier contracts.',
    25,
    0.9,
    true,
  ),
  link(
    'orders',
    'supplier',
    'Cuts receipts',
    'A chipmaker or cloud provider can own part of its customer. When that lab buys less, the investor also loses expected sales.',
    25,
  ),
  link(
    'supplier',
    'ai',
    'Shrinks investment',
    'If a supplier conserves cash by skipping the next funding round, its AI customer must find a new investor.',
    25,
    0.92,
    true,
  ),
  link(
    'supplier',
    'credit',
    'Hits lenders',
    'If a supplier borrowed from a private fund, a cash shortfall can turn into a loss for that fund.',
    24,
    0.45,
    true,
  ),
  link(
    'build',
    'scarcity',
    'Strains supply',
    'New data centres compete for scarce chips and grid connections. Demand can grow faster than suppliers can deliver.',
    22,
  ),
  link(
    'scarcity',
    'contracts',
    'Reserves supply',
    'Fear of missing out on power or chips pushes firms to book capacity years ahead.',
    22,
  ),
  link(
    'contracts',
    'build',
    'Locks in spending',
    'Long contracts can keep companies building even as the case for more capacity weakens. The result can be overinvestment.',
    22,
    0.94,
  ),
  link(
    'build',
    'supplier',
    'Exposes suppliers',
    'If demand disappoints after a building boom, large cloud firms may pull back. Contractors that expanded to serve them can be left with debt and less work.',
    23,
    0.38,
    true,
  ),
];
export const loops: { name: string; path: NodeKey[]; hook: string; cut: string }[] = [
  {
    name: 'Margin spiral',
    path: ['yields', 'calls', 'sales', 'depth'],
    hook: 'A bond falls in price. Why might the next seller be forced to accept even less?',
    cut: 'A fund uses a cash buffer to meet the call.',
  },
  {
    name: 'Public debt',
    path: ['fiscal', 'yields', 'debt'],
    hook: 'Investors worry about debt. Can their reaction make that debt harder to service?',
    cut: 'Longer maturities delay refinancing.',
  },
  {
    name: 'Dollar squeeze',
    path: ['fx', 'yields', 'calls', 'sales', 'depth', 'repo'],
    hook: 'A swap expires. Follow the search for dollars from bond markets back to the swap desk.',
    cut: 'Extra dealer capacity keeps swap funding open.',
  },
  {
    name: 'Stablecoin run',
    path: ['run', 'bills', 'trust'],
    hook: 'A holder asks for dollars. Could paying them make the next person rush to redeem?',
    cut: 'Cash reserves cover the withdrawals without selling bills.',
  },
  {
    name: 'AI credit',
    path: ['ai', 'credit', 'banks'],
    hook: 'A project misses its revenue target. Follow the loss back to the next project seeking funding.',
    cut: 'Other lenders replace the credit withdrawn by banks.',
  },
  {
    name: 'Circular financing',
    path: ['ai', 'orders', 'supplier'],
    hook: 'A chipmaker invests in a lab. The lab buys its chips. What if the lab runs short of cash?',
    cut: 'An independent investor funds the lab when its supplier steps back.',
  },
  {
    name: 'AI overbuild',
    path: ['build', 'scarcity', 'contracts'],
    hook: 'Could a shortage of chips today leave us with too many data centres tomorrow?',
    cut: 'Flexible contracts let firms scale back projects as demand changes.',
  },
];
export const key = (l: Pick<Link, 'from' | 'to'>) => l.from + '-' + l.to;
export const breaks = [
  'calls-sales',
  'yields-debt',
  'repo-fx',
  'run-bills',
  'banks-ai',
  'supplier-ai',
  'contracts-build',
];
export const sequence = (path: NodeKey[]) =>
  path.map((from, i) => from + '-' + path[(i + 1) % path.length]);
const zero = () => Object.fromEntries(ids.map((id) => [id, 0])) as Record<NodeKey, number>;
export type Frame = {
  pulse: Record<NodeKey, number>;
  pressure: Record<NodeKey, number>;
  flow: number[];
  returns: number;
};
export function advance(last: Frame, start: NodeKey, gain: number, cuts: Set<string>): Frame {
  const pulse = zero(),
    pressure = zero();
  const flow = links.map((edge) => {
    const n = cuts.has(key(edge)) ? 0 : last.pulse[edge.from] * edge.weight * gain;
    pulse[edge.to] += n;
    return n;
  });
  for (const id of ids) {
    pulse[id] = Math.min(100, pulse[id]);
    pressure[id] = Math.min(100, last.pressure[id] * 0.68 + pulse[id]);
  }
  return { pulse, pressure, flow, returns: last.returns + pulse[start] };
}
export function initialFrame(start: NodeKey): Frame {
  const pulse = zero();
  pulse[start] = 32;
  return { pulse, pressure: { ...pulse }, flow: links.map(() => 0), returns: 0 };
}
