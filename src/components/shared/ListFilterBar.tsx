import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ALL_VALUE,
  getFilterOptions,
  hasActiveFilters,
  type FilterValues,
  type ListFilter,
} from "@/components/shared/listFilters";
import { cn } from "@/lib/utils";

interface ToolbarSelectProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  /** `label` shows in the closed control, `menuLabel` in the open list. */
  options: { value: string; label: string; menuLabel?: string }[];
  /** Darker text, to show that this control is narrowing the list. */
  active?: boolean;
  className?: string;
}

/** Compact select for a table toolbar, with its label inside: "Status: All". */
export function ToolbarSelect({
  label,
  value,
  onValueChange,
  options,
  active = false,
  className,
}: ToolbarSelectProps) {
  const selected = options.find((o) => o.value === value)?.label ?? value;

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        aria-label={`${label}: ${selected}`}
        className={cn("w-full min-w-0 sm:w-auto sm:max-w-64", className)}
      >
        <SelectValue>
          <span className="truncate text-muted-foreground">
            {label}:{" "}
            <span className={active ? "font-medium text-foreground" : undefined}>
              {selected}
            </span>
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-80">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.menuLabel ?? option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface ListFilterBarProps<T> {
  items: T[];
  filters: ListFilter<T>[];
  values: FilterValues;
  onChange: (values: FilterValues) => void;
}

/** Filters for the `toolbar` slot of DataTable. */
export function ListFilterBar<T>({
  items,
  filters,
  values,
  onChange,
}: ListFilterBarProps<T>) {
  return (
    <div
      role="group"
      aria-label="Filters"
      className="grid grid-cols-2 gap-2 sm:contents"
    >
      {filters.map((filter) => {
        const { options, total } = getFilterOptions(items, filters, values, filter);
        const value = values[filter.id] ?? ALL_VALUE;
        return (
          <ToolbarSelect
            key={filter.id}
            label={filter.label}
            value={value}
            active={value !== ALL_VALUE}
            onValueChange={(next) => onChange({ ...values, [filter.id]: next })}
            options={[
              { value: ALL_VALUE, label: "All", menuLabel: `All (${total})` },
              ...options.map((o) => ({
                value: o.value,
                label: o.label,
                menuLabel: `${o.label} (${o.count})`,
              })),
            ]}
          />
        );
      })}
      {hasActiveFilters(values) && (
        <Button
          type="button"
          variant="ghost"
          className="justify-self-start"
          onClick={() => onChange({})}
        >
          <X className="h-4 w-4" />
          Clear filters
        </Button>
      )}
    </div>
  );
}
