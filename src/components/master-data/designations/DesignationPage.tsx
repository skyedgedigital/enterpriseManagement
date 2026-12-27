import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";

import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { useDebouncedCollectionSearch } from "@/hooks/useDebouncedCollectionSearch";
import { deleteDesignation } from "@/store/slices/designationSlice";
import type { Designation } from "@/types";
import { formatMoney2 } from "@/lib/moneyRounding";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { EmptyState } from "@/components/shared/EmptyState";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { ListFilterBar } from "@/components/shared/ListFilterBar";
import {
  applyListFilters,
  hasActiveFilters,
  type FilterValues,
  type ListFilter,
} from "@/components/shared/listFilters";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { BulkUploadDialog } from "@/components/shared/BulkUploadDialog";
import { ExportExcelButton } from "@/components/shared/ExportExcelButton";
import { designationBulkConfig } from "@/lib/excel/bulkUpload/masterDataConfigs";
import { designationExportConfig } from "@/lib/excel/bulkUpload/masterDataExportConfigs";

const PAY_RATE_BANDS = [
  { value: "below-500", label: "Below 500", min: -Infinity, max: 500 },
  { value: "500-749", label: "500 to 749.99", min: 500, max: 750 },
  { value: "750-999", label: "750 to 999.99", min: 750, max: 1000 },
  { value: "1000-up", label: "1000 and above", min: 1000, max: Infinity },
];

const DESIGNATION_FILTERS: ListFilter<Designation>[] = [
  {
    id: "payRate",
    label: "Pay rate",
    getValues: (d) => {
      const rate = Number(d.payRate || 0);
      return PAY_RATE_BANDS.filter((b) => rate >= b.min && rate < b.max).map((b) => b.value);
    },
    getOptionLabel: (v) => PAY_RATE_BANDS.find((b) => b.value === v)?.label ?? v,
    order: PAY_RATE_BANDS.map((b) => b.value),
  },
  {
    id: "da",
    label: "DA",
    getValues: (d) => [Number(d.da || 0) > 0 ? "with-da" : "no-da"],
    getOptionLabel: (v) => (v === "with-da" ? "With DA" : "No DA"),
    order: ["with-da", "no-da"],
  },
];

export function DesignationPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.designations);
  const {
    query,
    setQuery,
    items,
    allItems,
    initialLoading,
    searchLoading,
    removeResult,
    reloadAll,
  } = useDebouncedCollectionSearch<Designation>("designations");
  const [deleteTarget, setDeleteTarget] = useState<Designation | null>(null);
  const [filterValues, setFilterValues] = useState<FilterValues>({});
  const filteredDesignations = useMemo(
    () => applyListFilters(items, DESIGNATION_FILTERS, filterValues),
    [items, filterValues],
  );
  const filtersActive = hasActiveFilters(filterValues);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteDesignation(deleteTarget.id));
    if (deleteDesignation.fulfilled.match(result)) {
      toast.success("Designation deleted");
      removeResult(deleteTarget.id);
      setDeleteTarget(null);
    }
    else toast.error(result.payload as string);
  };

  const columns: Column<Designation>[] = [
    { key: "designation", header: "Designation" },
    { key: "basic", header: "Basic", render: (d) => formatMoney2(Number(d.basic || 0)) },
    { key: "da", header: "DA", render: (d) => formatMoney2(Number(d.da || 0)) },
    { key: "payRate", header: "Pay Rate", render: (d) => formatMoney2(Number(d.payRate || 0)) },
  ];

  if (initialLoading && allItems.length === 0) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Designations"
        description={
          filtersActive
            ? `${filteredDesignations.length} of ${allItems.length} designations`
            : query.trim()
            ? `${items.length} match${items.length !== 1 ? "es" : ""}`
            : `${allItems.length} designation${allItems.length !== 1 ? "s" : ""} total`
        }
        action={
          <div className="flex gap-2">
            <ExportExcelButton config={designationExportConfig} items={filteredDesignations} />
            <BulkUploadDialog
              config={designationBulkConfig}
              onSuccess={() => { void reloadAll(); }}
            />
            <Button onClick={() => navigate("/designations/new")}><Plus className="h-4 w-4" /> Add Designation</Button>
          </div>
        }
      />

      {allItems.length === 0 ? (
        <EmptyState
          title="No designations"
          description="Add your first designation to get started."
          action={
            <Button onClick={() => navigate("/designations/new")}>
              <Plus className="h-4 w-4" /> Add Designation
            </Button>
          }
        />
      ) : (
      <DataTable
        resetPageKey={JSON.stringify(filterValues)}
        toolbar={
          <ListFilterBar
            items={items}
            filters={DESIGNATION_FILTERS}
            values={filterValues}
            onChange={setFilterValues}
          />
        }
        emptyText={filtersActive ? "No records match your search and filters." : undefined}
        data={filteredDesignations}
        columns={columns}
        searchPlaceholder="Search designations..."
        searchValue={query}
        onSearchChange={setQuery}
        searchLoading={searchLoading}
        actions={(item) => (
          <>
            <Button variant="ghost" size="icon-sm" onClick={(e) => { e.stopPropagation(); navigate(`/designations/${item.id}/edit`); }}><Pencil className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon-sm" onClick={(e) => { e.stopPropagation(); setDeleteTarget(item); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </>
        )}
      />
      )}

      <DeleteDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={loading} />
    </div>
  );
}
