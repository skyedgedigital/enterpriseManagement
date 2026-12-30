import type {
  Attendance,
  Employee,
  Wages,
  WorkOrder,
  Designation,
} from "@/types";
import { buildWagesPaySlipData } from "./generateWagesPaySlip";
import { ESIC_ON_GROSS, roundPfEsicAmount } from "./pfEsicConfig";

/** One row of the ESIC report table. */
export interface ESICReportRow {
  slNo: number;
  ipNumber: string; // 10 digits
  ipName: string; // alphabetical, uppercase
  daysPaid: number;
  totalMonthlyWage: number; // wages that ESIC is calculated on
}

export interface BuildESICReportParams {
  employees: Employee[];
  wages: Wages[];
  attendances: Attendance[];
  workOrders: WorkOrder[];
  designations: Designation[];
  year: number;
  month: number;
  state?: string;
}

/** Normalize ESIC number to 10 digits (take last 10 or pad). Missing number → ten zeros. */
function to10DigitIPNumber(esicNo: string | undefined): string {
  const digits = (esicNo ?? "").replace(/\D/g, "");
  if (digits.length >= 10) return digits.slice(-10);
  return digits.padStart(10, "0").slice(-10);
}

function wagePassesStateFilter(
  w: Wages,
  state: string | undefined,
  workOrders: WorkOrder[],
): boolean {
  if (!state) return true;
  const wo = w.workOrderHr ? workOrders.find((o) => o.id === w.workOrderHr) : null;
  return !!(wo && wo.state === state);
}

/**
 * Build ESIC report rows for the selected year, month, and optional state.
 *
 * Includes everyone with wages for the period (and matching state filter when set) except
 * employees explicitly opted out (`esicApplicable === false`). IP number is derived from
 * `esicNo` when present; otherwise a 10-digit zero placeholder is used until master data is filled.
 *
 * **Total monthly wage** and **days paid** are summed over the matching wage rows:
 * - `ESIC_ON_GROSS`: total gross wages (Basic + DA, other cash, allowances and incentive) and
 *   days from the pay slip calculation, so the report agrees with the ESI deducted there.
 * - otherwise: `(Basic + DA per day) × attendance` from the wage row (designation fallback for
 *   rates), and that attendance.
 */
export function buildESICReport({
  employees,
  wages,
  attendances,
  workOrders,
  designations,
  year,
  month,
  state,
}: BuildESICReportParams): ESICReportRow[] {
  const wagesByEmployee = new Map<string, Wages[]>();
  for (const w of wages) {
    if (w.year !== year || w.month !== month) continue;
    if (!wagePassesStateFilter(w, state, workOrders)) continue;
    const list = wagesByEmployee.get(w.employee) ?? [];
    list.push(w);
    wagesByEmployee.set(w.employee, list);
  }

  const rows: ESICReportRow[] = [];

  for (const emp of employees) {
    if (emp.esicApplicable === false) continue;

    const wageList = wagesByEmployee.get(emp.id);
    if (!wageList?.length) continue;

    const designation = emp.designation
      ? designations.find((d) => d.id === emp.designation) ?? null
      : null;
    const attendance =
      attendances.find(
        (a) => a.employee === emp.id && a.year === year && a.month === month,
      ) ?? null;

    let totalMonthlyWageSum = 0;
    let daysPaidSum = 0;

    for (const w of wageList) {
      if (!ESIC_ON_GROSS) {
        const basicPerDay = w.basic ?? (Number(designation?.basic) || 0);
        const daPerDay = w.da ?? (Number(designation?.da) || 0);
        totalMonthlyWageSum += (basicPerDay + daPerDay) * w.attendance;
        daysPaidSum += w.attendance;
        continue;
      }
      const slip = buildWagesPaySlipData({
        employee: emp,
        wages: w,
        attendance,
        workOrder: workOrders.find((wo) => wo.id === w.workOrderHr) ?? null,
        designations,
        month,
        year,
      });
      totalMonthlyWageSum += slip.grossWages;
      daysPaidSum += slip.daysWorked;
    }

    rows.push({
      slNo: 0,
      ipNumber: to10DigitIPNumber(emp.esicNo),
      ipName: (emp.name?.trim() || emp.code || "").toUpperCase(),
      daysPaid: daysPaidSum,
      totalMonthlyWage: roundPfEsicAmount(totalMonthlyWageSum),
    });
  }

  rows.sort((a, b) => a.ipName.localeCompare(b.ipName));
  rows.forEach((r, i) => {
    r.slNo = i + 1;
  });

  return rows;
}
