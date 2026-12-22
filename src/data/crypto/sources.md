# Data source — Crypto 2018–2023

- Series: Bitcoin/USDT (Binance), weekly closes, 2018-10-01 to 2023-12-25 (274 points).
- Source: Binance public REST API, weekly klines for the BTCUSDT spot pair —
  `https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1w&startTime=1538352000000&endTime=1704067200000&limit=1000`
  — a no-auth, public market-data endpoint; each row's `Close` (kline field
  index 4) is used as the weekly closing price.
- Retrieved: 2026-08-30. The kline JSON was reshaped locally into a
  Stooq-layout CSV (`Date,Open,High,Low,Close,Volume`, one row per week, the
  partial week starting 2024-01-01 dropped) and then run through
  `scripts/csv-to-series.mjs` unmodified, since Binance's kline field order
  (open, high, low, close, volume) lines up with that script's expected
  columns.
- Fallback chain actually attempted, in order:
  1. **Stooq** (`https://stooq.com/q/d/l/?s=btcusd&i=w`) — blocked by the same
     anti-bot JavaScript proof-of-work + WAF challenge seen in Task 9; plain
     `curl` cannot solve it.
  2. **Yahoo Finance** CSV download
     (`https://query1.finance.yahoo.com/v7/finance/download/BTC-USD?...`) —
     returned `{"finance":{"result":null,"error":{"code":"unauthorized",...}}}`;
     the endpoint requires a logged-in session/crumb that plain `curl` does
     not have.
  3. **CoinGecko** `market_chart/range` and `history?date=` — both returned
     HTTP 200 with an error body: `error_code 10012`, "Public API users are
     limited to querying historical data within the past 365 days." This is
     a hard cutoff on the free tier, not merely a ~365-day span per request
     as previously assumed — chunking/concatenating consecutive range
     requests does not help, since every request touching data older than
     365 days is rejected outright, confirmed by a successful call for a
     recent 30-day window immediately after.
  4. **Binance klines** (used) — public, unauthenticated, returned genuine
     historical OHLCV data covering the full requested range in one request.
- Notes: BTC stands in for the whole crypto complex; altcoins and tokens fell
  further. Intraday records cited in text (peak $69,000 on 2021-11-10) differ
  slightly from this series' weekly closes — the highest weekly close here is
  $65,519.10 on the week of 2021-11-08. The November 2022 trough after the
  FTX collapse is $16,280.23 on the week of 2022-11-14, consistent with the
  widely cited ~$15,500–17,000 range for that period. BTCUSDT is quoted in
  Tether (USDT), a USD-pegged stablecoin, not fiat USD; USDT tracked the
  dollar closely across this period, so these values approximate USD but can
  diverge slightly during stress events (e.g. brief de-pegs). Binance's
  weekly candles open Monday 00:00 UTC and close the following Sunday; the
  value recorded for each date is that week's closing price, not an
  intraday high or an average.
- Cross-check against [daily spot archives](https://data.binance.vision/?prefix=data/spot/monthly/klines/BTCUSDT/1d/).
  Each Monday label identifies the week ending the following Sunday UTC.
  All 274 Sunday closes match.
