import type { Scenario } from './scenario';

export interface Choice {
  label: string;
  values: number[];
  result: string;
  why: string;
}
interface Decision {
  title: string;
  question: string;
  chart: 'ledger' | 'time' | 'split' | 'queue' | 'sites';
  unit: string;
  labels: string[];
  choices: Choice[];
}

const money = (v: number) => '$' + v.toLocaleString('en-US');
const choice = (label: string, values: number[], result: string, why: string): Choice => ({
  label,
  values,
  result,
  why,
});

export const decisions: Record<Scenario, Decision> = {
  repo: {
    title: 'A loan for one night',
    question: 'A dealer needs $100 million each morning. Private lenders supply $80 million. Follow the same dealer across two days. Ignore interest here so you can track just the principal.',
    chart: 'split',
    unit: '$ million of funding needed',
    labels: ['Private lenders', 'Fed repo', 'Still to find'],
    choices: [
      choice('Before', [80, 0, 20], '$20 million short',
        'The dealer has securities to pledge. At the offered rate, private lenders have no more cash to spare.'),
      choice('Fed lends', [80, 20, 0], 'Today’s payments clear',
        'The Fed supplies the remaining $20 million against securities. The dealer agrees to buy them back tomorrow.'),
      choice('Loan expires', [80, 0, 20], 'The gap returns',
        'When the repo unwinds, the dealer repays $20 million. With private funding unchanged, a new loan or an asset sale is needed.'),
    ],
  },
  orders: {
    title: 'Inside the order book',
    question:
      'Sell 100 shares. Buyers bid for 40 at $100, 35 at $99 and 25 at $96. A new buyer might offer $100 for 25 shares after a pause. Which offer would you take?',
    chart: 'queue',
    unit: 'shares sold',
    labels: ['$100', '$99', '$96'],
    choices: ['Sell now', '$99 minimum', 'New buyer'].map((label, i) => {
      const counts = [i === 2 ? 65 : 40, 35, i === 0 ? 25 : 0];
      const proceeds = counts.reduce((sum, n, j) => sum + n * [100, 99, 96][j], 0);
      return choice(
        label,
        counts,
        money(proceeds) + (i === 1 ? ' and 25 shares left' : ' for all 100 shares'),
        [
          'The last share sells for $96. Across the whole order you average $98.65 per share.',
          'You refuse the lowest bid. Your remaining shares can still gain or lose value.',
          'The new bid replaces the $96 sale. A pause alone would leave the original queue unchanged.',
        ][i],
      );
    }),
  },
  margin: {
    title: 'The broker’s call',
    question:
      'You owe $800 on shares bought for $1,000. The broker wants your stake to cover 10% of today’s value. When will the phone ring?',
    chart: 'ledger',
    unit: 'dollars',
    labels: ['Your stake', 'Required stake', 'Cash needed'],
    choices: [900, 850, 800].map((price) => {
      const stake = price - 800,
        required = price / 10,
        gap = Math.max(0, required - stake);
      return choice(
        'Worth ' + money(price),
        [stake, required, gap],
        gap ? 'Pay down ' + money(gap) : 'No call yet',
        gap
          ? 'Paying down the loan raises your stake dollar for dollar. If you lack the cash, the broker can sell shares.'
          : 'You have $100 against a $90 requirement. Below about $888.89 the broker’s $800 loan exceeds 90% of the shares’ value.',
      );
    }),
  },
  runway: {
    title: 'The next payday',
    question:
      'Your start-up has $3 million. Each month it spends $1 million more than it collects. An investor offers $4 million at the start of a month. When must it arrive?',
    chart: 'time',
    unit: '$ million after payroll',
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    choices: [3, 4, 5].map((month) => {
      const balances = Array.from({ length: 6 }, (_, i) => 3 - i - 1 + (i + 1 >= month ? 4 : 0));
      return choice(
        ['March', 'April', 'May'][month - 3],
        balances,
        month === 5 ? 'April payroll falls $1 million short' : 'All six payrolls clear',
        month === 5
          ? 'The negative bar shows the bridge loan you would need to stay open until May. Without it, later balances are hypothetical.'
          : 'March uses the last of the original cash. Money arriving before April payroll still reaches the staff in time.',
      );
    }),
  },
  tokens: {
    title: 'A balance you can spend',
    question:
      'You own ten tokens. Compare holding your own keys with a frozen exchange account showing the same balance. How much can you sell today?',
    chart: 'ledger',
    unit: 'dollars',
    labels: ['Quoted value', 'Accessible now', 'Inaccessible'],
    choices: ['Own keys · $100', 'Frozen · $100', 'Frozen · $200'].map((label, i) => {
      const value = i === 2 ? 2000 : 1000;
      return choice(
        label,
        [value, i ? 0 : value, i ? value : 0],
        i ? '$0 available today' : '$1,000 available today',
        i
          ? 'The quote changes the displayed balance. The amount you eventually recover depends on what the exchange holds and how claims are settled.'
          : 'Assume you can sell all ten at the quoted price without fees. You bear the price change directly.',
      );
    }),
  },
  mortgage: {
    title: 'From one pay cheque to a loan pool',
    question:
      'Ten families each owe $1,200 this month. Nine pay in full. Your family needs $1,800 for essentials. Keep the house price fixed and change your take-home pay.',
    chart: 'split',
    unit: 'dollars',
    labels: ['Other families', 'Your payment', 'Missing cash'],
    choices: [3200, 2400, 1800].map((pay) => {
      const paid = Math.min(1200, pay - 1800);
      return choice(
        money(pay),
        [10800, paid, 1200 - paid],
        money(10800 + paid) + ' reaches the pool',
        paid === 1200
          ? 'Your house could be worth less than the mortgage and the pool still receives every dollar.'
          : 'Assume partial payments pass straight through. The pool misses ' +
              money(1200 - paid) +
              ' this month. Later payments or a sale could still recover some of it.',
      );
    }),
  },
  land: {
    title: 'A second borrower at the door',
    question:
      'A bank has ¥100 million committed to a developer. A shop requests ¥30 million to open a branch. Assume the bank can lend only cash it collects today.',
    chart: 'split',
    unit: '¥ million of the original loan',
    labels: ['Still tied up', 'Cash collected', 'Loss recognised'],
    choices: [
      choice(
        'Extend loan',
        [100, 0, 0],
        'No cash for the shop',
        'The developer has time to finish. The bank still bears the risk that the project will fail.',
      ),
      choice(
        'Sell for ¥60m',
        [0, 60, 40],
        'Cash available, ¥40m loss',
        'The sale releases cash but reduces bank capital. A bank short of capital may still have to turn the shop away.',
      ),
      choice(
        'Collect in full',
        [0, 100, 0],
        'Cash and capital intact',
        'Waiting pays off only if the developer can eventually find buyers. A fresh appraisal alone cannot pay the shop’s builders.',
      ),
    ],
  },
  bank: {
    title: 'Who absorbs the loss?',
    question:
      'A bank has 8 million kronor of owner capital. Loans worth 12 million become worthless. Decide who covers the remaining 4 million.',
    chart: 'split',
    unit: 'million kronor',
    labels: ['Owners', 'Creditors', 'Public funds'],
    choices: [
      choice(
        'No guarantee',
        [8, 4, 0],
        'Creditors lose 4 million',
        'In this simplified winding-up, creditors share the loss left after owners lose their entire stake.',
      ),
      choice(
        'Half covered',
        [8, 2, 2],
        'The state pays 2 million',
        'Covering half the shortfall still leaves creditors with a loss.',
      ),
      choice(
        'Fully covered',
        [8, 0, 4],
        'Creditors receive full payment',
        'The guarantee fills the hole. To open the bank again with fresh capital, someone must invest more.',
      ),
    ],
  },
  thrift: {
    title: 'How long can the thrift wait?',
    question:
      'A savings institution starts with $60,000 of capital. Its $1 million mortgage book earns 6% a year. Deposits of the same size renew each year. Choose the deposit rate.',
    chart: 'time',
    unit: '$ thousands of capital',
    labels: ['Start', 'Year 1', 'Year 2', 'Year 3'],
    choices: [5, 8, 9].map((rate) =>
      choice(
        rate + '%',
        [0, 1, 2, 3].map((y) => 60 + y * (6 - rate) * 10),
        rate === 5
          ? 'Capital grows by $10,000 a year'
          : 'Capital runs out in year ' + 60 / ((rate - 6) * 10),
        rate === 9
          ? 'The last bar shows the shortfall if the thrift keeps operating after its capital reaches zero.'
          : 'Every percentage point on $1 million changes annual interest by $10,000. The example excludes defaults, operating costs and new investment.',
      ),
    ),
  },
  presale: {
    title: 'A budget for two sites',
    question:
      'Site A needs ¥60 million more. Site B needs ¥40 million. You have ¥100 million. Choose how much to send to A. Contractors cannot move money between sites.',
    chart: 'sites',
    unit: '¥ million allocated',
    labels: ['A · needs 60', 'B · needs 40'],
    choices: [40, 60, 80].map((a) =>
      choice(
        'A gets ¥' + a + 'm',
        [a, 100 - a],
        a === 60 ? 'Both sites can finish' : 'Site ' + (a < 60 ? 'A' : 'B') + ' is ¥20 million short',
        a === 60
          ? 'Every yuan reaches the project that needs it. Delivery still depends on completing the work.'
          : 'The other site has ¥20 million left over. A developer can have enough money overall while one group of buyers keeps waiting.',
      ),
    ),
  },
  guarantee: {
    title: 'The boundary of a guarantee',
    question:
      'After selling a bank’s assets, depositors face losses of 2% of national output and bondholders another 6%. Choose which claims the government protects.',
    chart: 'split',
    unit: '% of GDP',
    labels: ['Depositors', 'Bondholders', 'State'],
    choices: [
      choice(
        'Neither',
        [2, 6, 0],
        'Private losses total 8% of GDP',
        'This is a comparison of policy choices. Neither country followed this exact example.',
      ),
      choice(
        'Deposits',
        [0, 6, 2],
        'The public bill is 2% of GDP',
        'Customers keep access to savings. Bondholders bear the remaining losses.',
      ),
      choice(
        'Both',
        [0, 0, 8],
        'The public bill rises to 8% of GDP',
        'The loss stays the same. The government now pays the bondholders an additional 6% of GDP.',
      ),
    ],
  },
  peso: {
    title: 'The Friday payments',
    question:
      'The treasury has $60 million. Each Friday, holders of $25 million in maturing bills want dollars unless they renew. Assume no new reserves arrive.',
    chart: 'time',
    unit: '$ million remaining',
    labels: ['Start', 'Week 1', 'Week 2', 'Week 3', 'Week 4'],
    choices: [0, 40, 80].map((rate) => {
      const payment = (25 * (100 - rate)) / 100;
      return choice(
        rate + '% renew',
        [0, 1, 2, 3, 4].map((i) => 60 - i * payment),
        rate === 0
          ? 'The first shortage arrives in week 3'
          : rate === 40
            ? 'The last dollar goes in week 4'
            : '$40 million remains',
        'Each week holders seek ' +
          money(payment) +
          ' million. Negative balances show financing still needed. Renewed bills fall due later.',
      );
    }),
  },
  sovereign: {
    title: 'A new deal on an old loan',
    question:
      'A country owes $1 billion at 10%. It has $120 million of export income after essential imports. Compare three deals for next year. No principal payment falls due that year.',
    chart: 'split',
    unit: '$ million',
    labels: ['Interest paid', 'Available for other imports'],
    choices: [
      [1000, 10],
      [1000, 6],
      [700, 10],
    ].map(([debt, rate], i) => {
      const interest = (debt * rate) / 100;
      return choice(
        ['Extend only', 'Cut rate to 6%', 'Cut debt by 30%'][i],
        [interest, 120 - interest],
        money(debt) + ' million still owed',
        [
          'Moving the deadline leaves the annual interest bill unchanged.',
          'A lower rate frees the most cash this year. The full principal still comes due later.',
          'The country now pays interest on a smaller balance. Compare the remaining balance with the rate cut.',
        ][i],
      );
    }),
  },
  renewal: {
    title: 'Payday and the bank holiday',
    question:
      'Your bank starts Monday with 20 million marks. It owes a foreign lender 50 million on Tuesday and must release 10 million for wages on Wednesday. A factory owes it 50 million.',
    chart: 'time',
    unit: 'million marks after payments',
    labels: ['Mon', 'Tue', 'Wed', 'Thu'],
    choices: [
      choice(
        'Factory pays Mon',
        [70, 20, 10, 10],
        'Both payments clear',
        'The bank has the money before either customer asks for it.',
      ),
      choice(
        'Factory pays Thu',
        [20, -30, -40, 10],
        'The bank needs a 40 million bridge',
        'Negative bars show the funding needed to honour payments on time. The final balance conceals the missed payday.',
      ),
      choice(
        'Lender waits',
        [20, 20, 10, 10],
        'Wages clear on Wednesday',
        'The lender accepts payment on Thursday, after the factory pays. The debt stays the same. Only the order changes.',
      ),
    ],
  },
  underwriting: {
    title: 'The cost of clearing inventory',
    question:
      'Your bank paid £400,000 for bonds it still holds. You can borrow against them at face value in this example, or sell at a discount. Ignore interest.',
    chart: 'ledger',
    unit: '£ thousands',
    labels: ['Cash raised', 'New debt', 'Loss on sale'],
    choices: [
      choice(
        'Borrow',
        [400, 400, 0],
        '£400,000 due later',
        'Keeping the bonds leaves you exposed to the issuer. A lender may refuse to renew before you can sell.',
      ),
      choice(
        'Sell at 90%',
        [360, 0, 40],
        '£40,000 loss today',
        'A buyer pays £90 per £100. You receive less cash but owe no new lender.',
      ),
      choice(
        'Sell at 60%',
        [240, 0, 160],
        '£160,000 loss today',
        'A forced sale in a thin market can destroy the capital that was supposed to protect depositors.',
      ),
    ],
  },
  bond: {
    title: 'The cost of each pound raised',
    question:
      'A bond promises £100 at maturity and £6 each year. Choose a lower bid. How much of the money raised goes on annual interest?',
    chart: 'split',
    unit: 'pounds of face value',
    labels: ['Cash raised', 'Discount'],
    choices: [100, 80, 60].map((price) =>
      choice(
        '£' + price,
        [price, 100 - price],
        600 / price + '% of cash raised each year',
        'Divide £6 by £' +
          price +
          '. The issuer must also repay £100 at maturity. This simple comparison excludes fees and the cost of repaying more than was raised.',
      ),
    ),
  },
  run: {
    title: 'The last hour at the teller’s window',
    question:
      'The trust needs another $100,000 today. It owns loans due tomorrow worth $125,000. Compare waiting, borrowing and selling. Assume every borrower pays tomorrow.',
    chart: 'ledger',
    unit: '$ thousands',
    labels: ['Cash raised today', 'Loans retained', 'Due to lender', 'Loss on sale'],
    choices: [
      choice(
        'Wait',
        [0, 125, 0, 0],
        'The queue cannot be paid today',
        'Tomorrow’s receipts can cover the withdrawal. Customers still have bills due this afternoon.',
      ),
      choice(
        'Borrow',
        [100, 125, 100, 0],
        'The trust keeps $25,000 tomorrow',
        'The lender advances $100,000 against the loans. Collect $125,000 and repay the advance. Ignore overnight interest.',
      ),
      choice(
        'Sell at 80%',
        [100, 0, 0, 25],
        'The trust gives up $25,000',
        'Both deals clear the queue. Selling transfers all of tomorrow’s receipts to the buyer.',
      ),
    ],
  },
  discount: {
    title: 'A loan until Friday',
    question:
      'A firm has £20,000 cash and owes £50,000 today. It borrows the missing £30,000 until Friday. Its only other assets are customer bills due that day.',
    chart: 'ledger',
    unit: '£ thousands on Friday',
    labels: ['Customer receipts', 'Bridge loan due', 'Unpaid balance'],
    choices: [40, 30, 15].map((receipts) =>
      choice(
        'Bills pay £' + receipts + 'k',
        [receipts, 30, Math.max(0, 30 - receipts)],
        receipts === 40
          ? '£10,000 left after repayment'
          : receipts === 30
            ? 'Just enough to repay'
            : 'The lender loses £15,000',
        receipts >= 30
          ? 'The loan bridges a delay. With no interest or fees, the customer bills cover it.'
          : 'The firm started with only £35,000 of realisable assets against £50,000 owed. Borrowing moves the loss to a new creditor.',
      ),
    ),
  },
  bills: {
    title: 'One bill, three signatures',
    question:
      'A holder expects 1,000 guilders. In this simplified chain the buyer pays first, the merchant covers any gap and the guarantor covers the rest. The merchant has 600 guilders.',
    chart: 'split',
    unit: 'guilders reaching the holder',
    labels: ['Buyer', 'Merchant', 'Guarantor'],
    choices: [1000, 500, 0].map((n) => {
      const merchant = Math.min(600, 1000 - n),
        last = 1000 - n - merchant;
      return choice(
        'Buyer pays ' + n,
        [n, merchant, last],
        last ? 'The guarantor must find 400' : 'The guarantor pays nothing',
        last
          ? 'The guarantor could own goods worth far more and still have no cash today. Which goods will the bank accept?'
          : 'The holder receives one payment in total. Adding the face value under each signature would count the same bill three times.',
      );
    }),
  },
  bulb: {
    title: 'After the auction',
    question:
      'The buyer promised 100 guilders. The bulb now fetches 20. Who receives cash today? Assume the grower can resell immediately if the buyer walks away.',
    chart: 'ledger',
    unit: 'guilders',
    labels: ['Buyer pays', 'Resale to another buyer', 'Grower receives'],
    choices: [
      choice(
        'Take delivery',
        [100, 0, 100],
        'The buyer holds a bulb worth 20',
        'The buyer loses 80 at today’s price. The grower receives the promised amount.',
      ),
      choice(
        'Agree a fee',
        [5, 20, 25],
        'The grower receives 75 less than promised',
        'The buyer pays 5 to walk away. The grower resells for 20. The fee is a hypothetical agreement.',
      ),
      choice(
        'Dispute',
        [0, 0, 0],
        'No cash changes hands today',
        'The grower keeps the bulb while the dispute is open. The quoted price tells us little about the eventual settlement.',
      ),
    ],
  },
  notes: {
    title: 'A bank printing its own payment',
    question:
      'The bank has 300 livres in silver backing 1,000 livres in notes. It buys shares with newly printed notes. Half of all notes are then presented for silver.',
    chart: 'split',
    unit: 'livres requested',
    labels: ['Paid in silver', 'Unpaid requests'],
    choices: [0, 500, 1000].map((n) => {
      const requests = (1000 + n) / 2;
      return choice(
        'Issue ' + n,
        [300, requests - 300],
        30000 / requests + '% of requests covered',
        'Holders ask for ' +
          requests.toLocaleString('en-US') +
          ' livres. The bank has shares on its books, but assume it cannot sell them for silver today.',
      );
    }),
  },
  instalments: {
    title: 'Cash today and the whole investment',
    question:
      'You already paid £20 on a £100 subscription. Pay the last £80 and immediately sell the share. How much of your original deposit comes back?',
    chart: 'ledger',
    unit: 'pounds',
    labels: ['Sale price', 'Final payment', 'Total paid'],
    choices: [120, 90, 60].map((price) =>
      choice(
        'Sell for £' + price,
        [price, 80, 100],
        (price >= 80 ? 'Receive £' + (price - 80) : 'Find £' + (80 - price)) + ' net today',
        'Count the £20 already paid. Across both dates you ' +
          (price >= 100 ? 'gain £' + (price - 100) : 'lose £' + (100 - price)) +
          '. The example assumes every instalment is collected.',
      ),
    ),
  },
};
