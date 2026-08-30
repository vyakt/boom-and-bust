# Data source — The Global Financial Crisis 2002–09

- Series: S&P CoreLogic Case-Shiller US National Home Price Index (NSA),
  monthly, 1998-01 to 2012-12.
- Source: S&P Dow Jones Indices via FRED, series CSUSHPINSA,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=CSUSHPINSA.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: the chart shows the bubble’s underlying asset — houses — rather
  than equities; the S&P 500’s −57% (Oct 2007 – Mar 2009) is cited in
  text from the daily record. Case-Shiller publishes with a two-month lag;
  dates are index months.
