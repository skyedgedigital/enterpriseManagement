import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { useDebouncedCollectionSearch } from '@/hooks/useDebouncedCollectionSearch';
import { deleteWorkOrder } from '@/store/slices/workOrderSlice';
import { fetchDepartments } from '@/store/slices/departmentSlice';
import type { WorkOrder } from '@/types';
import { getStateDisplayName } from '@/lib/sanitize';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { ListFilterBar } from '@/components/shared/ListFilterBar';
import {
  NOT_SET_VALUE,
  applyListFilters,
  hasActiveFilters,
  type FilterValues,
  type ListFilter,
} from '@/components/shared/listFilters';
import { LoadingState } from '@/components/shared/LoadingState';
import { EmptyState } from '@/components/shared/EmptyState';
import { DeleteDialog } from '@/components/shared/DeleteDialog';
import { BulkUploadDialog } from '@/components/shared/BulkUploadDialog';
import { ExportExcelButton } from '@/components/shared/ExportExcelButton';
import { createWorkOrderBulkConfig } from '@/lib/excel/bulkUpload/masterDataConfigs';
import { workOrderExportConfig } from '@/lib/excel/bulkUpload/masterDataExportConfigs';

const isExpired = (validTo?: string) => {
  if (!validTo) return false;
  return new Date(validTo) < new Date();
};

/** Every year the work order was valid in, from Valid From to Valid To. */
const getValidYears = (w: WorkOrder): string[] => {
  const years = [w.validFrom, w.validTo]
    .map((d) => Number(/^(\d{4})-/.exec(d ?? '')?.[1]))
    // Skip mistyped years such as 0201.
    .filter((y) => y >= 1900 && y < 2200);
  if (years.length === 0) return [NOT_SET_VALUE];
  const from = Math.min(...years);
  const to = Math.max(...years);
  return Array.from({ length: to - from + 1 }, (_, i) => String(from + i));
};

export function WorkOrderListPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading } = useAppSelector((state) => state.workOrders);
  const {
    query,
    setQuery,
    items,
    allItems,
    initialLoading,
    searchLoading,
    removeResult,
    reloadAll,
  } = useDebouncedCollectionSearch<WorkOrder>('workOrders');
  const departments = useAppSelector((state) => state.departments.items);
  const [deleteTarget, setDeleteTarget] = useState<WorkOrder | null>(null);
  const [filterValues, setFilterValues] = useState<FilterValues>({});

  const workOrderBulkConfig = useMemo(() => createWorkOrderBulkConfig(), []);

  useEffect(() => {
    dispatch(fetchDepartments());
  }, [dispatch]);

  const workOrderFilters = useMemo<ListFilter<WorkOrder>[]>(() => {
    const deptNames = new Map(departments.map((d) => [d.id, d.name]));
    return [
      {
        id: 'status',
        label: 'Status',
        getValues: (w) => [isExpired(w.validTo) ? 'expired' : 'active'],
        getOptionLabel: (v) => (v === 'expired' ? 'Expired' : 'Active'),
        order: ['active', 'expired'],
      },
      {
        id: 'department',
        label: 'Department',
        getValues: (w) => [
          w.dept && deptNames.has(w.dept) ? w.dept : NOT_SET_VALUE,
        ],
        getOptionLabel: (v) => deptNames.get(v) ?? '-',
      },
      {
        id: 'state',
        label: 'State',
        getValues: (w) => [
          w.state && w.state !== 'no_state' ? w.state : NOT_SET_VALUE,
        ],
        getOptionLabel: getStateDisplayName,
      },
      {
        id: 'year',
        label: 'Valid in year',
        getValues: getValidYears,
        getOptionLabel: (v) => v,
      },
    ];
  }, [departments]);

  const filteredWorkOrders = useMemo(
    () => applyListFilters(items, workOrderFilters, filterValues),
    [items, workOrderFilters, filterValues],
  );
  const filtersActive = hasActiveFilters(filterValues);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteWorkOrder(deleteTarget.id));
    if (deleteWorkOrder.fulfilled.match(result)) {
      toast.success('Work order deleted');
      removeResult(deleteTarget.id);
      setDeleteTarget(null);
    } else toast.error(result.payload as string);
  };

  const getDeptName = (deptId?: string) =>
    departments.find((d) => d.id === deptId)?.name ?? '-';

  const columns: Column<WorkOrder>[] = [
    { key: 'workOrderNumber', header: 'WO Number' },
    {
      key: 'jobDesc',
      header: 'Job Description',
      render: (w) => w.jobDesc || '-',
      hideOnMobile: true,
    },
    {
      key: 'dept',
      header: 'Department',
      render: (w) => getDeptName(w.dept),
      hideOnMobile: true,
    },
    {
      key: 'state',
      header: 'State',
      render: (w) => getStateDisplayName(w.state || ''),
      hideOnMobile: true,
    },
    {
      key: 'validFrom',
      header: 'Valid From',
      render: (w) => w.validFrom || '-',
      hideOnMobile: true,
    },
    {
      key: 'validTo',
      header: 'Valid To',
      render: (w) => w.validTo || '-',
      hideOnMobile: true,
    },
    {
      key: 'status',
      header: 'Status',
      render: (w) => (
        <Badge variant={isExpired(w.validTo) ? 'secondary' : 'default'}>
          {isExpired(w.validTo) ? 'Expired' : 'Active'}
        </Badge>
      ),
    },
  ];

  if (initialLoading && allItems.length === 0) return <LoadingState />;

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Work Orders'
        description={
          filtersActive
            ? `${filteredWorkOrders.length} of ${allItems.length} work orders`
            : query.trim()
            ? `${items.length} match${items.length !== 1 ? 'es' : ''}`
            : `${allItems.length} work order${allItems.length !== 1 ? 's' : ''}`
        }
        action={
          <div className='flex gap-2'>
            <ExportExcelButton
              config={workOrderExportConfig}
              items={filteredWorkOrders}
              context={{ departments }}
            />
            <BulkUploadDialog
              config={workOrderBulkConfig}
              context={{ departments }}
              onSuccess={() => { void reloadAll(); }}
            />
            <Button onClick={() => navigate('/work-orders/new')}>
              <Plus className='h-4 w-4' /> Add Work Order
            </Button>
          </div>
        }
      />

      {allItems.length === 0 ? (
        <EmptyState
          title='No work orders'
          description='Create your first work order.'
          action={
            <Button onClick={() => navigate('/work-orders/new')}>
              <Plus className='h-4 w-4' /> Add Work Order
            </Button>
          }
        />
      ) : (
      <DataTable
        resetPageKey={JSON.stringify(filterValues)}
        toolbar={
          <ListFilterBar
            items={items}
            filters={workOrderFilters}
            values={filterValues}
            onChange={setFilterValues}
          />
        }
        emptyText={filtersActive ? 'No records match your search and filters.' : undefined}
        data={filteredWorkOrders}
        columns={columns}
        searchPlaceholder='Search work orders...'
        searchValue={query}
        onSearchChange={setQuery}
        searchLoading={searchLoading}
        actions={(item) => (
          <>
            <Button
              variant='ghost'
              size='icon-sm'
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/work-orders/${item.id}/edit`);
              }}
            >
              <Pencil className='h-4 w-4' />
            </Button>
            <Button
              variant='ghost'
              size='icon-sm'
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTarget(item);
              }}
            >
              <Trash2 className='h-4 w-4 text-destructive' />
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
