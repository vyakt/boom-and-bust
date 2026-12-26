# September 2019 US repo crisis · Editorial outline

Arun selected this as the 23rd Boom & Bust story on December 26, 2026. Arun approved drafting and publication of the [article](https://www.pratyaksha.in/boom-and-bust/episodes/repo-2019/). The 1763 article links to a modern comparison but assumes readers already understand secured funding. The 2008 and 1907 stories are useful comparisons for readers who associate a cash shortage with failing collateral.

## Approved sequence for a first-time reader

| Section | Reader experience | Evidence or check |
| --- | --- | --- |
| Overnight borrowing | Follow a dealer exchanging Treasury securities for cash today and reversing the transaction tomorrow. Calculate the repurchase price. | Use an illustrative $100 million cash amount, a one-day term and a 360-day year. |
| Monday’s payments | Move tax payments to the Treasury’s Fed account and settle newly issued debt. See how a dealer can have more securities to finance while lenders have less ready cash. | Keep the $54 billion settlement separate from the roughly $120 billion decline in bank reserves over two business days. |
| Tuesday’s rates | Compare SOFR, its 99th percentile and the effective federal funds rate across six business dates. | On September 17 the figures were 5.25%, 9.00% and 2.30%. Only the federal funds rate is compared to the 2.00–2.25% policy range. |
| The intervention | Compare a cash shortfall before and after a temporary repo. Show the reversal the next day. | Separate the $75 billion offer from about $53 billion supplied on September 17. A mechanical funding calculation cannot predict the market rate. |
| After the spike | Contrast temporary funding with October’s decision to buy Treasury bills. Ask what happens when the repo matures. | Use dated observations. Avoid attributing the entire fall in rates to one cause or inventing household losses. |

## Primary evidence

- [New York Fed SOFR observations](https://markets.newyorkfed.org/api/rates/secured/sofr/search.json?startDate=2019-09-13&endDate=2019-09-20) and [EFFR observations and policy range](https://markets.newyorkfed.org/api/rates/unsecured/effr/search.json?startDate=2019-09-13&endDate=2019-09-20) are joined on effective date in [rates.json](../src/data/repo-2019-rates.json). All values are annual percentages. The 99th percentile is volume-weighted, not a maximum.
- [New York Fed methodology](https://www.newyorkfed.org/markets/reference-rates/additional-information-about-reference-rates) describes median rates and percentiles.
- [Federal Reserve analysis of September funding pressures](https://www.federalreserve.gov/econres/notes/feds-notes/what-happened-in-money-markets-in-september-2019-20200227.html) covers settlement, reserve flows, possible lending constraints and the first intervention.
- [October 11 policy statement](https://www.federalreserve.gov/newsevents/pressreleases/monetary20191011a.htm) distinguishes ongoing repo operations from Treasury bill purchases.

For a one-day comparison, multiply $100 million by the annual percentage and divide by 36,000. Monday costs $6,750 and Tuesday costs $14,583.33. The difference is $7,833.33. Friday’s one-day comparison would need to be labelled explicitly because an actual weekend trade spans more than one calendar day.
