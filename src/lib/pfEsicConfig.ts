import {
  formatMoney2,
  formatMoneyWhole,
  roundHalfUp2,
  roundNearestInteger,
} from "./moneyRounding";
import type { ReportColumnKind } from "./reportPolicy";

/**
 * PF and ESIC rules that differ between enterprises. Each deployment sets them
 * through environment variables; vite.config.ts rejects unknown values at build
 * time. Leaving a variable out keeps the default.
 *
 * VITE_ESIC_WAGE_BASE        basic_da (default) | gross
 * VITE_PF_ESIC_WHOLE_RUPEES  false (default) | true
 *
 * PF is always calculated on Basic + DA, and both deductions are always rounded
 * to the nearest rupee.
 */

/** ESIC is calculated on total gross wages instead of Basic + DA. */
export const ESIC_ON_GROSS = import.meta.env.VITE_ESIC_WAGE_BASE === "gross";

/** Amounts in the PF and ESIC reports are in whole rupees instead of paise. */
const WHOLE_RUPEES = import.meta.env.VITE_PF_ESIC_WHOLE_RUPEES === "true";

export const PF_ESIC_AMOUNT_KIND: ReportColumnKind = WHOLE_RUPEES
  ? "wholeMoney"
  : "money";

export function roundPfEsicAmount(amount: number): number {
  const rounded = roundHalfUp2(amount);
  return WHOLE_RUPEES ? roundNearestInteger(rounded) : rounded;
}

export const formatPfEsicAmount = WHOLE_RUPEES ? formatMoneyWhole : formatMoney2;
