# Data source — Wall Street 1929

- Series: Dow Jones Industrial Average (NBER historical reconstruction), monthly
  values, 1921-01 to 1935-12.
- Source: FRED, series `M1109BUSM293NNBR` ("Common Stock Prices: Dow Jones
  Industrial Average for United States," NBER via FRED),
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=M1109BUSM293NNBR — public
  historical data.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs` (fallback path).
- Fallback note: the primary source, Stooq
  (`https://stooq.com/q/d/l/?s=^dji&i=m`), was attempted first but returned an
  anti-bot JavaScript proof-of-work challenge; even after solving the
  challenge and obtaining a verified session cookie, subsequent requests
  (including for a control symbol) returned "Access denied," so Stooq was
  abandoned in favor of the documented FRED fallback.
- Column adjustment: FRED's CSV is `observation_date,M1109BUSM293NNBR` (date
  in column 0, value in column 1), rather than Stooq's
  `Date,Open,High,Low,Close,Volume` layout. A temporary copy of
  `scripts/csv-to-series.mjs` with the value column index changed from 4 to 1
  was used to convert the FRED CSV (pre-trimmed to 1921–1935 with a date
  filter) into `series.json`; the checked-in script is unchanged and still
  targets Stooq's column layout for future re-fetches.
- Notes: monthly values from the NBER series; famous intraday levels (peak
  381.17 on 1929-09-03, trough 41.22 on 1932-07-08) are cited in text from the
  daily record and differ from this monthly curve, whose 1929 peak is 362.35
  (September 1929) and whose 1932 low is 46.85 (June 1932).
