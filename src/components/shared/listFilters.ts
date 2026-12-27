/** Filter helpers for list pages. They only narrow rows the page has already loaded. */

export const ALL_VALUE = "all";
export const NOT_SET_VALUE = "__not_set__";

export interface ListFilter<T> {
  id: string;
  label: string;
  /** Every option this row belongs to. Usually one. */
  getValues: (item: T) => string[];
  getOptionLabel: (value: string) => string;
  /** Fixed option order. Without it, options are sorted by label. */
  order?: string[];
}

export type FilterValues = Record<string, string>;

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

const selectedValue = (values: FilterValues, id: string) =>
  values[id] ?? ALL_VALUE;

export function hasActiveFilters(values: FilterValues): boolean {
  return Object.values(values).some((v) => v !== ALL_VALUE);
}

export function applyListFilters<T>(
  items: T[],
  filters: ListFilter<T>[],
  values: FilterValues,
  exceptId?: string,
): T[] {
  const active = filters.filter(
    (f) => f.id !== exceptId && selectedValue(values, f.id) !== ALL_VALUE,
  );
  if (active.length === 0) return items;
  return items.filter((item) =>
    active.every((f) => f.getValues(item).includes(values[f.id])),
  );
}

/**
 * Options for one filter, counted against the other active filters so the
 * numbers match what the user will see. The selected option is always kept.
 */
export function getFilterOptions<T>(
  items: T[],
  filters: ListFilter<T>[],
  values: FilterValues,
  filter: ListFilter<T>,
): { options: FilterOption[]; total: number } {
  const rows = applyListFilters(items, filters, values, filter.id);
  const counts = new Map<string, number>();
  rows.forEach((item) => {
    new Set(filter.getValues(item)).forEach((v) =>
      counts.set(v, (counts.get(v) ?? 0) + 1),
    );
  });

  const selected = selectedValue(values, filter.id);
  if (selected !== ALL_VALUE && !counts.has(selected)) counts.set(selected, 0);

  const rank = (value: string) => {
    if (value === NOT_SET_VALUE) return Number.MAX_SAFE_INTEGER;
    return filter.order ? filter.order.indexOf(value) : 0;
  };
  const options = [...counts]
    .map(([value, count]) => ({
      value,
      count,
      label: value === NOT_SET_VALUE ? "Not set" : filter.getOptionLabel(value),
    }))
    .sort(
      (a, b) =>
        rank(a.value) - rank(b.value) ||
        a.label.localeCompare(b.label, undefined, { numeric: true }),
    );

  return { options, total: rows.length };
}
