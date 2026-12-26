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
  { years: "1636–37", title: "Tulip Mania", slug: "tulip-mania", dataDir: "tulip", tier: 1, country: "Netherlands", place: "Haarlem", coords: [4.64, 52.38], blurb: "What happens to a winter contract when the spring buyer disappears?" },
  { years: "1719–20", title: "The Mississippi Bubble", slug: "mississippi-1720", dataDir: "mississippi", tier: 1, country: "France", place: "Paris", coords: [2.35, 48.86], blurb: "John Law’s bank supported company shares by issuing notes. Who would supply the silver when holders wanted to cash out?" },
  { years: "1720", title: "The South Sea Bubble", slug: "south-sea-1720", dataDir: "south-sea", tier: 1, country: "United Kingdom", place: "London", coords: [-0.13, 51.51], blurb: "London investors paid for shares in instalments. Later payments came due as prices fell." },
  { years: "1763", title: "The Amsterdam Crisis", slug: "amsterdam-1763", tier: 2, country: "Netherlands", place: "Amsterdam", coords: [4.9, 52.37], blurb: "A cargo of grain could leave several banks on the hook for the same bill." },
  { years: "1825", title: "The Latin America Loan Bust", slug: "latin-america-1825", tier: 2, country: "Latin America", place: "Latin America", coords: [-70, -10], blurb: "Investors in London bought bonds issued by new republics. How much of the money reached the borrowers?" },
  { years: "1866", title: "Overend Gurney", slug: "overend-gurney-1866", tier: 2, country: "United Kingdom", place: "London", coords: [-0.13, 51.51], blurb: "Overend Gurney borrowed on demand and invested for years. Its failure tested the Bank of England." },
  { years: "1890", title: "The Barings Crisis", slug: "barings-1890", tier: 2, country: "Argentina", place: "Buenos Aires", coords: [-58.38, -34.6], blurb: "When investors rejected Argentine bonds, Baring Brothers had to pay for the unsold issue." },
  { years: "1907", title: "The Panic of 1907", slug: "panic-1907", tier: 2, country: "United States", place: "New York", coords: [-74.01, 40.71], blurb: "A failed attempt to corner a copper stock brought depositors to the doors of a New York trust." },
  { years: "1920s–31", title: "The German Credit Wave", slug: "german-credit-1931", tier: 2, country: "Germany", place: "Berlin", coords: [13.4, 52.52], blurb: "Foreign loans came due long before German factories could earn the money to repay them." },
  { years: "1921–32", title: "The Great Crash", slug: "1929-wall-street", dataDir: "1929", tier: 1, country: "United States", place: "New York", coords: [-74.01, 40.71], blurb: "Buying shares with borrowed money turned a market decline into a series of forced sales." },
  { years: "1980s–90s", title: "The US S&L Crisis", slug: "savings-and-loan", tier: 2, country: "United States", place: "Texas", coords: [-96.8, 32.78], blurb: "How could a savings institution lose money even when every homeowner paid on time?" },
  { years: "1982", title: "The Latin American Debt Crisis", slug: "ldc-debt-1982", tier: 2, country: "Mexico", place: "Mexico City", coords: [-99.13, 19.43], blurb: "When US interest rates rose, Latin American governments needed more dollars to pay their creditors." },
  { years: "1985–90", title: "Japan’s Twin Bubbles", slug: "japan-1990", dataDir: "japan", tier: 1, country: "Japan", place: "Tokyo", coords: [139.69, 35.69], blurb: "Banks lent against land and held shares. What happened when both markets fell?" },
  { years: "1987", title: "Black Monday", slug: "black-monday-1987", tier: 2, country: "United States", place: "New York", coords: [-74.01, 40.71], blurb: "A strategy to protect pensions from falling prices added to a rush of sell orders." },
  { years: "1990–94", title: "The Nordic Banking Crises", slug: "nordics-1990s", dataDir: "nordics", tier: 1, country: "Nordics", place: "Stockholm", coords: [18.07, 59.33], blurb: "Property losses spread through banks in Norway, Sweden and Finland. Who would cover them?" },
  { years: "1994–95", title: "The Mexican Peso Crisis", slug: "mexico-1994", dataDir: "mexico", tier: 1, country: "Mexico", place: "Mexico City", coords: [-99.13, 19.43], blurb: "Mexico protected bondholders against a falling peso. That left the government carrying the risk." },
  { years: "1995–2002", title: "The Dot-Com Bubble", slug: "dot-com-2000", dataDir: "dot-com", tier: 1, country: "United States", place: "San Francisco", coords: [-122.42, 37.77], blurb: "A fast-growing website could spend its last dollar just as investors stopped buying new shares." },
  { years: "1997–98", title: "The Asian Financial Crisis", slug: "asia-1997", dataDir: "asia", tier: 1, country: "East Asia", place: "Bangkok", coords: [100.5, 13.76], blurb: "A Bangkok landlord owes a million dollars. How much rent will it take to pay the bank after the baht falls?" },
  { years: "2002–09", title: "The Global Financial Crisis", slug: "gfc-2008", dataDir: "gfc", tier: 1, country: "United States", place: "New York", coords: [-74.01, 40.71], blurb: "How did falling home prices turn into a run on banks that financed mortgage securities?" },
  { years: "2008–11", title: "Iceland & Ireland", slug: "iceland-ireland-2008", tier: 2, country: "Iceland & Ireland", place: "Reykjavík", coords: [-21.94, 64.15], blurb: "Two governments faced banks much larger than their economies. Which debts would they protect?" },
  { years: "2015–", title: "China’s Real Estate Long Squeeze", slug: "china-property-2021", tier: 2, country: "China", place: "Shenzhen", coords: [114.06, 22.54], blurb: "Buyers started paying mortgages before their apartments were built. Then the money for construction ran short." },
  { years: "2018–22", title: "The Crypto Mania", slug: "crypto-2022", dataDir: "crypto", tier: 1, country: "Global", place: "Nassau", coords: [-77.34, 25.06], blurb: "Falling token prices exposed risky loans. Withdrawal demands tested whether exchanges still held their customers’ assets." },
  { years: "2019", title: "The US Repo Crisis", slug: "repo-2019", tier: 2, country: "United States", place: "New York", coords: [-74.01, 40.71], blurb: "Dealers had Treasury bonds to pledge. Why did the cost of borrowing cash against them more than double overnight?" },
];
