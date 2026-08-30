export interface TimelineEntry {
  years: string;
  title: string;
  slug?: string;
  dataDir?: string;
  tier: 1 | 2;
  blurb: string;
  place: string;
  country: string;
  /** [longitude, latitude] of the crisis epicenter */
  coords: [number, number];
}

export const TIMELINE: TimelineEntry[] = [
  { years: "1636–37", title: "Tulip Mania", slug: "tulip-mania", dataDir: "tulip", tier: 1, country: "Netherlands", place: "Haarlem", coords: [4.64, 52.38], blurb: "Rare bulb futures in Haarlem taverns reach the price of canal houses, then go to nothing in a February." },
  { years: "1719–20", title: "The Mississippi Bubble", slug: "mississippi-1720", dataDir: "mississippi", tier: 1, country: "France", place: "Paris", coords: [2.35, 48.86], blurb: "John Law fuses a bank and a colonial monopoly in Paris; printing shares with printed money works until it doesn’t." },
  { years: "1720", title: "The South Sea Bubble", slug: "south-sea-1720", dataDir: "south-sea", tier: 1, country: "United Kingdom", place: "London", coords: [-0.13, 51.51], blurb: "London’s debt-for-equity scheme mints instant fortunes; Newton sells early, buys back at the top." },
  { years: "1763", title: "The Amsterdam Crisis", slug: "amsterdam-1763", tier: 2, country: "Netherlands", place: "Amsterdam", coords: [4.9, 52.37], blurb: "Peace after the Seven Years’ War collapses wartime commodity finance and the De Neufville house with it." },
  { years: "1825", title: "The Latin America Loan Bust", slug: "latin-america-1825", tier: 2, country: "Latin America", place: "Latin America", coords: [-70, -10], blurb: "London lends to new republics — including one that does not exist — and the Bank of England learns crisis lending." },
  { years: "1866", title: "Overend Gurney", slug: "overend-gurney-1866", tier: 2, country: "United Kingdom", place: "London", coords: [-0.13, 51.51], blurb: "The Corner House, London’s biggest discount house, fails on Black Friday; Bagehot draws the lesson." },
  { years: "1890", title: "The Barings Crisis", slug: "barings-1890", tier: 2, country: "Argentina", place: "Buenos Aires", coords: [-58.38, -34.6], blurb: "Argentine loans nearly sink Britain’s grandest bank; a rescue syndicate invents the orderly bailout." },
  { years: "1907", title: "The Panic of 1907", slug: "panic-1907", tier: 2, country: "United States", place: "New York", coords: [-74.01, 40.71], blurb: "Trust companies crack in New York and J.P. Morgan plays central banker; the Fed is born of the embarrassment." },
  { years: "1921–32", title: "The Great Crash", slug: "1929-wall-street", dataDir: "1929", tier: 1, country: "United States", place: "New York", coords: [-74.01, 40.71], blurb: "Call loans feed the Coolidge bull market until October 1929; the Dow loses 89% and takes 25 years to recover." },
  { years: "1920s–31", title: "The German Credit Wave", slug: "german-credit-1931", tier: 2, country: "Germany", place: "Berlin", coords: [13.4, 52.52], blurb: "Reparations, US loans, and a fragile banking system make Central Europe the epicenter of 1931." },
  { years: "1982", title: "The LDC Debt Crisis", slug: "ldc-debt-1982", tier: 2, country: "Mexico", place: "Mexico City", coords: [-99.13, 19.43], blurb: "Petrodollars recycled to developing countries stop flowing; Mexico’s August default opens a lost decade." },
  { years: "1985–90", title: "Japan’s Twin Bubbles", slug: "japan-1990", dataDir: "japan", tier: 1, country: "Japan", place: "Tokyo", coords: [139.69, 35.69], blurb: "Land under the Imperial Palace outvalues California; the Nikkei’s 1989 peak stands unbeaten for 34 years." },
  { years: "1987", title: "Black Monday", slug: "black-monday-1987", tier: 2, country: "United States", place: "New York", coords: [-74.01, 40.71], blurb: "Portfolio insurance turns a bad week into −23% in a single day — the largest one-day crash on record." },
  { years: "1980s–90s", title: "The US S&L Crisis", slug: "savings-and-loan", tier: 2, country: "United States", place: "Texas", coords: [-96.8, 32.78], blurb: "Deregulated thrifts gamble for resurrection with insured deposits; over a thousand fail." },
  { years: "1990–94", title: "The Nordic Banking Crises", slug: "nordics-1990s", dataDir: "nordics", tier: 1, country: "Nordics", place: "Stockholm", coords: [18.07, 59.33], blurb: "Financial liberalization lights property booms in Finland, Sweden, and Norway; all three banking systems burn." },
  { years: "1994–95", title: "The Mexican Peso Crisis", slug: "mexico-1994", dataDir: "mexico", tier: 1, country: "Mexico", place: "Mexico City", coords: [-99.13, 19.43], blurb: "Tesobonos and a crawling peg meet a sudden stop; the first crisis of the twenty-first century arrives early." },
  { years: "1997–98", title: "The Asian Financial Crisis", slug: "asia-1997", dataDir: "asia", tier: 1, country: "East Asia", place: "Bangkok", coords: [100.5, 13.76], blurb: "Miracle economies discover their dollar debts double when the baht, rupiah, and won break." },
  { years: "1995–2002", title: "The Dot-Com Bubble", slug: "dot-com-2000", dataDir: "dot-com", tier: 1, country: "United States", place: "San Francisco", coords: [-122.42, 37.77], blurb: "Eyeballs replace earnings as the NASDAQ quintuples, then gives four-fifths of it back." },
  { years: "2002–09", title: "The Global Financial Crisis", slug: "gfc-2008", dataDir: "gfc", tier: 1, country: "United States", place: "New York", coords: [-74.01, 40.71], blurb: "Subprime mortgages, securitized and leveraged, take down Wall Street; the lender of last resort goes global." },
  { years: "2008–11", title: "Iceland & Ireland", slug: "iceland-ireland-2008", tier: 2, country: "Iceland & Ireland", place: "Reykjavík", coords: [-21.94, 64.15], blurb: "Two small countries let their banks outgrow their economies eightfold; both learn what \"too big to save\" means." },
  { years: "2018–22", title: "The Crypto Mania", slug: "crypto-2022", dataDir: "crypto", tier: 1, country: "Global", place: "Nassau", coords: [-77.34, 25.06], blurb: "Digital scarcity plus leverage plus stablecoin alchemy: a $3 trillion market round-trips in two years." },
  { years: "2021–", title: "China’s Real Estate Long Squeeze", slug: "china-property-2021", tier: 2, country: "China", place: "Shenzhen", coords: [114.06, 22.54], blurb: "The biggest asset class on earth — Chinese property — meets three red lines; Evergrande is only the start." },
];
