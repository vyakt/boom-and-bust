// All amounts use the example's unit. Historical observations live in the chart series.
type Control = [label: string, initial: number, max: number];
type Example = [
  question: string,
  premise: string,
  first: Control,
  second: Control,
  unit: string,
  left: string,
  right: string,
  surplus: string,
  deficit: string,
];
export const examples = {
  repo: [
    'How much cash is missing?',
    'Lenders normally offer $100 million. Dealers usually need $80 million. Reduce the cash available and raise the amount dealers need. Hold the quoted rate fixed.',
    ['Cash withdrawn by lenders', 20, 100],
    ['Increase in dealer demand', 25, 100],
    'million USD',
    'Cash offered',
    'Cash requested',
    'Cash left',
    'Funding gap',
  ],
  mortgage: [
    'How much of the house do you own?',
    'Buy a $200,000 house with a down payment and a fixed mortgage. Compare a sale today with the unpaid principal, ignoring fees, interest and repayments.',
    ['Down payment', 10, 100],
    ['House price fall', 27, 60],
    '$',
    'Sale price',
    'Mortgage balance',
    'Equity left',
    'Owed beyond sale proceeds',
  ],
  margin: [
    'When does your stake disappear?',
    'Buy $1,000 of shares using cash and a broker loan. The broker still expects full repayment. Ignore interest and any forced sale along the way.',
    ['Your cash share', 20, 100],
    ['Stock price fall', 15, 100],
    '$',
    'Shares today',
    'Broker loan',
    'Your equity',
    'Debt beyond your shares',
  ],
  tokens: [
    'Can the collateral cover the loan?',
    'Pledge tokens worth $10,000 against a dollar loan. Assume no extra deposits or early liquidation. Real platforms could sell the tokens much sooner.',
    ['Share borrowed', 60, 100],
    ['Token price fall', 70, 100],
    '$',
    'Tokens today',
    'Loan',
    'Collateral cushion',
    'Uncovered loan',
  ],
  land: [
    'How much security does the bank have?',
    'A business offers land worth ¥100 million as security. Hold the loan balance fixed and change the appraisal. The firm may still have income to repay the loan.',
    ['Share lent', 75, 100],
    ['Land price fall', 40, 100],
    'million yen',
    'Land value',
    'Loan balance',
    'Collateral cushion',
    'Loan above land value',
  ],
  bank: [
    'How many losses can a bank absorb?',
    'A bank holds 100 million kronor in loans. Its owners supply some capital and creditors fund the rest. Losses come out of that capital first.',
    ['Starting capital share', 8, 30],
    ['Loans lost by value', 12, 40],
    'million kronor',
    'Loans remaining',
    'Creditor claims',
    'Capital left',
    'Capital shortfall',
  ],
  bulb: [
    'Would you honour the contract?',
    'Agree to buy a bulb for 100 guilders. Compare the loss on taking delivery with a hypothetical negotiated exit fee. Actual settlements varied.',
    ['Fall in resale price', 80, 100],
    ['Exit fee', 5, 100],
    'guilders',
    'Loss on delivery',
    'Cost to cancel',
    'Saving from cancellation',
    'Extra cost to cancel',
  ],
  notes: [
    'Could the bank pay in coin?',
    'A bank has issued 1,000 livres in notes. Only some of its assets are coins. What if several holders demand coin on the same day?',
    ['Coin reserve', 25, 100],
    ['Notes presented', 60, 100],
    'livres',
    'Coin on hand',
    'Coin requested',
    'Coin left',
    'Redemptions unfunded',
  ],
  instalments: [
    'What is still due on a share?',
    'Subscribe for a £100 share in instalments. Imagine selling it after paying the remaining balance in full. This example assumes the contract is enforceable.',
    ['Already paid', 20, 100],
    ['Share price fall', 60, 100],
    '£',
    'Resale proceeds',
    'Final payment',
    'Cash after final payment',
    'Extra cash required',
  ],
  runway: [
    'Will the business last a year?',
    'A start-up has $10 million in cash and expects to spend $10 million over the next year. Model an expansion and the cash customers pay during that year. Exclude new funding.',
    ['Spending increase', 50, 100],
    ['Receipts as share of original budget', 20, 100],
    'million USD',
    'Cash plus receipts',
    'Annual spending',
    'Cash after one year',
    'New funding needed',
  ],
  peso: [
    'Who carries the currency risk?',
    'A government promises the peso equivalent of $1 million. Start at 3.50 pesos per dollar. Compare the settlement bill with the pesos set aside, including a reserve cushion.',
    ['Rise in pesos per dollar', 50, 150],
    ['Extra pesos set aside', 10, 100],
    'MXN',
    'Pesos set aside',
    'Settlement bill',
    'Funds left',
    'Extra pesos needed',
  ],
  bills: [
    'What if the next merchant cannot pay?',
    'You guaranteed 1,000 guilders in bills. Some borrowers miss payment. Compare your cash with the bills that now fall to you.',
    ['Cash held against bills', 15, 100],
    ['Bills unpaid', 35, 100],
    'guilders',
    'Your cash',
    'Guarantees called',
    'Cash left',
    'Cash needed',
  ],
  bond: [
    'How much money reaches the borrower?',
    'A republic promises £100 at maturity. Its contractor sells the bonds below face value. Compare the cash raised with the planned public works budget, before fees and interest.',
    ['Discount to face value', 25, 90],
    ['Budget as share of face value', 90, 100],
    '£',
    'Proceeds',
    'Project cost',
    'Funds left',
    'Funding gap',
  ],
  discount: [
    'Can a solvent firm pay today?',
    'A lender has £100,000 of assets and equally large bills due over time. Slow loans may eventually pay in full. Only cash can settle the bills due today.',
    ['Assets in cash', 15, 100],
    ['Bills due today', 40, 100],
    '£',
    'Cash',
    'Due today',
    'Cash left',
    'Bridge loan needed',
  ],
  underwriting: [
    'What happens to the unsold bonds?',
    'An underwriter commits to buy a £1 million issue at par. Investors buy only part of it. The bank has to fund the rest from cash or fresh borrowing.',
    ['Cash as share of issue', 15, 100],
    ['Issue left unsold', 40, 100],
    '£',
    'Cash available',
    'Bonds to finance',
    'Cash left',
    'New borrowing needed',
  ],
  run: [
    'How long can the teller keep paying?',
    'A trust has $1 million of deposits. Withdrawals arrive before loans can be collected. Assume no other bank lends a hand.',
    ['Deposits held in cash', 10, 100],
    ['Deposits withdrawn', 30, 100],
    '$',
    'Cash available',
    'Cash demanded',
    'Cash left',
    'Emergency funding needed',
  ],
  renewal: [
    'What if foreign lenders pull back?',
    'A bank owes 100 million marks this month. Some lenders decline to renew. Its industrial loans will pay later.',
    ['Cash relative to debt due', 20, 100],
    ['Debt refused renewal', 50, 100],
    'million marks',
    'Cash ready',
    'Due immediately',
    'Cash left',
    'Funding gap',
  ],
  thrift: [
    'What happens when deposits get expensive?',
    'A thrift earns a fixed rate on $1 million of mortgages and pays a variable rate on $1 million of deposits. Compare annual interest, ignoring expenses and defaults.',
    ['Mortgage rate', 6, 20],
    ['Deposit rate', 11, 20],
    '$',
    'Interest earned',
    'Interest paid',
    'Annual interest margin',
    'Annual interest loss',
  ],
  sovereign: [
    'Can exports cover the interest bill?',
    'A country owes $1 billion at a floating rate. Compare one year of interest with the share of $1 billion of export receipts available for payments. Exclude principal.',
    ['Export share available', 10, 30],
    ['Loan rate', 16, 30],
    'million USD',
    'Export funds',
    'Interest due',
    'Funds left',
    'Interest shortfall',
  ],
  orders: [
    'Who takes the other side?',
    'Funds manage $100 million. A rule tells them to sell part of their exposure. How much can buyers absorb at the last price? This measures unmatched orders, without predicting the next price.',
    ['Buying capacity', 10, 100],
    ['Exposure offered', 35, 100],
    'million USD',
    'Buyers at last price',
    'Sell orders',
    'Unused buying capacity',
    'Unmatched sales',
  ],
  guarantee: [
    'How large is the public backstop?',
    'Imagine guaranteed bank debts equal to five years of national output. Only the unrecovered share costs the state. Compare that bill with a hypothetical fiscal reserve.',
    ['Reserve as share of GDP', 10, 100],
    ['Guaranteed debt lost', 5, 20],
    '% of GDP',
    'Fiscal reserve',
    'Guarantee payout',
    'Reserve left',
    'Funding gap',
  ],
  presale: [
    'Is there enough to finish the building?',
    'A developer has received ¥100 million in advance payments. Some money went to other projects. Compare what remains with the construction bill still due.',
    ['Money spent elsewhere', 40, 100],
    ['Cost to finish as share of receipts', 75, 100],
    'million yuan',
    'Available cash',
    'Remaining work',
    'Cash left',
    'Completion gap',
  ],
} satisfies Record<string, Example>;
export type Scenario = keyof typeof examples;

export function amounts(kind: Scenario, a: number, b: number): [number, number] {
  switch (kind) {
    case 'repo':
      return [100 - a, (100 + b) * 80 / 100];
    case 'mortgage':
      return [2000 * (100 - b), 2000 * (100 - a)];
    case 'margin':
      return [10 * (100 - b), 10 * (100 - a)];
    case 'tokens':
      return [100 * (100 - b), 100 * a];
    case 'land':
      return [100 - b, a];
    case 'bank':
      return [100 - b, 100 - a];
    case 'instalments':
      return [100 - b, 100 - a];
    case 'runway':
      return [(100 + b) / 10, (100 + a) / 10];
    case 'peso':
      return [35000 * (100 + b), 35000 * (100 + a)];
    case 'notes':
    case 'bills':
      return [a * 10, b * 10];
    case 'underwriting':
    case 'thrift':
    case 'run':
      return [a * 10000, b * 10000];
    case 'discount':
      return [a * 1000, b * 1000];
    case 'sovereign':
      return [a * 10, b * 10];
    case 'guarantee':
      return [a, b * 5];
    case 'bond':
    case 'presale':
      return [100 - a, b];
    case 'bulb':
    case 'orders':
    case 'renewal':
      return [a, b];
  }
}

export function formatAmount(unit: string, value: number) {
  const digits = value.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return unit.length === 1 ? unit + digits : digits + (unit.startsWith('%') ? '' : ' ') + unit;
}
