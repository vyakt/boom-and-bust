# Data source — The Asian Financial Crisis 1997–98

- Series: Thai baht per US dollar, monthly (last daily fix per month),
  1994-01 to 1999-12.
- Source: Federal Reserve H.10 via FRED, series DEXTHUS,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXTHUS.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: an exchange rate — the line rising means the baht weakening; the
  chart title states this. The baht stands in for the regional crisis
  (rupiah and won fell further). The depreciation quoted on the page is
  computed from this exact series (June 1997 fix vs. weakest monthly fix).
