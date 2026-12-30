/**
 * Central helpers for money and numeric rounding used across the app.
 * Prefer these instead of redefining Math.round / toFixed patterns in components.
 */

/**
 * Half-up rounding to 2 decimal places. Uses `Number.EPSILON` to reduce
 * binary float noise (e.g. 1.005 → 1.01).
 */
export function roundHalfUp2(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Nearest integer (e.g. 2.2 → 2, 2.5 → 3, 2.6 → 3). Same as `Math.round`.
 */
export function roundNearestInteger(amount: number): number {
  return Math.round(amount);
}

/**
 * A percentage of an amount in whole rupees: below 0.5 rounds down, 0.5 and
 * above rounds up. Works in whole paise so exact halves are never lost to
 * floating-point error. `percent` may have up to two decimals (e.g. 0.75).
 */
export function percentToWholeRupee(amount: number, percent: number): number {
  const paise = Math.round(roundHalfUp2(amount) * 100);
  return Math.round((paise * Math.round(percent * 100)) / 1_000_000);
}

/** String for amounts shown to 2 dp after half-up rounding. */
export function formatMoney2(amount: number): string {
  return roundHalfUp2(amount).toFixed(2);
}

/** Display the Basic + DA rate calculation consistently in reports. */
export function formatBasicDaCalculation(basic: number, da: number): string {
  return `${formatMoney2(basic)} + ${formatMoney2(da)} = ${formatMoney2(basic + da)}`;
}

/** Whole units as a string after nearest-integer rounding (e.g. rupees, leave days). */
export function formatMoneyWhole(amount: number): string {
  return String(roundNearestInteger(amount));
}

/** Whole rupees, always rounded up (e.g. bonus Form C). */
export function ceilToWholeRupee(amount: number): number {
  return Math.ceil(amount);
}
