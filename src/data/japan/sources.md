# Data source — Japan’s Twin Bubbles 1985–2003

- Series: Nikkei 225 stock average, monthly (last daily close per month),
  1980-01 to 2003-12.
- Source: FRED series NIKKEI225 (Nikkei Industry Research Institute via
  FRED), https://fred.stlouisfed.org/graph/fredgraph.csv?id=NIKKEI225.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: the famous 1989-12-29 record close (38,915.87) and 2003-04-28
  trough (7,607.88) are daily records. Monthly sampling takes the last
  close of each month, so it lands exactly on the peak (1989-12-29 was
  December’s last trading day) and at 7,831.42 for April 2003, a little
  above the intramonth trough. Land prices — the other twin — are
  narrated in text from the book’s account, not charted.
