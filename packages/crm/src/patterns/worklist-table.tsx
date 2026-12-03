/** Reusable CRM worklist table with explicit loading, empty, blocked, and sort states. */
import React from "react";
import {
  Checkbox,
  DataTable,
  EmptyState,
  IconButton,
  InlineAlert,
  LoadingState,
  Panel,
  PanelHeader,
  Select,
  TablePagination,
  cn
} from "@taliya/ui";
import type { DataTableColumn, DataTableSortState } from "@taliya/ui";

export type CrmWorklistTableState = "source" | "loading" | "empty" | "blocked";
export type CrmWorklistTableDensity = "default" | "compact";

export interface CrmWorklistTableColumn<T extends { id: string }> extends DataTableColumn<T> {
  sortValue?: (row: T) => string | number;
}

export interface CrmWorklistTablePagination {
  label: React.ReactNode;
  itemsPerPage?: React.ReactNode;
  page?: number;
  pageCount?: number;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
  onItemsPerPageClick?: () => void;
  onPreviousPage?: () => void;
  onNextPage?: () => void;
  onPageChange?: (page: number) => void;
}

export interface CrmWorklistTableProps<T extends { id: string }> extends Omit<React.HTMLAttributes<HTMLElement>, "onSelect"> {
  actionColumnWidth?: React.CSSProperties["width"];
  ariaLabel: string;
  blockedDescription?: React.ReactNode;
  blockedTitle?: string;
  caption?: React.ReactNode;
  columns: Array<CrmWorklistTableColumn<T>>;
  emptyDescription?: string;
  emptyTitle?: string;
  density?: CrmWorklistTableDensity;
  heading?: React.ReactNode;
  headingAction?: React.ReactNode;
  headingDescription?: React.ReactNode;
  loadingTitle?: string;
  minTableWidth?: React.CSSProperties["minWidth"];
  /** Opt-in narrow cards; preserves the configured fields and shared sort/page state. */
  mobileLayout?: {
    primaryKey: keyof T | string;
    visibleKeys?: Array<keyof T | string>;
    rowLabel?: (row: T) => string;
    openLabel?: string;
  };
  onRowSelect?: (row: T) => void;
  onSelectionChange?: (rowId: string, selected: boolean) => void;
  onSelectAll?: (rowIds: string[], selected: boolean) => void;
  pageSizeLabel?: string;
  pagination?: CrmWorklistTablePagination;
  rowActions?: (row: T) => React.ReactNode;
  rows: T[];
  selectable?: boolean;
  selectedRowIds?: string[];
  selectedRowId?: string;
  state?: CrmWorklistTableState;
  sort?: DataTableSortState;
  onSortChange?: (sort: DataTableSortState | undefined) => void;
}

function crmWorklistTableSortValue<T extends { id: string }>(row: T, column: CrmWorklistTableColumn<T>) {
  if (column.sortValue) return String(column.sortValue(row));
  const value = row[column.key as keyof T];
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

export function CrmWorklistTable<T extends { id: string }>({
  actionColumnWidth,
  ariaLabel,
  blockedDescription = "A lista esta indisponivel.",
  blockedTitle = "Lista bloqueada",
  caption,
  className,
  columns,
  density = "default",
  emptyDescription = "Os registros desta fila aparecem aqui.",
  emptyTitle = "Nenhum registro",
  heading,
  headingAction,
  headingDescription,
  loadingTitle = "Carregando lista",
  minTableWidth = "var(--taliya-control-table-min-width)",
  mobileLayout,
  onRowSelect,
  onSelectionChange,
  onSelectAll,
  pageSizeLabel,
  pagination,
  rowActions,
  rows,
  selectable,
  selectedRowIds,
  selectedRowId,
  sort,
  state = "source",
  onSortChange,
  ...props
}: CrmWorklistTableProps<T>) {
  const isLoading = state === "loading";
  const isBlocked = state === "blocked";
  const [internalSort, setInternalSort] = React.useState<DataTableSortState | undefined>();
  const activeSort = sort ?? internalSort;
  const controlsDisabled = isLoading || isBlocked;
  const tableRows = React.useMemo(() => {
    const sourceRows = state === "empty" ? [] : rows;
    if (!activeSort) return sourceRows;
    const sortedColumn = columns.find((column) => String(column.key) === activeSort.key);
    if (!sortedColumn) return sourceRows;
    return [...sourceRows].sort((first, second) => {
      const firstValue = crmWorklistTableSortValue(first, sortedColumn);
      const secondValue = crmWorklistTableSortValue(second, sortedColumn);
      const result = firstValue.localeCompare(secondValue, "pt-BR", { numeric: true, sensitivity: "base" });
      return activeSort.direction === "ascending" ? result : result * -1;
    });
  }, [activeSort, columns, rows, state]);

  const recordsId = React.useId();
  const primaryColumn = columns.find(column => column.key === mobileLayout?.primaryKey) ?? columns[0];
  const sortOptions = columns.filter(column => column.sortable).flatMap(column =>
    (["ascending", "descending"] as const).map(direction => ({
      value: `${direction}:${String(column.key)}`,
      label: `${typeof column.header === "string" ? column.header : String(column.key)} · ${direction === "ascending" ? "crescente" : "decrescente"}`,
      sort: { key: String(column.key), direction }
    }))
  );
  const cardFields = columns.filter(column => column !== primaryColumn);
  const visibleKeys = mobileLayout?.visibleKeys;
  const primaryFields = visibleKeys ? cardFields.filter(column => visibleKeys.includes(column.key)) : cardFields;
  const extraFields = cardFields.filter(column => !primaryFields.includes(column));
  const defaultRowAction = mobileLayout && onRowSelect ? (row: T) => <IconButton
    icon="chevronRight"
    label={mobileLayout.rowLabel?.(row) ?? `${mobileLayout.openLabel ?? "Abrir registro"} ${String(row[mobileLayout.primaryKey as keyof T] ?? row.id)}`}
    disabled={controlsDisabled}
    onClick={() => onRowSelect(row)}
    variant="ghost"
  /> : undefined;
  const handleSortChange = (nextSort: DataTableSortState | undefined) => {
    if (controlsDisabled) return;
    if (sort === undefined) setInternalSort(nextSort);
    onSortChange?.(nextSort);
  };

  return (
    <Panel
      aria-busy={isLoading || undefined}
      aria-label={ariaLabel}
      className={cn("tcrm-worklist-table", mobileLayout && "tcrm-worklist-table--cards", density !== "default" && `tcrm-worklist-table--${density}`, className)}
      data-component="CrmWorklistTable"
      data-density={density}
      data-state={state}
      {...props}
    >
      {heading ? <PanelHeader compact action={headingAction} description={headingDescription} title={heading} /> : null}
      {isLoading ? (
        <LoadingState title={loadingTitle} variant="skeleton" />
      ) : tableRows.length > 0 ? (
        <>
          <DataTable
            actionColumnWidth={actionColumnWidth ?? (mobileLayout && !rowActions ? "var(--taliya-space-16)" : undefined)}
            className="tcrm-worklist-table__data"
            columns={columns}
            density="dense"
            minWidth={minTableWidth}
            selectable={selectable}
            onSelectAll={onSelectAll}
            selectionDisabled={controlsDisabled}
            onRowClick={(row) => {
              if (!controlsDisabled) onRowSelect?.(row);
            }}
            onRowSelect={controlsDisabled ? undefined : onSelectionChange}
            rows={tableRows}
            rowActions={rowActions ?? defaultRowAction}
            selectedRowIds={selectedRowIds}
            selectedRowId={selectedRowId}
            sort={activeSort}
            onSortChange={handleSortChange}
          />
          {mobileLayout ? <div className="tcrm-worklist-table__mobile">
            {sortOptions.length > 0 ? <Select
              label="Ordenar registros"
              fieldSize="sm"
              disabled={controlsDisabled}
              value={activeSort ? `${activeSort.direction}:${activeSort.key}` : "query-order"}
              options={[{ value: "query-order", label: "Ordem da consulta" }, ...sortOptions]}
              onValueChange={value => handleSortChange(sortOptions.find(option => option.value === value)?.sort)}
            /> : null}
            <ul className="tcrm-worklist-table__cards" aria-label={`${ariaLabel} em cartões`}>
              {tableRows.map((row, index) => {
                const titleId = `${recordsId}-${index}`;
                return <li key={row.id}>
                  <article className="tcrm-worklist-table__card" aria-current={row.id === selectedRowId ? "true" : undefined} aria-labelledby={titleId} data-row-id={row.id}>
                    <div className="tcrm-worklist-table__card-heading">
                      {selectable ? <Checkbox aria-label={`Selecionar ${String(row[mobileLayout.primaryKey as keyof T] ?? row.id)}`} disabled={controlsDisabled} checked={selectedRowIds?.includes(row.id) ?? false} onChange={event => onSelectionChange?.(row.id, event.target.checked)} /> : null}
                      <h3 id={titleId}>{primaryColumn ? (primaryColumn.render ? primaryColumn.render(row) : row[primaryColumn.key as keyof T] as React.ReactNode) : row.id}</h3>
                      {!rowActions ? defaultRowAction?.(row) : null}
                    </div>
                    <dl className={cn("tcrm-worklist-table__card-facts", mobileLayout.visibleKeys && "tcrm-worklist-table__card-facts--primary")}>
                      {primaryFields.map(column => <div key={String(column.key)}>
                        <dt className={mobileLayout.visibleKeys ? "tl-sr-only" : undefined}>{column.header}</dt>
                        <dd>{column.render ? column.render(row) : row[column.key as keyof T] as React.ReactNode}</dd>
                      </div>)}
                    </dl>
                    {extraFields.length > 0 ? <details className="tcrm-worklist-table__card-details">
                      <summary>Mais informações</summary>
                      <dl className="tcrm-worklist-table__card-facts">
                        {extraFields.map(column => <div key={String(column.key)}><dt>{column.header}</dt><dd>{column.render ? column.render(row) : row[column.key as keyof T] as React.ReactNode}</dd></div>)}
                      </dl>
                    </details> : null}
                    {!controlsDisabled && rowActions ? <div className="tcrm-worklist-table__card-actions">{rowActions(row)}</div> : null}
                  </article>
                </li>;
              })}
            </ul>
          </div> : null}
          {caption ? <p className="tcrm-worklist-table__caption">{caption}</p> : null}
          {pagination ? (
            <TablePagination
              className="tcrm-worklist-table__pagination"
              itemsPerPageLabel={pageSizeLabel}
              itemsPerPageValue={pagination.itemsPerPage}
              label={String(pagination.label)}
              nextDisabled={controlsDisabled || pagination.nextDisabled}
              onItemsPerPageClick={pagination.onItemsPerPageClick}
              onNext={pagination.onNextPage}
              onPageChange={pagination.onPageChange}
              onPrevious={pagination.onPreviousPage}
              page={pagination.page ?? 1}
              pageCount={pagination.pageCount ?? 1}
              previousDisabled={controlsDisabled || pagination.previousDisabled}
            />
          ) : null}
        </>
      ) : isBlocked ? null : (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      )}
      {isBlocked ? <InlineAlert tone="warning" title={blockedTitle}>{blockedDescription}</InlineAlert> : null}
    </Panel>
  );
}
