# Data source — The Mexican Peso Crisis 1994–95

- Series: Mexican new pesos per US dollar, monthly (last daily fix per
  month), 1993-11 to 1996-12.
- Source: Federal Reserve H.10 via FRED, series DEXMXUS,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXMXUS.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: an exchange rate, not an asset price — the line rising means the
  peso weakening; the chart title states this. FRED’s series begins
  1993-11, so the pre-1993 reform boom is narrated in text only. The peso
  depreciation quoted on the page is computed from the Fed’s daily H.10
  fixes: the last pre-devaluation fix (1994-12-19, 3.4662) against the
  weakest 1995 monthly fix in this series (7.74), a fall of 55%. The
  charted series is monthly, so its December 1994 point (5.00) already
  reflects the devaluation.
