import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";

import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { useDebouncedCollectionSearch } from "@/hooks/useDebouncedCollectionSearch";
import { deleteBank } from "@/store/slices/bankSlice";
import type { Bank } from "@/types";
import { getBankDisplayName } from "@/lib/sanitize";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { ListFilterBar } from "@/components/shared/ListFilterBar";
import {
  NOT_SET_VALUE,
  applyListFilters,
  hasActiveFilters,
  type FilterValues,
  type ListFilter,
} from "@/components/shared/listFilters";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { LoadingState } from "@/components/shared/LoadingState";
import { EmptyState } from "@/components/shared/EmptyState";
import { BulkUploadDialog } from "@/components/shared/BulkUploadDialog";
import { ExportExcelButton } from "@/components/shared/ExportExcelButton";
import { bankBulkConfig } from "@/lib/excel/bulkUpload/masterDataConfigs";
import { bankExportConfig } from "@/lib/excel/bulkUpload/masterDataExportConfigs";

/** "ANDHRA BANK (BISTUPUR) [1067]" → "ANDHRA BANK", so all branches of a bank group together. */
const getBankGroup = (bank: Bank) =>
  getBankDisplayName(bank.name || "")
    .replace(/\s*[([].*$/, "")
    .trim()
    .toUpperCase();

const BANK_FILTERS: ListFilter<Bank>[] = [
  {
    id: "bank",
    label: "Bank",
    getValues: (b) => {
      const group = getBankGroup(b);
      return [group && group !== "-" ? group : NOT_SET_VALUE];
    },
    getOptionLabel: (v) => v,
  },
];

export function BankPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.banks);
  const {
    query,
    setQuery,
    items,
    allItems,
    initialLoading,
    searchLoading,
    removeResult,
    reloadAll,
  } = useDebouncedCollectionSearch<Bank>("banks");
  const [deleteTarget, setDeleteTarget] = useState<Bank | null>(null);
  const [filterValues, setFilterValues] = useState<FilterValues>({});

  const filteredBanks = useMemo(
    () => applyListFilters(items, BANK_FILTERS, filterValues),
    [items, filterValues],
  );
  const filtersActive = hasActiveFilters(filterValues);

  const sortedBanks = useMemo(
    () =>
      [...filteredBanks].sort((a, b) =>
        a.name === b.name
          ? (a.branch || "").localeCompare(b.branch || "")
          : a.name.localeCompare(b.name),
      ),
    [filteredBanks],
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteBank(deleteTarget.id));
    if (deleteBank.fulfilled.match(result)) {
      toast.success("Bank deleted");
      removeResult(deleteTarget.id);
      setDeleteTarget(null);
    } else {
      toast.error(result.payload as string);
    }
  };

  const columns: Column<Bank>[] = [
    { key: "name", header: "Bank Name", render: (b) => getBankDisplayName(b.name) },
    { key: "branch", header: "Branch" },
    { key: "ifsc", header: "IFSC Code" },
  ];

  if (initialLoading && allItems.length === 0) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader title="Banks" description={
        filtersActive
          ? `${filteredBanks.length} of ${allItems.length} banks`
          : query.trim()
          ? `${items.length} match${items.length !== 1 ? "es" : ""}`
          : `Manage bank details (${allItems.length} total)`
      } action={
        <div className="flex gap-2">
          <ExportExcelButton config={bankExportConfig} items={sortedBanks} />
          <BulkUploadDialog
            config={bankBulkConfig}
            context={allItems}
            onSuccess={() => { void reloadAll(); }}
          />
          <Button onClick={() => navigate("/banks/new")}><Plus className="h-4 w-4" /> Add Bank</Button>
        </div>
      } />

      {allItems.length === 0 ? (
        <EmptyState title="No banks" description="Add your first bank to get started." action={<Button onClick={() => navigate("/banks/new")}><Plus className="h-4 w-4" /> Add Bank</Button>} />
      ) : (
      <DataTable
        resetPageKey={JSON.stringify(filterValues)}
        toolbar={
          <ListFilterBar
            items={items}
            filters={BANK_FILTERS}
            values={filterValues}
            onChange={setFilterValues}
          />
        }
        emptyText={filtersActive ? "No records match your search and filters." : undefined}
        data={sortedBanks}
        columns={columns}
        searchPlaceholder="Search by branch or IFSC..."
        searchValue={query}
        onSearchChange={setQuery}
        searchLoading={searchLoading}
        actions={(item) => (
          <>
            <Button variant="ghost" size="icon-sm" onClick={(e) => { e.stopPropagation(); navigate(`/banks/${item.id}/edit`); }}><Pencil className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon-sm" onClick={(e) => { e.stopPropagation(); setDeleteTarget(item); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </>
        )}
      />
      )}

      <DeleteDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={loading} />
    </div>
  );
}
