import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { useDebouncedCollectionSearch } from "@/hooks/useDebouncedCollectionSearch";
import { deleteEmployee } from "@/store/slices/employeeSlice";
import { fetchDepartments } from "@/store/slices/departmentSlice";
import { fetchDesignations } from "@/store/slices/designationSlice";
import { fetchSites } from "@/store/slices/siteSlice";
import { fetchBanks } from "@/store/slices/bankSlice";
import { fetchEsiLocations } from "@/store/slices/esiLocationSlice";
import { fetchWorkOrders } from "@/store/slices/workOrderSlice";
import type { Employee } from "@/types";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { createEmployeeBulkConfig } from "@/lib/excel/bulkUpload/masterDataConfigs";
import { employeeExportConfig } from "@/lib/excel/bulkUpload/masterDataExportConfigs";

export function EmployeeListPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading } = useAppSelector((state) => state.employees);
  const {
    query,
    setQuery,
    items,
    allItems,
    initialLoading,
    searchLoading,
    removeResult,
    reloadAll,
  } = useDebouncedCollectionSearch<Employee>("employees");
  const departments = useAppSelector((state) => state.departments.items);
  const designations = useAppSelector((state) => state.designations.items);
  const sites = useAppSelector((state) => state.sites.items);
  const banks = useAppSelector((state) => state.banks.items);
  const esiLocations = useAppSelector((state) => state.esiLocations.items);
  const workOrders = useAppSelector((state) => state.workOrders.items);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [filterValues, setFilterValues] = useState<FilterValues>({});

  const employeeBulkConfig = useMemo(() => createEmployeeBulkConfig(), []);

  useEffect(() => {
    dispatch(fetchDepartments());
    dispatch(fetchDesignations());
    dispatch(fetchSites());
    dispatch(fetchBanks());
    dispatch(fetchEsiLocations());
    dispatch(fetchWorkOrders());
  }, [dispatch]);

  const employeeFilters = useMemo<ListFilter<Employee>[]>(() => {
    const deptNames = new Map(departments.map((d) => [d.id, d.name]));
    const desigNames = new Map(designations.map((d) => [d.id, d.designation]));
    const siteNames = new Map(sites.map((s) => [s.id, s.name]));
    // An ID that no longer exists shows as "-" in the table, so it counts as not set.
    const known = (names: Map<string, string>, id?: string) => [
      id && names.has(id) ? id : NOT_SET_VALUE,
    ];
    return [
      {
        id: "status",
        label: "Status",
        getValues: (e) => [e.workingStatus ? "active" : "inactive"],
        getOptionLabel: (v) => (v === "active" ? "Active" : "Inactive"),
        order: ["active", "inactive"],
      },
      {
        id: "department",
        label: "Department",
        getValues: (e) => known(deptNames, e.department),
        getOptionLabel: (v) => deptNames.get(v) ?? "-",
      },
      {
        id: "designation",
        label: "Designation",
        getValues: (e) => known(desigNames, e.designation),
        getOptionLabel: (v) => desigNames.get(v) ?? "-",
      },
      {
        id: "site",
        label: "Site",
        getValues: (e) => known(siteNames, e.site),
        getOptionLabel: (v) => siteNames.get(v) ?? "-",
      },
    ];
  }, [departments, designations, sites]);

  const filteredEmployees = useMemo(
    () => applyListFilters(items, employeeFilters, filterValues),
    [items, employeeFilters, filterValues],
  );
  const filtersActive = hasActiveFilters(filterValues);

  const getDeptName = (id?: string) => departments.find((d) => d.id === id)?.name ?? "-";
  const getDesigName = (id?: string) => designations.find((d) => d.id === id)?.designation ?? "-";
  const getSiteName = (id?: string) => sites.find((s) => s.id === id)?.name ?? "-";

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteEmployee(deleteTarget.id));
    if (deleteEmployee.fulfilled.match(result)) {
      toast.success("Employee deleted");
      removeResult(deleteTarget.id);
      setDeleteTarget(null);
    } else {
      toast.error(result.payload as string);
    }
  };

  const columns: Column<Employee>[] = [
    { key: "code", header: "Code" },
    { key: "name", header: "Name", render: (e) => e.name || "-" },
    { key: "department", header: "Department", render: (e) => getDeptName(e.department) },
    { key: "designation", header: "Designation", render: (e) => getDesigName(e.designation) },
    { key: "site", header: "Site", render: (e) => getSiteName(e.site) },
    {
      key: "workingStatus",
      header: "Status",
      render: (e) => (
        <Badge variant={e.workingStatus ? "default" : "secondary"}>
          {e.workingStatus ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ];

  if (initialLoading && allItems.length === 0) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        description={
          filtersActive
            ? `${filteredEmployees.length} of ${allItems.length} employees`
            : query.trim()
            ? `${items.length} match${items.length !== 1 ? "es" : ""}`
            : `${allItems.length} employee${allItems.length !== 1 ? "s" : ""} total`
        }
        action={
          <div className="flex gap-2">
            <ExportExcelButton
              config={employeeExportConfig}
              items={filteredEmployees}
              context={{
                departments,
                designations,
                sites,
                banks,
                esiLocations,
                workOrders,
              }}
            />
            <BulkUploadDialog
              config={employeeBulkConfig}
              context={{
                departments,
                designations,
                sites,
                banks,
                esiLocations,
                workOrders,
              }}
              onSuccess={() => { void reloadAll(); }}
            />
            <Button onClick={() => navigate("/employees/new")}>
              <Plus className="h-4 w-4" />
              Add Employee
            </Button>
          </div>
        }
      />

      {allItems.length === 0 ? (
        <EmptyState
          title="No employees"
          description="Add your first employee to get started."
          action={
            <Button onClick={() => navigate("/employees/new")}>
              <Plus className="h-4 w-4" />
              Add Employee
            </Button>
          }
        />
      ) : (
        <DataTable
          resetPageKey={JSON.stringify(filterValues)}
          toolbar={
            <ListFilterBar
              items={items}
              filters={employeeFilters}
              values={filterValues}
              onChange={setFilterValues}
            />
          }
          emptyText={filtersActive ? "No records match your search and filters." : undefined}
          data={filteredEmployees}
          columns={columns}
        searchPlaceholder="Search by name or code..."
        searchValue={query}
        onSearchChange={setQuery}
        searchLoading={searchLoading}
        actions={(emp) => (
          <>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={(e) => { e.stopPropagation(); navigate(`/employees/${emp.id}`); }}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={(e) => { e.stopPropagation(); navigate(`/employees/${emp.id}/edit`); }}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={(e) => { e.stopPropagation(); setDeleteTarget(emp); }}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </>
        )}
      />
      )}

      <DeleteDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={loading}
      />
    </div>
  );
}
