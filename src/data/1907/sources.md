# Data source — The Panic of 1907

- Series: Dow Jones Industrial Average (NBER historical series), monthly,
  1903-01 to 1912-12.
- Source: NBER via FRED, series M1109AUSM293NNBR,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=M1109AUSM293NNBR — the
  same NBER macrohistory Dow table used for the 1929 flagship page, whose
  earlier segment this is.
- Series-ID correction: the task brief specified M1109BUSM293NNBR (the series
  the 1929 page uses). That segment was fetched first and begins at 1914-12,
  so it returned zero rows for the 1903–1912 window and cannot cover 1907.
  M1109AUSM293NNBR is the preceding segment of the same NBER table, covering
  1897-01 to 1916-09. Nothing else about the fetch, window, or validation was
  changed.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: monthly observations, so the chart shows the shape of the 1906–07
  decline rather than the daily extremes of October 1907. The drawdown
  quoted on the page is computed from this exact series: peak 98.70
  (1906-01) to trough 55.75 (1907-11), −44%. The commonly cited −37% to −48%
  range for 1907 depends on whether daily or monthly figures are used; the
  page quotes the figure this series produces.
