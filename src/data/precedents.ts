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
    path: '/episodes/uk-gilts-2022/',
    edges: ['yields-calls', 'calls-sales', 'sales-depth', 'depth-yields'],
    stages: [
      'Gilt yields rose sharply. Pension funds using derivatives had to post collateral.',
      'Some funds sold gilts to raise cash. Those sales pushed prices down and triggered fresh demands for collateral.',
      'The Bank of England bought £19.3 billion of gilts temporarily. Funds gained time to raise cash.',
    ],
  },
  {
    name: 'Dash for cash · 2020',
    path: '/episodes/dash-2020/',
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
  {
    name: 'The Railroad Panic of 1873',
    path: '/episodes/railroad-1873/',
    edges: ['build-scarcity', 'contracts-build', 'build-supplier'],
    stages: [
      'Before September · Railroad expansion outruns demand on some routes.',
      '18 September · Jay Cooke & Co. fails.',
      '20 September · The New York Stock Exchange suspends trading.',
    ],
    parallel:
      'Railway investment ran ahead of freight demand. AI chip shortages and purchase contracts are a modern difference.',
  },
  {
    name: 'The Herstatt Settlement Crisis · 1974',
    path: '/episodes/herstatt-1974/',
    edges: ['repo-fx'],
    stages: [
      '26 June 1974 · Herstatt closes while dollar payments are pending.',
      '1996 · Central banks publish a strategy to reduce settlement risk.',
      'September 2002 · CLS Bank begins operations.',
    ],
    parallel:
      'The missing dollars came from an unsettled currency trade. The model starts with pressure on dealers.',
  },
  {
    name: 'India’s Balance of Payments Crisis · 1991',
    path: '/episodes/india-1991/',
    edges: ['fx-yields'],
    stages: [
      'May 1991 · The State Bank of India arranges the gold sale.',
      'July 1991 · The rupee is devalued in two steps and the RBI pledges gold.',
      'September–November · The RBI repays the gold-backed borrowing.',
    ],
    parallel:
      'India needed dollars for imports and debt payments. The graph instead follows investors selling bonds.',
  },
  {
    name: 'Black Wednesday and the Pound · 1992',
    path: '/episodes/black-wednesday-1992/',
    edges: ['fx-yields'],
    stages: [
      'October 1990 · Britain joins the ERM.',
      '16 September 1992 · The authorities intervene and announce rate increases.',
      'That evening · Britain suspends sterling’s ERM membership.',
    ],
    parallel:
      'The authorities were defending sterling against the mark. Compare the pressure to sell a currency under a funding constraint.',
  },
  {
    name: 'Harshad Mehta and the Securities Scam · 1992',
    path: '/episodes/mehta-1992/',
    edges: ['trust-run'],
    stages: [
      'April 1992 · Irregularities in securities transactions become public.',
      'June 1992 · The RBI releases the first interim committee report.',
      'After the inquiry · Controls over brokers and securities settlement tighten.',
    ],
    parallel:
      'The question here is whether a bank can verify assets behind a receipt. There was no stablecoin in this case.',
  },
  {
    name: 'Russia’s Default and the Near Failure of LTCM · 1998',
    path: '/episodes/ltcm-1998/',
    edges: ['yields-calls', 'calls-sales'],
    stages: [
      'August 1998 · Russia defaults on domestic debt.',
      '2 September · LTCM discloses its August losses to investors.',
      '23 September · A private consortium agrees to recapitalise the fund.',
    ],
    parallel:
      'The fund faced losses on relative prices. A private rescue helped avert a disorderly sale.',
  },
  {
    name: 'Argentina’s Default and the Corralito · 2001–02',
    path: '/episodes/argentina-2001/',
    edges: ['debt-fiscal', 'fiscal-yields'],
    stages: [
      'December 2001 · Cash limits precede a sovereign default.',
      'January 2002 · The currency board ends.',
      'February 2002 · Different conversion rates apply to many loans and deposits.',
    ],
    parallel: 'Dollar deposits and the currency peg complicated the sovereign debt problem.',
  },
  {
    name: 'The Euro Area Sovereign Debt Crisis · 2010–12',
    path: '/episodes/euro-2010/',
    edges: ['banks-fiscal', 'fiscal-yields', 'yields-debt'],
    stages: [
      '2010 · Greek sovereign stress spreads through euro area markets.',
      '2012 · Greece restructures privately held government debt.',
      '6 September 2012 · The ECB spells out conditions for outright monetary transactions.',
    ],
  },
  {
    name: 'India and the Taper Tantrum · 2013',
    path: '/episodes/india-taper-2013/',
    edges: ['fx-yields'],
    stages: [
      'May 2013 · Investors reassess the outlook for US purchases.',
      '15 July · The RBI raises the marginal standing facility rate.',
      '18 July · The RBI sells government securities to absorb liquidity.',
    ],
    parallel:
      'Expectations of a US policy change prompted exits from rupee debt. A failed swap renewal was not required.',
  },
  {
    name: 'The IL&FS Funding Crisis · 2018',
    path: '/episodes/ilfs-2018/',
    edges: ['credit-banks', 'banks-ai'],
    stages: [
      '2018 · Defaults at IL&FS group companies unsettle debt investors.',
      '1 October 2018 · A new board takes charge after government intervention.',
      'June 2019 · A default at DHFL renews stress among non-bank lenders.',
    ],
    parallel:
      'Indian infrastructure companies relied on short loans. Compare the way one default affects other borrowers seeking funding.',
  },
  {
    name: 'Franklin Templeton India’s Debt Fund Closures · 2020',
    path: '/episodes/franklin-2020/',
    edges: ['sales-depth'],
    stages: [
      '23 April 2020 · Trustees announce the winding up of six schemes.',
      'January 2021 · Cash available for distribution is assessed.',
      '2 February 2021 · The Supreme Court directs a distribution through SBI Mutual Fund.',
    ],
    parallel:
      'Winding up suspended ordinary redemptions. It shows why a fund might avoid an immediate sale.',
  },
  {
    name: 'Ghana’s Domestic Debt Exchange · 2022–23',
    path: '/episodes/ghana-2022/',
    edges: ['debt-fiscal', 'yields-debt'],
    stages: [
      'Late 2021 · Ghana loses international market access.',
      '5 December 2022 · The government launches the domestic exchange.',
      'February 2023 · The main domestic exchange settles.',
    ],
    parallel:
      'The debt exchange changed repayment dates and coupons. The graph follows refinancing under the original terms.',
  },
  {
    name: 'The Run on Silicon Valley Bank · 2023',
    path: '/episodes/svb-2023/',
    edges: ['yields-credit', 'banks-ai'],
    stages: [
      '8 March 2023 · SVB announces a securities sale and planned capital raise.',
      '9 March · Customers withdraw more than $40 billion.',
      '10 March · California closes the bank and appoints the FDIC receiver.',
    ],
    parallel:
      'Rate rises cut the value of a bank’s securities. The graph follows a different route through borrowers and lenders.',
  },
  {
    name: 'The Fall of Credit Suisse · 2023',
    path: '/episodes/credit-suisse-2023/',
    edges: ['banks-fiscal'],
    stages: [
      'Late 2022 · Customer outflows put pressure on liquidity.',
      'March 2023 · Renewed withdrawals threaten the bank’s ability to meet payments.',
      '19 March · Authorities announce the UBS takeover and extraordinary support.',
    ],
    parallel:
      'State guarantees supported emergency lending. A guarantee need not result in a public loss.',
  },
  {
    name: 'US Treasury Turmoil in April 2025',
    path: '/episodes/treasuries-2025/',
    edges: ['depth-yields', 'sales-depth'],
    stages: [
      '2 April 2025 · The ten-year Treasury yield stands at 4.20%.',
      '4 April · The yield falls to 4.01%.',
      '11 April · The yield reaches 4.48%.',
    ],
    parallel:
      'Unwinding spread trades is one possible explanation for part of the move. The yield series cannot establish the cause.',
  },
];
