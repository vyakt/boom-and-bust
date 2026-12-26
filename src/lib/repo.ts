// Quote is an annual percentage. Hold the term at one calendar day for comparisons.
export function repoInterest(cash: number, rate: number) {
  return Math.round(cash * rate / 360) / 100;
}
