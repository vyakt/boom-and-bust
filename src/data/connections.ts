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
  'railroad-1873': {
    sources: [
      [
        'Federal Reserve History · Banking panics',
        'https://www.federalreservehistory.org/essays/banking-panics-of-the-gilded-age',
      ],
    ],
    related: [
      ['barings-1890', 'An issuing bank gets stuck with unsold bonds.'],
      ['dot-com-2000', 'New capacity can outpace paying customers.'],
    ],
  },
  'herstatt-1974': {
    sources: [
      ['BIS · Foreign exchange settlement risk', 'https://www.bis.org/publications/qr-202212/fx-settlement-risk-unsettled-issue'],
    ],
    related: [
      ['amsterdam-1763', 'A broken payment travels through a chain of banks.'],
      ['repo-2019', 'The timing of settlement changes who needs cash.'],
    ],
  },
  'india-1991': {
    sources: [
      ['RBI · Gold pledged abroad', 'https://rbi.org.in/Scripts/bs_viewcontent.aspx?Id=624'],
      ['RBI · India and gold', 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=13843'],
      ['RBI · External payments and reform', 'https://rbi.org.in/scripts/BS_SpeechesView.aspx?Id=319'],
    ],
    related: [
      ['asia-1997', 'Compare the cost of paying a dollar loan in baht.'],
      ['india-taper-2013', 'See how a change in foreign investment affected the rupee again.'],
    ],
  },
  'black-wednesday-1992': {
    sources: [
      [
        'Bank of England · Monetary policy in 1992',
        'https://www.bankofengland.co.uk/-/media/boe/files/quarterly-bulletin/1992/operation-of-monetary-policy-qb-1992-q4.pdf',
      ],
    ],
    related: [
      ['asia-1997', 'Follow a second currency defence in Thailand.'],
      ['india-1991', 'Compare two uses of scarce foreign reserves.'],
    ],
  },
  'mehta-1992': {
    sources: [
      [
        'Janakiraman Committee · Reports on securities transactions',
        'https://the1991project.com/sites/default/files/2023-07/1992-93%20Janakiraman%20Committee%20Reports.PDF#page=39',
      ],
      [
        'RBI · Janakiraman Committee interim report',
        'https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=52825',
      ],
      [
        'RBI · Government securities market, section 3.10',
        'https://www.rbi.org.in/Scripts/PublicationReportDetails.aspx?ID=106',
      ],
    ],
    related: [
      ['amsterdam-1763', 'A signature stands between the buyer and an underlying asset.'],
      ['herstatt-1974', 'Compare missing securities with a missing currency payment.'],
    ],
  },
  'ltcm-1998': {
    sources: [
      [
        'Federal Reserve History · Near failure of LTCM',
        'https://www.federalreservehistory.org/essays/ltcm-near-failure',
      ],
    ],
    related: [
      ['uk-gilts-2022', 'A hedge needs fresh collateral at the worst possible time.'],
      ['treasuries-2025', 'Compare another leveraged bet on the gap between two prices.'],
    ],
  },
  'argentina-2001': {
    sources: [
      [
        'IMF · Argentine banking system',
        'https://www.imf.org/external/pubs/ft/scr/2005/cr05236.pdf',
      ],
      [
        'IMF · Argentina Article IV consultation',
        'https://www.imf.org/external/pubs/ft/scr/2003/cr03226.pdf',
      ],
    ],
    related: [
      ['mexico-1994', 'See who took the currency risk on Mexican debt.'],
      ['black-wednesday-1992', 'Compare two very different exits from currency commitments.'],
    ],
  },
  'euro-2010': {
    sources: [
      [
        'IMF · Greek debt restructuring',
        'https://www.imf.org/-/media/files/publications/cr/2017/cr1744.pdf#page=45',
      ],
      [
        'ECB · Deleveraging and monetary policy',
        'https://www.ecb.europa.eu/press/key/date/2012/html/sp121126_1.en.html',
      ],
      [
        'ECB · Outright Monetary Transactions',
        'https://www.ecb.europa.eu/press/pr/date/2012/html/pr120906_1.en.html',
      ],
    ],
    related: [
      ['iceland-ireland-2008', 'Ireland shows how bank losses travel to the state.'],
      ['ghana-2022', 'A domestic debt exchange reaches bank portfolios.'],
    ],
  },
  'india-taper-2013': {
    sources: [
      [
        'RBI Bulletin · Taper tantrum and liquidity measures',
        'https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=22929',
      ],
    ],
    related: [
      ['india-1991', 'Compare a shortage of reserves with a sudden portfolio exit.'],
      ['asia-1997', 'A weaker currency hurts someone owing dollars too.'],
    ],
  },
  'ilfs-2018': {
    sources: [
      [
        'Government of India · Replacement of the IL&FS board',
        'https://www.pib.gov.in/newsite/PrintRelease.aspx?relid=183864',
      ],
      [
        'RBI · Funding after the IL&FS default',
        'https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=19658',
      ],
      [
        'IMF · India’s financial system, chapter 3',
        'https://www.elibrary.imf.org/downloadpdf/display/book/9798400223525/CH003.pdf#page=14',
      ],
    ],
    related: [
      ['franklin-2020', 'Trace the problem from a lender to its investors.'],
      ['overend-gurney-1866', 'Short borrowing once financed long projects in London.'],
    ],
  },
  'dash-2020': {
    sources: [
      [
        'Federal Reserve · Treasury market trading in March',
        'https://www.federalreserve.gov/econres/notes/feds-notes/what-do-quoted-spreads-tell-us-about-machine-trading-market-stress-march-2020-20200925.html',
      ],
      [
        'Federal Reserve · March 23 decision',
        'https://www.federalreserve.gov/newsevents/pressreleases/monetary20200323b.htm',
      ],
      ['Federal Reserve · Daily ten-year yield', 'https://fred.stlouisfed.org/series/DGS10'],
    ],
    related: [
      ['repo-2019', 'Compare borrowing against Treasuries with selling them outright.'],
      ['treasuries-2025', 'See another reversal in long yields.'],
    ],
  },
  'franklin-2020': {
    sources: [
      [
        'Supreme Court of India · Distribution order',
        'https://api.sci.gov.in/officereport/2020/25496/25496_2020_2021-02-09.pdf#page=3',
      ],
      [
        'SEBI archive · Winding-up litigation',
        'https://www.sebi.gov.in/sebi_data/attachdocs/jul-2021/1625657378988.pdf#page=15',
      ],
    ],
    related: [
      ['ilfs-2018', 'See the borrower’s side of a withdrawal of credit.'],
      ['dash-2020', 'Even government bonds could become difficult to sell quickly.'],
    ],
  },
  'uk-gilts-2022': {
    sources: [
      [
        'Bank of England · Gilt purchase totals',
        'https://www.bankofengland.co.uk/news/2022/november/boe-demand-led-approach-to-unwind-recent-financial-stability-gilt-purchases',
      ],
      [
        'Bank of England · Financial Stability Report',
        'https://www.bankofengland.co.uk/financial-stability-report/2022/december-2022',
      ],
      [
        'Bank of England · Completion of sales',
        'https://www.bankofengland.co.uk/news/2023/january/boe-completes-unwind-of-recent-financial-stability-gilt-purchases',
      ],
    ],
    related: [
      ['ltcm-1998', 'A crowded trade puts pressure on collateral.'],
      ['black-monday-1987', 'A protection strategy can create another round of selling.'],
    ],
  },
  'ghana-2022': {
    sources: [
      [
        'IMF · Ghana programme and domestic debt exchange',
        'https://www.imf.org/-/media/files/publications/cr/2023/english/1ghaea2023001.pdf#page=22',
      ],
    ],
    related: [
      ['euro-2010', 'Government debt sits on bank balance sheets.'],
      ['ldc-debt-1982', 'Compare negotiation with overseas bank creditors.'],
    ],
  },
  'svb-2023': {
    sources: [
      [
        'Federal Reserve · Review of Silicon Valley Bank',
        'https://www.federalreserve.gov/publications/2023-April-SVB-Key-Takeaways.htm',
      ],
      [
        'Federal Reserve · May 2023 stability report',
        'https://www.federalreserve.gov/publications/files/financial-stability-report-20230508.pdf#page=42',
      ],
      [
        'FDIC · Deposit protection',
        'https://www.fdic.gov/sites/default/files/2024-03/2023-05-11-notice-dis-a-mem.pdf#page=2',
      ],
    ],
    related: [
      ['savings-and-loan', 'See how rising rates undermine older fixed-rate assets.'],
      ['credit-suisse-2023', 'Compare another bank facing rapid withdrawals.'],
    ],
  },
  'credit-suisse-2023': {
    sources: [
      [
        'Swiss Federal Administrative Court · AT1 litigation',
        'https://www.bvger.ch/en/newsroom/media-releases/suspension-of-at1-cases-2443',
      ],
      [
        'FINMA · Lessons from Credit Suisse',
        'https://www.finma.ch/en/news/2023/12/20231219-mm-cs-bericht/',
      ],
      [
        'FINMA · March 2023 AT1 decision',
        'https://www.finma.ch/en/news/2023/03/20230323-mm-at1-kapitalinstrumente',
      ],
    ],
    related: [
      ['svb-2023', 'Follow a concentrated run in California.'],
      ['iceland-ireland-2008', 'Compare the risks a government accepts when supporting banks.'],
    ],
  },
  'treasuries-2025': {
    sources: [
      [
        'New York Fed · Treasury market liquidity in 2025',
        'https://libertystreeteconomics.newyorkfed.org/2025/11/how-has-treasury-market-liquidity-fared-in-2025/',
      ],
      [
        'BIS · Policy discussion of swap spreads',
        'https://www.bis.org/speeches/20250701-unintended-policy-shifts-and-unexpected-consequences',
      ],
      ['Federal Reserve · Daily ten-year yield', 'https://fred.stlouisfed.org/series/DGS10'],
    ],
    related: [
      ['dash-2020', 'Compare the size and timing of an earlier Treasury reversal.'],
      ['ltcm-1998', 'Follow a leveraged trade when relative prices move apart.'],
    ],
  },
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
    sources: [
      fed('stock-market-crash-of-1987'),
      [
        'Mark Carlson · Market functioning and the Federal Reserve response',
        'https://www.federalreserve.gov/pubs/feds/2007/200713/',
      ],
    ],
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
      [
        'Federal Reserve · What happened in money markets in September 2019?',
        'https://www.federalreserve.gov/econres/notes/feds-notes/what-happened-in-money-markets-in-september-2019-20200227.html',
      ],
      [
        'New York Fed · How overnight reference rates are calculated',
        'https://www.newyorkfed.org/markets/reference-rates/additional-information-about-reference-rates',
      ],
      [
        'Federal Reserve · October 2019 policy implementation statement',
        'https://www.federalreserve.gov/newsevents/pressreleases/monetary20191011a.htm',
      ],
    ],
    related: [
      ['panic-1907', 'A trust company has valuable loans but needs cash before the doors close.'],
      ['gfc-2008', 'What happens when lenders also doubt the value of the collateral?'],
    ],
  },
};
