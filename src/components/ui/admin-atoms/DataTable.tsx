"use client";

import React, { useState } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Inbox,
} from "lucide-react";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  pageCount?: number; // Total page count for server-side pagination
  pageIndex?: number; // Current page index (0-indexed)
  pageSize?: number; // Current page size
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  onSortChange?: (sortBy: string | null, sortDescending: boolean) => void;
  onSelectionChange?: (selectedRows: TData[]) => void;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  pageCount = 1,
  pageIndex = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  onSelectionChange,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      rowSelection,
    },
    onSortingChange: (updater) => {
      const nextSorting = typeof updater === "function" ? updater(sorting) : updater;
      setSorting(nextSorting);

      if (onSortChange) {
        if (nextSorting.length > 0) {
          onSortChange(nextSorting[0].id, nextSorting[0].desc);
        } else {
          onSortChange(null, false);
        }
      }
    },
    onRowSelectionChange: (updater) => {
      const nextSelection = typeof updater === "function" ? updater(rowSelection) : updater;
      setRowSelection(nextSelection);

      if (onSelectionChange) {
        const selectedIndices = Object.keys(nextSelection).map(Number);
        const selectedRows = selectedIndices.map((idx) => data[idx]).filter(Boolean);
        onSelectionChange(selectedRows);
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true, // Server-side pagination
    pageCount,
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Table Container */}
      <div className="w-full overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xs">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-black uppercase tracking-wider text-slate-450">
                  {headerGroup.headers.map((header) => {
                    const isSortable = header.column.getCanSort();
                    return (
                      <th
                        key={header.id}
                        className="py-4 px-6 select-none"
                        style={{ width: header.column.getSize() }}
                      >
                        {header.isPlaceholder ? null : isSortable ? (
                          <button
                            onClick={header.column.getToggleSortingHandler()}
                            className="flex items-center gap-1.5 hover:text-slate-900 transition-colors cursor-pointer group font-black"
                          >
                            <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                            {header.column.getIsSorted() === "desc" ? (
                              <ArrowDown className="h-3.5 w-3.5 text-slate-900" />
                            ) : header.column.getIsSorted() === "asc" ? (
                              <ArrowUp className="h-3.5 w-3.5 text-slate-900" />
                            ) : (
                              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-650 transition-colors" />
                            )}
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>

            <tbody>
              {isLoading ? (
                // Skeleton Loader Rows
                Array.from({ length: pageSize }).map((_, rIdx) => (
                  <tr key={rIdx} className="border-b border-slate-100/50 bg-slate-50/20 animate-pulse">
                    {columns.map((_, cIdx) => (
                      <td key={cIdx} className="py-4.5 px-6">
                        <div className="h-4 bg-slate-100 rounded-md w-3/4"></div>
                      </td>
                    ))}
                  </tr>
                ))
              ) : data.length === 0 ? (
                // Empty State
                <tr>
                  <td colSpan={columns.length} className="py-16 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-3">
                      <Inbox className="h-10 w-10 text-slate-350 stroke-[1.5]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Данные отсутствуют</span>
                      <span className="text-[10px] text-slate-450 uppercase tracking-widest font-bold">Попробуйте изменить параметры фильтрации</span>
                    </div>
                  </td>
                </tr>
              ) : (
                // Real Data Rows
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className={`border-b border-slate-100/55 hover:bg-slate-50/20 transition-colors ${
                      row.getIsSelected() ? "bg-red-50/10" : ""
                    }`}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="py-4 px-6 text-xs text-slate-700 font-bold whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Controls */}
      {!isLoading && data.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2 py-1 text-slate-450 text-[10px] font-bold uppercase tracking-wider">
          {/* Row selection detail */}
          <div className="text-[10px] text-slate-400 font-bold">
            {Object.keys(rowSelection).length > 0 && (
              <span>Выбрано строк: {Object.keys(rowSelection).length} из {data.length}</span>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {/* Page size select */}
            {onPageSizeChange && (
              <div className="flex items-center gap-2">
                <span>Строк на странице:</span>
                <select
                  value={pageSize}
                  onChange={(e) => onPageSizeChange(Number(e.target.value))}
                  className="bg-white border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1 text-[10px] font-bold outline-none focus:border-slate-900 transition-colors cursor-pointer"
                >
                  {[5, 10, 20, 30, 40, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex items-center gap-1.5">
              <span>
                Страница <strong className="text-slate-800">{pageIndex + 1}</strong> из{" "}
                <strong className="text-slate-800">{pageCount}</strong>
              </span>

              <div className="flex items-center gap-1 ml-2">
                <button
                  onClick={() => onPageChange?.(1)}
                  disabled={pageIndex === 0}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-30 disabled:hover:text-slate-500 disabled:hover:bg-white transition-colors cursor-pointer"
                >
                  <ChevronsLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onPageChange?.(pageIndex)}
                  disabled={pageIndex === 0}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-30 disabled:hover:text-slate-500 disabled:hover:bg-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onPageChange?.(pageIndex + 2)}
                  disabled={pageIndex >= pageCount - 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-30 disabled:hover:text-slate-500 disabled:hover:bg-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onPageChange?.(pageCount)}
                  disabled={pageIndex >= pageCount - 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-30 disabled:hover:text-slate-500 disabled:hover:bg-white transition-colors cursor-pointer"
                >
                  <ChevronsRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
