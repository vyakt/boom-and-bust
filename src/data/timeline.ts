export interface TimelineEntry {
  years: string;
  title: string;
  slug?: string;
  dataDir?: string;
  tier: 1 | 2;
  blurb: string;
}

export const TIMELINE: TimelineEntry[] = [
  { years: "1636–37", title: "Tulip Mania", tier: 1, blurb: "Rare bulb futures in Haarlem taverns reach the price of canal houses, then go to nothing in a February." },
  { years: "1719–20", title: "The Mississippi Bubble", tier: 1, blurb: "John Law fuses a bank and a colonial monopoly in Paris; printing shares with printed money works until it doesn’t." },
  { years: "1720", title: "The South Sea Bubble", tier: 1, blurb: "London’s debt-for-equity scheme mints instant fortunes; Newton sells early, buys back at the top." },
  { years: "1763", title: "The Amsterdam Crisis", tier: 2, blurb: "Peace after the Seven Years’ War collapses wartime commodity finance and the De Neufville house with it." },
  { years: "1825", title: "The Latin America Loan Bust", tier: 2, blurb: "London lends to new republics — including one that does not exist — and the Bank of England learns crisis lending." },
  { years: "1866", title: "Overend Gurney", tier: 2, blurb: "The Corner House, London’s biggest discount house, fails on Black Friday; Bagehot draws the lesson." },
  { years: "1890", title: "The Barings Crisis", tier: 2, blurb: "Argentine loans nearly sink Britain’s grandest bank; a rescue syndicate invents the orderly bailout." },
  { years: "1907", title: "The Panic of 1907", tier: 2, blurb: "Trust companies crack in New York and J.P. Morgan plays central banker; the Fed is born of the embarrassment." },
  { years: "1921–32", title: "The Great Crash", slug: "1929-wall-street", dataDir: "1929", tier: 1, blurb: "Call loans feed the Coolidge bull market until October 1929; the Dow loses 89% and takes 25 years to recover." },
  { years: "1920s–31", title: "The German Credit Wave", tier: 2, blurb: "Reparations, US loans, and a fragile banking system make Central Europe the epicenter of 1931." },
  { years: "1982", title: "The LDC Debt Crisis", tier: 2, blurb: "Petrodollars recycled to developing countries stop flowing; Mexico’s August default opens a lost decade." },
  { years: "1985–90", title: "Japan's Twin Bubbles", tier: 1, blurb: "Land under the Imperial Palace outvalues California; the Nikkei’s 1989 peak stands unbeaten for 34 years." },
  { years: "1987", title: "Black Monday", tier: 2, blurb: "Portfolio insurance turns a bad week into −23% in a single day — the largest one-day crash on record." },
  { years: "1980s–90s", title: "The US S&L Crisis", tier: 2, blurb: "Deregulated thrifts gamble for resurrection with insured deposits; over a thousand fail." },
  { years: "1990–94", title: "The Nordic Banking Crises", tier: 1, blurb: "Financial liberalization lights property booms in Finland, Sweden, and Norway; all three banking systems burn." },
  { years: "1994–95", title: "The Mexican Peso Crisis", tier: 1, blurb: "Tesobonos and a crawling peg meet a sudden stop; the first crisis of the twenty-first century arrives early." },
  { years: "1997–98", title: "The Asian Financial Crisis", tier: 1, blurb: "Miracle economies discover their dollar debts double when the baht, rupiah, and won break." },
  { years: "1995–2002", title: "The Dot-Com Bubble", tier: 1, blurb: "Eyeballs replace earnings as the NASDAQ quintuples, then gives four-fifths of it back." },
  { years: "2002–09", title: "The Global Financial Crisis", tier: 1, blurb: "Subprime mortgages, securitized and leveraged, take down Wall Street; the lender of last resort goes global." },
  { years: "2008–11", title: "Iceland & Ireland", tier: 2, blurb: "Two small countries let their banks outgrow their economies eightfold; both learn what \"too big to save\" means." },
  { years: "2018–22", title: "The Crypto Mania", slug: "crypto-2022", dataDir: "crypto", tier: 1, blurb: "Digital scarcity plus leverage plus stablecoin alchemy: a $3 trillion market round-trips in two years." },
  { years: "2021–", title: "China's Real Estate Long Squeeze", tier: 2, blurb: "The biggest asset class on earth — Chinese property — meets three red lines; Evergrande is only the start." },
];
