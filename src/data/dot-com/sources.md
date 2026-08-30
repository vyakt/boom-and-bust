# Data source — The Dot-Com Bubble 1995–2002

- Series: NASDAQ Composite index, monthly (last daily close per month),
  1994-01 to 2003-12.
- Source: NASDAQ OMX via FRED, series NASDAQCOM,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=NASDAQCOM.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: the famous intraday records (peak 5,132.52 on 2000-03-10; close
  5,048.62; trough 1,114.11 on 2002-10-09) are daily values; monthly
  closes land near them and the text cites the daily record.
