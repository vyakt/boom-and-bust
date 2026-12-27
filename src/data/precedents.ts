// Match a channel, never the model's timing or assumed weights.
export interface Precedent {
  name: string;
  path: string;
  edges: string[];
  parallel?: string;
  stages: [string, string, string];
}
export const precedents: Precedent[] = [
  {
    name: 'UK pensions · 2022',
    path: '/stress-test/#gilts',
    edges: ['yields-calls', 'calls-sales', 'sales-depth', 'depth-yields'],
    stages: [
      'Gilt yields rose sharply. Pension funds using derivatives had to post collateral.',
      'Some funds sold gilts to raise cash. Those sales pushed prices down and triggered fresh demands for collateral.',
      'The Bank of England bought £19.3 billion of gilts temporarily. Funds gained time to raise cash.',
    ],
  },
  {
    name: 'Dash for cash · 2020',
    path: '/stress-test/#dash',
    edges: ['sales-depth', 'depth-yields'],
    stages: [
      'Investors needed cash in March. They sold even US Treasury bonds.',
      'Buyers became harder to find. The ten-year yield rose from 0.54% on 9 March to 1.18% on 18 March.',
      'On 23 March the Fed committed to buying securities as needed. Yields alone cannot tell us how hard it was to sell.',
    ],
  },
  {
    name: 'Ireland · 2008',
    path: '/episodes/iceland-ireland-2008/',
    edges: ['banks-fiscal', 'fiscal-yields', 'yields-debt', 'debt-fiscal'],
    stages: [
      'Irish banks relied on borrowed money to finance property loans.',
      'Ireland guaranteed a wide range of bank debts. Property losses grew and the state supplied capital.',
      'The cost of supporting the banks made it harder for the state itself to borrow.',
    ],
  },
  {
    name: 'East Asia · 1997',
    path: '/crashes/asia-1997/',
    edges: ['repo-fx', 'fx-yields', 'depth-repo'],
    parallel: 'Dollar loans came due here. The graph shows stress in currency swaps and bond funding.',
    stages: [
      'A Thai landlord earned baht but owed dollars.',
      'After the float, the same rent bought fewer dollars. Lenders looked again at other borrowers.',
      'Korean banks also needed dollars as short-term foreign loans came due.',
    ],
  },
  {
    name: 'TerraUSD · 2022',
    path: '/crashes/crypto-2022/',
    edges: ['trust-run', 'run-bills', 'bills-trust', 'bills-depth'],
    parallel: 'Terra relied on a sister token. The graph models an issuer with Treasury bills.',
    stages: [
      'TerraUSD promised to track the dollar. Holders could exchange it for a dollar’s worth of Luna.',
      'As holders rushed out, conversions created more Luna. Its price collapsed.',
      'Confidence in the exchange mechanism broke down. TerraUSD lost its peg.',
    ],
  },
  {
    name: 'US housing credit · 2008',
    path: '/crashes/gfc-2008/',
    edges: ['ai-credit', 'credit-banks', 'banks-ai', 'yields-credit', 'supplier-credit'],
    parallel: 'The borrowers here were homeowners. The comparison concerns how lenders transmit a loss.',
    stages: [
      'Falling house prices made it harder for struggling borrowers to refinance.',
      'Missed payments cast doubt on securities backed by mortgages.',
      'Lenders grew reluctant to finance those securities. Firms relying on short-term loans had to find cash.',
    ],
  },
  {
    name: 'Dot-com companies · 2000',
    path: '/crashes/dot-com-2000/',
    edges: [
      'ai-orders',
      'orders-supplier',
      'supplier-ai',
      'build-scarcity',
      'scarcity-contracts',
      'contracts-build',
      'build-supplier',
    ],
    parallel:
      'These firms relied on fresh equity. The comparison concerns spending ahead of demand. AI supply contracts add a different risk.',
    stages: [
      'Internet businesses spent heavily to win customers.',
      'At some companies each extra order consumed cash. Investors financed the gap.',
      'When share prices fell, raising the next round became harder. Fast growth could shorten the time left to pay staff.',
    ],
  },
];
