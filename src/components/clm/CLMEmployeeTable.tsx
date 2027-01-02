import { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToolbarSelect } from "@/components/shared/ListFilterBar";
import { FileText, Search, Trash2 } from "lucide-react";
import type { Employee } from "@/types";

export interface CLMEmployeeRow {
  employee: Employee;
  attendanceSummary: number;
  wagesStatus: "filled" | "Not filled";
  attendanceId?: string;
}

export interface CLMEmployeeTableProps {
  rows: CLMEmployeeRow[];
  emptyMessage: string;
  canRemove?: boolean;
  onEmployeeCodeClick: (code: string) => void;
  onAttendanceClick: (employeeId: string, employeeName: string) => void;
  onWagesClick: (row: CLMEmployeeRow) => void;
  onPaymentShow: (employee: Employee) => void;
  onGenerateWagesPaySlip: (employee: Employee) => void;
  onGenerateWagesPaySlipExcel: (employee: Employee) => void;
  onRemoveEmployee?: (employee: Employee) => void;
}

const SORT_OPTIONS = [
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
  { value: "code-asc", label: "Code: low to high" },
  { value: "code-desc", label: "Code: high to low" },
];

/** Blank values always go last, in both directions. */
function compareText(a = "", b = "", direction = 1): number {
  const textA = a.trim();
  const textB = b.trim();
  if (!textA || !textB) return Number(!textA) - Number(!textB);
  return (
    direction *
    textA.localeCompare(textB, undefined, { numeric: true, sensitivity: "base" })
  );
}

function sortRows(rows: CLMEmployeeRow[], sort: string): CLMEmployeeRow[] {
  const direction = sort.endsWith("desc") ? -1 : 1;
  const [first, second] = sort.startsWith("name")
    ? (["name", "code"] as const)
    : (["code", "name"] as const);
  return [...rows].sort(
    (a, b) =>
      compareText(a.employee[first], b.employee[first], direction) ||
      compareText(a.employee[second], b.employee[second]),
  );
}

/** Matches any part of the name or code. Rows are already fully loaded, so this covers the whole list. */
function searchRows(rows: CLMEmployeeRow[], search: string): CLMEmployeeRow[] {
  const q = search.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter(
    ({ employee }) =>
      employee.name?.toLowerCase().includes(q) ||
      employee.code?.toLowerCase().includes(q),
  );
}

/** A solid box with an X over a sheet of cells. Lucide has no icon that reads as Excel. */
function ExcelIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
      <path d="M8 5V4a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-1M15 8.5h8M15 15.5h8" />
      <rect x="1" y="5" width="14" height="14" rx="2" fill="currentColor" stroke="none" />
      <path d="m5 8.5 6 7M11 8.5l-6 7" stroke="white" />
    </svg>
  );
}

export function CLMEmployeeTable({
  rows,
  emptyMessage,
  canRemove = false,
  onEmployeeCodeClick,
  onAttendanceClick,
  onWagesClick,
  onPaymentShow,
  onGenerateWagesPaySlip,
  onGenerateWagesPaySlipExcel,
  onRemoveEmployee,
}: CLMEmployeeTableProps) {
  const [sort, setSort] = useState("name-asc");
  const [search, setSearch] = useState("");
  const visibleRows = useMemo(
    () => sortRows(searchRows(rows, search), sort),
    [rows, search, sort],
  );

  if (rows.length === 0) {
    return (
      <div
        role="status"
        className="rounded-md border bg-card p-8 text-center text-muted-foreground"
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="rounded-md border bg-card overflow-hidden">
      <div className="flex flex-col gap-2 border-b p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:w-80">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground"
            aria-hidden
          />
          <Input
            aria-label="Search employees by name or code"
            placeholder="Search by name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-muted-foreground/30 bg-card pl-9"
          />
        </div>
        <ToolbarSelect
          label="Sort by"
          value={sort}
          onValueChange={setSort}
          options={SORT_OPTIONS}
          active
          className="border-muted-foreground/30 bg-card"
        />
        <p role="status" className="text-sm text-muted-foreground empty:sr-only">
          {search.trim() &&
            `${visibleRows.length} of ${rows.length} employee${rows.length !== 1 ? "s" : ""}`}
        </p>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">Sl.No.</TableHead>
            <TableHead>Employee Name</TableHead>
            <TableHead>Employee Code</TableHead>
            <TableHead>Attendance</TableHead>
            <TableHead>Wages</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead className="w-px text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleRows.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={7}
                className="h-24 text-muted-foreground md:text-center"
              >
                No employees match your search.
              </TableCell>
            </TableRow>
          )}
          {visibleRows.map((row, index) => (
            <TableRow key={row.employee.id}>
              <TableCell className="font-medium">{index + 1}</TableCell>
              <TableCell>{row.employee.name || "-"}</TableCell>
              <TableCell>
                <button
                  type="button"
                  onClick={() => onEmployeeCodeClick(row.employee.code)}
                  className="text-primary underline underline-offset-2 hover:no-underline font-medium"
                >
                  {row.employee.code}
                </button>
              </TableCell>
              <TableCell>
                <button
                  type="button"
                  onClick={() => onAttendanceClick(row.employee.id, row.employee.name || row.employee.code)}
                  className="flex items-center gap-1.5 text-green-600 hover:text-green-700 font-medium"
                >
                  <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden />
                  {row.attendanceSummary}
                </button>
              </TableCell>
              <TableCell>
                <button
                  type="button"
                  onClick={() => onWagesClick(row)}
                  className={
                    row.wagesStatus === "Not filled"
                      ? "text-red-600 font-medium underline underline-offset-2 hover:no-underline"
                      : "text-muted-foreground underline underline-offset-2 hover:no-underline"
                  }
                >
                  {row.wagesStatus}
                </button>
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                  onClick={() => onPaymentShow(row.employee)}
                >
                  Show
                </Button>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-5">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="rounded-none border-b border-transparent px-0 text-primary hover:border-primary hover:bg-transparent hover:text-primary focus-visible:border-primary has-[>svg]:px-0"
                    onClick={() => onGenerateWagesPaySlip(row.employee)}
                    disabled={row.wagesStatus === "Not filled"}
                  >
                    <FileText aria-hidden />
                    Generate Wages Pay Slip
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="rounded-none border-b border-transparent px-0 text-[#107C41] hover:border-[#107C41] hover:bg-transparent hover:text-[#107C41] focus-visible:border-[#107C41] has-[>svg]:px-0"
                    onClick={() => onGenerateWagesPaySlipExcel(row.employee)}
                    disabled={row.wagesStatus === "Not filled"}
                  >
                    <ExcelIcon />
                    Wages Slip Excel
                  </Button>
                  {canRemove && (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Remove ${row.employee.name || row.employee.code} from this work order`}
                      onClick={() => onRemoveEmployee?.(row.employee)}
                      title="Remove from this work order"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
