import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { Employee } from "@/types";

/** Rows added at a time. Rendering every employee at once makes the dialog slow to open. */
const ROWS_PER_STEP = 50;

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

/** Name A to Z, then code. Employees without a name go last. */
function compareByName(a: Employee, b: Employee): number {
  const nameA = a.name?.trim() ?? "";
  const nameB = b.name?.trim() ?? "";
  return (
    Number(!nameA) - Number(!nameB) ||
    collator.compare(nameA, nameB) ||
    collator.compare(a.code ?? "", b.code ?? "")
  );
}

export interface AddEmployeeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableEmployees: Employee[];
  periodLabel: string;
  workOrderLabel: string;
  /** Employee ids from the previous month to check when the dialog opens. */
  preselectedIds?: string[];
  /** Shown when last month's crew was pre-selected. */
  crewHint?: string | null;
  onAdd: (employeeIds: string[]) => Promise<void>;
}

export function AddEmployeeModal({
  open,
  onOpenChange,
  availableEmployees,
  periodLabel,
  workOrderLabel,
  preselectedIds = [],
  crewHint,
  onAdd,
}: AddEmployeeModalProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(ROWS_PER_STEP);
  const [submitting, setSubmitting] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const preselectedRef = useRef(preselectedIds);
  preselectedRef.current = preselectedIds;

  useEffect(() => {
    if (!open) return;
    setSelectedIds(new Set(preselectedRef.current));
  }, [open]);

  const sortedEmployees = useMemo(
    () => [...availableEmployees].sort(compareByName),
    [availableEmployees],
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return sortedEmployees;
    const q = search.toLowerCase();
    return sortedEmployees.filter(
      (e) =>
        e.name?.toLowerCase().includes(q) ||
        e.code?.toLowerCase().includes(q),
    );
  }, [sortedEmployees, search]);

  const hasMore = visibleCount < filtered.length;

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((e) => selectedIds.has(e.id));

  const toggleOne = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    if (allFilteredSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const e of filtered) next.delete(e.id);
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const e of filtered) next.add(e.id);
        return next;
      });
    }
  }, [filtered, allFilteredSelected]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setVisibleCount(ROWS_PER_STEP);
    if (listRef.current) listRef.current.scrollTop = 0;
  };

  const handleListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (
      open &&
      hasMore &&
      scrollHeight - scrollTop - clientHeight < 200
    ) {
      setVisibleCount(visibleCount + ROWS_PER_STEP);
    }
  };

  const handleAdd = async () => {
    if (selectedIds.size === 0) return;
    setSubmitting(true);
    try {
      await onAdd(Array.from(selectedIds));
      setSelectedIds(new Set());
      setSearch("");
      setVisibleCount(ROWS_PER_STEP);
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setSelectedIds(new Set());
      setSearch("");
      setVisibleCount(ROWS_PER_STEP);
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(
          "sm:max-w-xl",
          // Fixed height, so the list gets the spare room and searching does not resize the dialog.
          availableEmployees.length > 0 && "flex h-[90dvh] max-h-[800px] flex-col",
        )}
        showCloseButton
      >
        <DialogHeader>
          <DialogTitle>Add employees to work order</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Assign employees to <strong>{workOrderLabel}</strong> for period{" "}
          <strong>{periodLabel}</strong>.
        </p>
        {crewHint ? (
          <p className="rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
            {crewHint}
          </p>
        ) : null}

        <div className="space-y-2">
          <Label>Search by name or code</Label>
          <Input
            placeholder="Type to filter..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        {availableEmployees.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            All employees are already assigned to this work order for this period.
          </p>
        ) : (
          <>
            {filtered.length > 0 && (
              <div className="flex items-center gap-2 border-b pb-2">
                <Checkbox
                  checked={allFilteredSelected}
                  onCheckedChange={toggleAll}
                  id="select-all"
                />
                <label
                  htmlFor="select-all"
                  className="text-sm font-medium cursor-pointer select-none"
                >
                  Select all ({filtered.length})
                </label>
                {selectedIds.size > 0 && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    {selectedIds.size} selected
                  </span>
                )}
              </div>
            )}

            <div
              ref={listRef}
              onScroll={handleListScroll}
              className="min-h-0 flex-1 overflow-y-auto space-y-1 pr-1"
            >
              {filtered.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No employees match your search.
                </p>
              ) : (
                filtered.slice(0, visibleCount).map((emp) => (
                  <label
                    key={emp.id}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted cursor-pointer select-none"
                  >
                    <Checkbox
                      checked={selectedIds.has(emp.id)}
                      onCheckedChange={() => toggleOne(emp.id)}
                    />
                    <span className="text-sm">
                      <span className="font-medium">{emp.name || "No name"}</span>
                      <span className="text-muted-foreground">
                        {" — "}
                        {emp.code}
                      </span>
                    </span>
                  </label>
                ))
              )}
              {hasMore && (
                <p className="flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  Loading more…
                </p>
              )}
            </div>
            {filtered.length > 0 && (
              <p role="status" className="text-xs text-muted-foreground">
                {hasMore
                  ? `Showing ${visibleCount} of ${filtered.length}. Scroll for more.`
                  : `Showing all ${filtered.length}`}
              </p>
            )}
          </>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleAdd}
            disabled={selectedIds.size === 0 || submitting}
          >
            {submitting
              ? "Adding…"
              : `Add ${selectedIds.size || ""} employee${selectedIds.size !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
