type Reading = [label: string, href: string];
type Comparison = [slug: string, reason: string];
type Guide = { sources: Reading[]; related: [Comparison, Comparison] };
const fed = (slug: string): Reading => [
  'Federal Reserve History',
  'https://www.federalreservehistory.org/essays/' + slug,
];
const fred = (id: string): Reading => ['FRED data · ' + id, 'https://fred.stlouisfed.org/series/' + id];
const early: Reading = [
  'Peter Garber · Famous First Bubbles',
  'https://mitpress.mit.edu/9780262571531/famous-first-bubbles/',
];

export const connections: Record<string, Guide> = {
  'tulip-mania': {
    sources: [early],
    related: [
      ['south-sea-1720', 'What if only the first instalment has been paid?'],
      ['dot-com-2000', 'Why a useful product can still disappoint its investors.'],
    ],
  },
  'mississippi-1720': {
    sources: [early],
    related: [
      ['south-sea-1720', 'London tried its own swap of public debt for shares.'],
      ['panic-1907', 'What happens when everyone wants cash on the same day?'],
    ],
  },
  'south-sea-1720': {
    sources: [
      early,
      [
        'Bank of England · Slavery and the Bank',
        'https://www.bankofengland.co.uk/-/media/boe/files/museum/slavery-and-the-bank-loan-box-service/notes-for-teachers#page=4',
      ],
    ],
    related: [
      ['mississippi-1720', 'Compare the role of banknotes in the Paris boom.'],
      ['1929-wall-street', 'How a small initial stake can magnify a loss.'],
    ],
  },
  'amsterdam-1763': {
    sources: [
      [
        'New York Fed · The Commercial Credit Crisis of 1763',
        'https://libertystreeteconomics.newyorkfed.org/2014/02/crisis-chronicles-the-commercial-credit-crisis-of-1763-and-todays-tri-party-repo-market/',
      ],
      [
        'Schnabel and Shin · Liquidity and Contagion',
        'https://academic.oup.com/jeea/article-abstract/2/6/929/2281616',
      ],
    ],
    related: [
      ['overend-gurney-1866', 'How a London bill broker ran out of ready cash.'],
      ['gfc-2008', 'Compare the obligations hidden in chains of mortgage credit.'],
    ],
  },
  'latin-america-1825': {
    sources: [
      [
        'Yale Program on Financial Stability · The Bank of England in 1825',
        'https://newbagehot.yale.edu/docs/bank-englands-lending-during-panic-1825',
      ],
    ],
    related: [
      ['barings-1890', 'What if the loan contractor cannot sell the bonds?'],
      ['ldc-debt-1982', 'A later wave of foreign loans came with variable rates.'],
    ],
  },
  'overend-gurney-1866': {
    sources: [
      ['Bank of England · History of the Bank', 'https://www.bankofengland.co.uk/about/history'],
    ],
    related: [
      ['amsterdam-1763', 'Earlier merchants also depended on the sale of bills.'],
      ['panic-1907', 'Who lends in a panic without a central bank?'],
    ],
  },
  'barings-1890': {
    sources: [
      [
        'Baring Archive · Guarantee fund records',
        'https://baringarchive.org.uk/wp-content/uploads/2022/06/the_baring_archive_hc3.pdf#page=73',
      ],
    ],
    related: [
      ['latin-america-1825', 'Why London investors bought overseas bonds.'],
      ['iceland-ireland-2008', 'Compare a private guarantee with a government backstop.'],
    ],
  },
  'panic-1907': {
    sources: [fed('panic-of-1907'), fred('M1109AUSM293NNBR')],
    related: [
      ['overend-gurney-1866', 'Compare the Bank of England’s emergency lending.'],
      ['gfc-2008', 'A century later short-term lenders could run electronically.'],
    ],
  },
  'german-credit-1931': {
    sources: [
      [
        'The German Twin Crisis of 1931 · Journal of Economic History',
        'https://www.cambridge.org/core/journals/journal-of-economic-history/article/abs/german-twin-crisis-of-1931/272861BB5B76373883CE09E00255EE21',
      ],
    ],
    related: [
      ['1929-wall-street', 'What had happened in the American market supplying capital?'],
      ['asia-1997', 'Another generation of banks relied on short-term foreign loans.'],
    ],
  },
  '1929-wall-street': {
    sources: [fed('stock-market-crash-of-1929'), fred('M1109BUSM293NNBR')],
    related: [
      ['black-monday-1987', 'How did another forced sell-off end differently?'],
      ['german-credit-1931', 'Trace the consequences of a retreat in overseas credit.'],
    ],
  },
  'savings-and-loan': {
    sources: [fed('savings-and-loan-crisis')],
    related: [
      ['ldc-debt-1982', 'A rate rise can also hit the borrower first.'],
      ['gfc-2008', 'Follow mortgages sold on to investors instead of held to maturity.'],
    ],
  },
  'ldc-debt-1982': {
    sources: [fed('latin-american-debt-crisis')],
    related: [
      ['mexico-1994', 'Mexico’s next crisis involved a different kind of dollar promise.'],
      ['savings-and-loan', 'How higher rates hurt US lenders at the same time.'],
    ],
  },
  'japan-1990': {
    sources: [
      [
        'Bank for International Settlements · Japan’s growth and deflation',
        'https://www.bis.org/publications/japans-growth-and-deflation-two-lost-decades',
      ],
      fred('NIKKEI225'),
    ],
    related: [
      ['nordics-1990s', 'Compare the pace of bank restructuring after property losses.'],
      ['china-property-2021', 'What changes when buyers pay before construction ends?'],
    ],
  },
  'black-monday-1987': {
    sources: [fed('stock-market-crash-of-1987'), ['Mark Carlson · Market functioning and the Federal Reserve response', 'https://www.federalreserve.gov/pubs/feds/2007/200713/']],
    related: [
      ['1929-wall-street', 'Compare selling triggered by margin calls.'],
      ['crypto-2022', 'How collateral rules can force sales in a falling market.'],
    ],
  },
  'nordics-1990s': {
    sources: [
      [
        'IMF · The Nordic Banking Crisis',
        'https://www.imf.org/en/publications/occasional-papers/issues/2016/12/30/the-nordic-banking-crisis-pitfalls-in-financial-liberalization-pitfalls-in-financial-2561',
      ],
      fred('SPASTT01SEM661N'),
    ],
    related: [
      ['japan-1990', 'How long can a bank postpone recognising losses?'],
      ['iceland-ireland-2008', 'Compare two later approaches to bank guarantees.'],
    ],
  },
  'mexico-1994': {
    sources: [
      ['IMF · Mexico in 1994–95', 'https://www.elibrary.imf.org/display/book/9781589061309/ch006.xml'],
      fred('DEXMXUS'),
    ],
    related: [
      ['ldc-debt-1982', 'Mexico had faced dollar shortages before.'],
      ['asia-1997', 'See the same exchange-rate arithmetic on a private loan.'],
    ],
  },
  'dot-com-2000': {
    sources: [
      [
        'San Francisco Fed · Evaluating the Stock Market',
        'https://www.frbsf.org/research-and-insights/publications/economic-letter/2000/06/evaluating-the-stock-market/',
      ],
      fred('NASDAQCOM'),
    ],
    related: [
      ['gfc-2008', 'How did debt change the consequences of the next US asset boom?'],
      ['tulip-mania', 'Compare the price of a scarce product with expectations of resale.'],
    ],
  },
  'gfc-2008': {
    sources: [
      fed('great-recession-and-its-aftermath'),
      [
        'US Financial Crisis Inquiry Report',
        'https://www.govinfo.gov/features/financial-crisis-inquiry-report',
      ],
      fred('CSUSHPINSA'),
    ],
    related: [
      ['iceland-ireland-2008', 'Two governments faced different choices when bank funding froze.'],
      ['panic-1907', 'A run on short-term borrowing, a century earlier.'],
    ],
  },
  'iceland-ireland-2008': {
    sources: [
      [
        'IMF · Iceland lending case study',
        'https://www.imf.org/en/countries/isl/iceland-lending-case-study',
      ],
      [
        'IMF · Iceland’s banking restructuring',
        'https://www.elibrary.imf.org/view/journals/002/2008/362/article-A001-en.xml',
      ],
      [
        'Central Bank of Ireland · Bank interventions',
        'https://www.centralbank.ie/docs/default-source/publications/quarterly-bulletins/qb-archive/2011/qb4-2011.pdf#page=83',
      ],
    ],
    related: [
      ['gfc-2008', 'How mortgage losses disrupted international funding.'],
      ['nordics-1990s', 'Compare creditor protection with recapitalisation.'],
    ],
  },
  'china-property-2021': {
    sources: [
      [
        'IMF · China’s real estate slowdown',
        'https://www.imf.org/en/news/articles/2024/02/02/cf-chinas-real-estate-sector-managing-the-medium-term-slowdown',
      ],
      [
        'IMF · China country report, 2024',
        'https://www.elibrary.imf.org/view/journals/002/2024/038/article-A001-en.xml',
      ],
    ],
    related: [
      ['japan-1990', 'Why land prices mattered to bank lending.'],
      ['gfc-2008', 'What happens when a completed home is worth less than its mortgage?'],
    ],
  },
  'crypto-2022': {
    sources: [
      [
        'US Department of Justice · FTX fraud case',
        'https://www.justice.gov/archives/opa/pr/samuel-bankman-fried-sentenced-25-years-his-orchestration-multiple-fraudulent-schemes',
      ],
      [
        'US SEC · December 2022 complaint about FTX',
        'https://www.sec.gov/newsroom/press-releases/2022-219',
      ],
    ],
    related: [
      ['black-monday-1987', 'When a rule designed to limit losses triggers more selling.'],
      ['panic-1907', 'Why customers rush to withdraw when they doubt a custodian.'],
    ],
  },
  'repo-2019': {
    sources: [
      ['Federal Reserve · What happened in money markets in September 2019?', 'https://www.federalreserve.gov/econres/notes/feds-notes/what-happened-in-money-markets-in-september-2019-20200227.html'],
      ['New York Fed · How overnight reference rates are calculated', 'https://www.newyorkfed.org/markets/reference-rates/additional-information-about-reference-rates'],
      ['Federal Reserve · October 2019 policy implementation statement', 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20191011a.htm'],
    ],
    related: [
      ['panic-1907', 'A trust company has valuable loans but needs cash before the doors close.'],
      ['gfc-2008', 'What happens when lenders also doubt the value of the collateral?'],
    ],
  },
};
