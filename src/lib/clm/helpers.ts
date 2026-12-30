import { toast } from "sonner";
import type {
  Attendance,
  AttendanceDay,
  AttendanceStatus,
  Employee,
  Wages,
} from "@/types";
import {
  getAttendanceSliceForWorkOrder,
  getDayWorkOrderTag,
} from "@/lib/attendanceSlice";
import { getWeeklyAllowanceSummaryFromAttendance } from "@/lib/paymentCalculation";

export const DEFAULT_WORKING_DAYS = 26;

export function periodString(month: number, year: number): string {
  return `${String(month).padStart(2, "0")}-${year}`;
}

/**
 * Ids of employees on a work order for one month. Leave `workOrderId` empty
 * for every work order.
 *
 * Bulk uploads save wages and attendance without adding the work order to the
 * employee, so those records count as well as the employee's own assignments.
 */
export function employeeIdsOnWorkOrder(args: {
  employees: Employee[];
  wages: Wages[];
  attendances: Attendance[];
  workOrderId: string;
  year: number;
  month: number;
}): Set<string> {
  const { employees, wages, attendances, workOrderId, year, month } = args;
  const period = periodString(month, year);
  const ids = new Set<string>();

  for (const emp of employees) {
    const assigned = (emp.workOrderHr ?? []).some(
      (wo) =>
        wo.period === period &&
        (!workOrderId || wo.workOrderHr === workOrderId),
    );
    if (assigned) ids.add(emp.id);
  }
  for (const w of wages) {
    if (w.year !== year || w.month !== month) continue;
    if (!workOrderId || w.workOrderHr === workOrderId) ids.add(w.employee);
  }
  for (const a of attendances) {
    if (a.year !== year || a.month !== month) continue;
    if (getAttendanceSliceForWorkOrder(a, workOrderId).days.length > 0) {
      ids.add(a.employee);
    }
  }
  return ids;
}

/**
 * Employees who were on this work order last month and are not on it yet
 * for `period`. Returns nothing once that month was already copied, so a
 * later add or remove is not overwritten.
 */
export function employeesToCarryForward(args: {
  employees: Employee[];
  workOrderId: string;
  period: string;
  previousPeriod: string;
  alreadyCopied: boolean;
}): Employee[] {
  const { employees, workOrderId, period, previousPeriod: prev, alreadyCopied } =
    args;
  if (!workOrderId || alreadyCopied) return [];
  return employees.filter((emp) => {
    const rows = emp.workOrderHr ?? [];
    const onPrevious = rows.some(
      (wo) => wo.workOrderHr === workOrderId && wo.period === prev,
    );
    const onCurrent = rows.some(
      (wo) => wo.workOrderHr === workOrderId && wo.period === period,
    );
    return onPrevious && !onCurrent;
  });
}

/** Roster entry for one work order in one month, leaving an existing row as-is. */
export function withWorkOrderPeriod(
  employee: Employee,
  period: string,
  workOrderId: string,
): Employee["workOrderHr"] {
  const existing = employee.workOrderHr ?? [];
  if (
    existing.some(
      (wo) => wo.period === period && wo.workOrderHr === workOrderId,
    )
  ) {
    return existing;
  }
  return [
    ...existing,
    { period, workOrderHr: workOrderId, workOrderAtten: 0 },
  ];
}

/** Calendar month before `month`/`year`. January wraps to December of the previous year. */
export function previousPeriod(month: number, year: number): {
  month: number;
  year: number;
  period: string;
} {
  const date = new Date(year, month - 2, 1);
  const prevMonth = date.getMonth() + 1;
  const prevYear = date.getFullYear();
  return {
    month: prevMonth,
    year: prevYear,
    period: periodString(prevMonth, prevYear),
  };
}

// --------------------------------------------------------------------------
// runReport: unified try / catch / toast wrapper around a report builder.
// --------------------------------------------------------------------------

export interface RunReportOptions<T> {
  /** Human-readable report name used in error messages (e.g. "FORM XVII"). */
  label: string;
  /** Optional validator. Return an error message to abort, or null to proceed. */
  validate?: () => string | null;
  /** The async operation to run. */
  run: () => Promise<T>;
  /** Optional success toast. When omitted, nothing is shown on success. */
  successMessage?: string;
}

export async function runReport<T>(
  opts: RunReportOptions<T>,
): Promise<T | null> {
  const err = opts.validate?.();
  if (err) {
    toast.error(err);
    return null;
  }
  try {
    const result = await opts.run();
    if (opts.successMessage) toast.success(opts.successMessage);
    return result;
  } catch (e) {
    console.error(`${opts.label} generation failed`, e);
    toast.error(`Failed to generate ${opts.label}.`);
    return null;
  }
}

// --------------------------------------------------------------------------
// Show-list wages seeding: compute the (employee, work order) pairs that
// need a fresh wages row for a given period.
// --------------------------------------------------------------------------

export interface MissingWagesPair {
  employee: Employee;
  workOrderHr: string;
}

export function computeMissingWagesPairs(args: {
  employees: Employee[];
  existingWages: Wages[];
  workOrderId: string;
  period: string;
}): MissingWagesPair[] {
  const { employees, existingWages, workOrderId, period } = args;
  const required: MissingWagesPair[] = [];
  for (const emp of employees) {
    for (const a of emp.workOrderHr ?? []) {
      if (a.period !== period) continue;
      if (!a.workOrderHr) continue;
      if (workOrderId && a.workOrderHr !== workOrderId) continue;
      required.push({ employee: emp, workOrderHr: a.workOrderHr });
    }
  }
  const existingKey = new Set(
    existingWages.map((w) => `${w.employee}::${w.workOrderHr ?? ""}`),
  );
  return required.filter(
    ({ employee, workOrderHr }) =>
      !existingKey.has(`${employee.id}::${workOrderHr}`),
  );
}

// --------------------------------------------------------------------------
// Remove-employee attendance plan: compute the update or delete operation
// needed when an employee is removed from one work order in a given month.
// --------------------------------------------------------------------------

export type RemoveEmployeeAttendancePlan =
  | { action: "noop" }
  | { action: "delete"; id: string }
  | { action: "update"; id: string; data: Partial<Attendance> };

function isSunday(year: number, month: number, day: number): boolean {
  return new Date(year, month - 1, day).getDay() === 0;
}

function defaultStatusFor(year: number, month: number, day: number): AttendanceStatus {
  return isSunday(year, month, day) ? "Not Paid" : "Absent";
}

export function buildRemoveEmployeeAttendancePlan(args: {
  monthlyRecord: Attendance | null;
  workOrderId: string;
  year: number;
  month: number;
}): RemoveEmployeeAttendancePlan {
  const { monthlyRecord, workOrderId, year, month } = args;
  if (!monthlyRecord) return { action: "noop" };

  const rebuilt: AttendanceDay[] = (monthlyRecord.days ?? []).map((d) => {
    const effectiveTag = getDayWorkOrderTag(d, monthlyRecord);
    if (effectiveTag === workOrderId) {
      return { day: d.day, status: defaultStatusFor(year, month, d.day) };
    }
    return { ...d };
  });

  const clearRecordLevelTag = monthlyRecord.workOrderHr === workOrderId;
  const hasExplicitTag = rebuilt.some(
    (d) => d.workOrderHr && d.workOrderHr.trim() !== "",
  );
  const hasNonDefaultStatus = rebuilt.some(
    (d) => d.status !== defaultStatusFor(year, month, d.day),
  );
  const keepsRecordTag =
    !clearRecordLevelTag && Boolean(monthlyRecord.workOrderHr);

  if (!hasExplicitTag && !hasNonDefaultStatus && !keepsRecordTag) {
    return { action: "delete", id: monthlyRecord.id };
  }

  const monthSlice = getAttendanceSliceForWorkOrder(
    { ...monthlyRecord, days: rebuilt },
    null,
  );
  const weekly = getWeeklyAllowanceSummaryFromAttendance(rebuilt, year, month);
  return {
    action: "update",
    id: monthlyRecord.id,
    data: {
      days: rebuilt,
      presentDays: monthSlice.presentDays,
      earnedLeaves: monthSlice.earnedLeaves,
      casualLeaves: monthSlice.casualLeaves,
      festivalLeaves: monthSlice.festivalLeaves,
      continuousWeeks: weekly.continuousWeeks,
      weeklyAllowanceDays: weekly.weeklyAllowanceDays,
      weeklyAllowanceAmount: weekly.weeklyAllowanceAmount,
      workOrderHr: clearRecordLevelTag ? "" : monthlyRecord.workOrderHr,
    },
  };
}
