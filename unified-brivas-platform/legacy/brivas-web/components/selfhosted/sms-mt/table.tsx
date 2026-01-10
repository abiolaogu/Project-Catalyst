"use client";

import * as React from "react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronDown,
  MoreHorizontal,
  Calendar,
  Search,
  Filter,
} from "lucide-react";
import Addserviceimage from "@/components/assests/sms-addservices-img.svg";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import useSMSHistoryStore, { type SMSHistoryItem } from "@/store/selfHosted";
import { useEffect, useState } from "react";
import Image from "next/image";

export const columns: ColumnDef<SMSHistoryItem>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
        className="mx-auto"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className="mx-auto"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  },
  {
    accessorKey: "id",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 h-auto font-semibold"
        >
          ID
          <ArrowUpDown className="ml-1 h-3 w-3 sm:ml-2 sm:h-4 sm:w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="font-medium text-xs sm:text-sm">{row.getValue("id")}</div>
    ),
    size: 60,
  },
  {
    accessorKey: "to",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 h-auto font-semibold"
        >
          <span className="hidden sm:inline">Phone Number</span>
          <span className="sm:hidden">Phone</span>
          <ArrowUpDown className="ml-1 h-3 w-3 sm:ml-2 sm:h-4 sm:w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="font-mono text-xs sm:text-sm break-all">
        {row.getValue("to")}
      </div>
    ),
    size: 140,
  },
  {
    accessorKey: "serviceName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 h-auto font-semibold"
        >
          <span className="hidden md:inline">Service Name</span>
          <span className="md:hidden">Service</span>
          <ArrowUpDown className="ml-1 h-3 w-3 sm:ml-2 sm:h-4 sm:w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="text-xs sm:text-sm truncate max-w-[100px] sm:max-w-[150px]" title={row.getValue("serviceName")}>
        {row.getValue("serviceName")}
      </div>
    ),
    size: 120,
  },
  {
    accessorKey: "serviceCode",
    header: () => (
      <div className="font-semibold">
        <span className="hidden lg:inline">Service Code</span>
        <span className="lg:hidden">Code</span>
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-xs sm:text-sm font-mono">
        {row.getValue("serviceCode")}
      </div>
    ),
    size: 100,
  },
  {
    accessorKey: "operator",
    header: () => <div className="font-semibold">Operator</div>,
    cell: ({ row }) => (
      <div className="capitalize text-xs sm:text-sm">
        {row.getValue("operator")}
      </div>
    ),
    size: 90,
  },
  {
    accessorKey: "date",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 h-auto font-semibold"
        >
          Date
          <ArrowUpDown className="ml-1 h-3 w-3 sm:ml-2 sm:h-4 sm:w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue("date"));
      return (
        <div className="text-xs sm:text-sm whitespace-nowrap">
          <div className="block sm:hidden">
            {date.toLocaleDateString()}
          </div>
          <div className="hidden sm:block">
            {date.toLocaleString()}
          </div>
        </div>
      );
    },
    size: 140,
  },
  {
    id: "actions",
    enableHiding: false,
    header: () => <div className="w-8"></div>,
    cell: ({ row }) => {
      const sms = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-6 w-6 sm:h-8 sm:w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuLabel className="text-xs">Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(sms.id.toString())}
              className="text-xs"
            >
              Copy SMS ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs">View details</DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                if (
                  confirm("Are you sure you want to delete this SMS record?")
                ) {
                  // This would call your delete API
                  // Example: deleteService(sms.id)
                }
              }}
              className="text-red-600 text-xs"
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
    size: 50,
  },
];

export function SMSHistoryTable() {
  const { history, isLoading, error, fetchHistory } = useSMSHistoryStore();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [currentPage, setCurrentPage] = useState(1);

  // Date range state (default to last 2 months)
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setMonth(new Date().getMonth() - 2))
      .toISOString()
      .split("T")[0],
    stop: new Date().toISOString().split("T")[0],
  });

  // Mobile filter state
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchHistory({
      type: "sms",
      start: dateRange.start,
      stop: dateRange.stop,
      page: currentPage,
    });
  }, [fetchHistory, currentPage, dateRange]);

  const table = useReactTable({
    data: history,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  // Function to delete a service
  const deleteService = async (service_id: number) => {
    try {
      const response = await fetch("/service/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ service_id }),
      });

      if (!response.ok) {
        throw new Error("Failed to delete service");
      }

      // Refresh the data after successful deletion
      fetchHistory({
        type: "sms",
        start: dateRange.start,
        stop: dateRange.stop,
        page: currentPage,
      });
    } catch (error) {
      console.error("Error deleting service:", error);
      alert("Failed to delete service");
    }
  };

  return (
    <div className="w-full max-w-full bg-white shadow-lg rounded-lg p-2 sm:p-3 md:p-6 lg:p-7">
      {/* Header Section */}
      <div className="flex flex-col space-y-3 sm:space-y-6 py-2 sm:py-4">
        {/* Title and Mobile Filter Toggle */}
        <div className="flex items-center justify-between">
          <h1 className="font-semibold text-lg sm:text-xl lg:text-2xl text-gray-900">
            SMS History
          </h1>
          {/* Mobile Filter Toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>
        {/* Filters Section */}
        <div className={`space-y-3 ${showFilters ? 'block' : 'hidden md:block'}`}> 
          {/* Date Range and Search Row */}
          <div className="flex flex-col lg:flex-row gap-2 lg:gap-4 lg:items-center w-full">
            {/* Date Range */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 lg:gap-3 w-full">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span className="hidden sm:inline">Date Range:</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) =>
                    setDateRange((prev) => ({ ...prev, start: e.target.value }))
                  }
                  className="text-xs sm:text-sm w-full sm:w-36"
                />
                <span className="text-xs text-gray-500">to</span>
                <Input
                  type="date"
                  value={dateRange.stop}
                  onChange={(e) =>
                    setDateRange((prev) => ({ ...prev, stop: e.target.value }))
                  }
                  className="text-xs sm:text-sm w-full sm:w-36"
                />
              </div>
            </div>
            {/* Search and Actions */}
            <div className="flex flex-col sm:flex-row gap-2 lg:ml-auto lg:gap-4 w-full sm:w-auto">
              {/* Search Input */}
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search phone number..."
                  value={(table.getColumn("to")?.getFilterValue() as string) ?? ""}
                  onChange={(event) =>
                    table.getColumn("to")?.setFilterValue(event.target.value)
                  }
                  className="pl-10 w-full sm:w-64 bg-purple-50 border-purple-200 focus:border-purple-400 text-sm"
                />
              </div>
              {/* Column Visibility */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="w-full sm:w-auto">
                    <span className="hidden sm:inline">Columns</span>
                    <span className="sm:hidden">Cols</span>
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {table
                    .getAllColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => {
                      return (
                        <DropdownMenuCheckboxItem
                          key={column.id}
                          className="capitalize text-sm"
                          checked={column.getIsVisible()}
                          onCheckedChange={(value) =>
                            column.toggleVisibility(!!value)
                          }
                        >
                          {column.id === "to" ? "Phone Number" : 
                           column.id === "serviceName" ? "Service Name" :
                           column.id === "serviceCode" ? "Service Code" :
                           column.id}
                        </DropdownMenuCheckboxItem>
                      );
                    })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex justify-center items-center h-48 sm:h-64">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-purple-700"></div>
        </div>
      ) : error ? (
        /* Error State */
        <div className="h-full flex flex-col items-center justify-center py-12">
          <div className="mb-4">
            <Image
              src={Addserviceimage || "/placeholder.svg"}
              alt="No services"
              className="w-32 h-32 sm:w-40 sm:h-40 mx-auto"
            />
          </div>
          <div className="text-center text-red-500 p-4 text-sm sm:text-base">
            {error}
          </div>
        </div>
      ) : (
        <>
          {/* Table Container with Horizontal Scroll */}
          <div className="rounded-md border overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="min-w-[700px]">
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id} className="bg-gray-50">
                      {headerGroup.headers.map((header) => {
                        return (
                          <TableHead 
                            key={header.id}
                            className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-semibold"
                            style={{ width: header.getSize() }}
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </TableHead>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && "selected"}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell 
                            key={cell.id}
                            className="px-2 sm:px-4 py-2 sm:py-3"
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={columns.length}
                        className="h-24 text-center text-sm text-gray-500"
                      >
                        No SMS records found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Pagination Section */}
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0 py-4">
            <div className="text-xs sm:text-sm text-gray-600 order-2 sm:order-1">
              {table.getFilteredSelectedRowModel().rows.length} of{" "}
              {table.getFilteredRowModel().rows.length} row(s) selected
            </div>
            
            <div className="flex items-center space-x-2 order-1 sm:order-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (currentPage > 1) {
                    setCurrentPage((prev) => prev - 1);
                  }
                }}
                disabled={currentPage === 1}
                className="text-xs sm:text-sm"
              >
                Previous
              </Button>
              
              <span className="text-xs sm:text-sm text-gray-600 px-2">
                Page {currentPage}
              </span>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCurrentPage((prev) => prev + 1);
                }}
                className="text-xs sm:text-sm"
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}