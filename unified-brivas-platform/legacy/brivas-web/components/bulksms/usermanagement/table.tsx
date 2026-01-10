"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react";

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
import { useCustomerStore } from "@/store/userStore";

export type Customer = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  balance: string;
  isVerified: boolean;
  isActive: boolean;
};

export const columns: ColumnDef<Customer>[] = [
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
        onClick={(e) => e.stopPropagation()}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        onClick={(e) => e.stopPropagation()}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => (
      <div
        className={`capitalize flex items-center ${
          row.getValue("isActive") ? "text-green-500" : "text-red-500"
        }`}
      >
        <span className="w-2 h-2 rounded-full mr-2 inline-block bg-current"></span>
        <span className="truncate">
          {row.getValue("isActive") ? "Active" : "Inactive"}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "firstName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            column.toggleSorting(column.getIsSorted() === "asc");
          }}
          className="p-0 sm:p-2"
        >
          <span className="hidden sm:inline">First Name</span>
          <span className="sm:hidden">First</span>
          <ArrowUpDown className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="truncate max-w-[60px] sm:max-w-none">{row.getValue("firstName")}</div>
    ),
  },
  {
    accessorKey: "lastName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            column.toggleSorting(column.getIsSorted() === "asc");
          }}
          className="p-0 sm:p-2"
        >
          <span className="hidden sm:inline">Last Name</span>
          <span className="sm:hidden">Last</span>
          <ArrowUpDown className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="truncate max-w-[60px] sm:max-w-none">{row.getValue("lastName")}</div>
    ),
  },
  {
    accessorKey: "email",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            column.toggleSorting(column.getIsSorted() === "asc");
          }}
          className="p-0 sm:p-2"
        >
          <span className="hidden sm:inline">Email</span>
          <span className="sm:hidden">Email</span>
          <ArrowUpDown className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <div className="lowercase truncate max-w-[100px] sm:max-w-[150px] md:max-w-[200px] lg:max-w-none">
        {row.getValue("email")}
      </div>
    ),
  },
  {
    accessorKey: "phoneNumber",
    header: () => <span className="hidden md:inline">Phone</span>,
    cell: ({ row }) => (
      <div className="hidden md:block truncate">{row.getValue("phoneNumber")}</div>
    ),
  },
  {
    accessorKey: "balance",
    header: () => <span className="hidden sm:inline">Balance</span>,
    cell: ({ row }) => (
      <div className="hidden sm:block font-medium">{row.getValue("balance")}</div>
    ),
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              navigator.clipboard.writeText(row.original.id.toString());
            }}>
              Copy ID
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              navigator.clipboard.writeText(row.original.email);
            }}>
              Copy Email
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              // Add your edit logic here
            }}>
              Edit Customer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

export function DataTableDemo() {
  const router = useRouter();
  const { customers, fetchCustomers } = useCustomerStore();

  React.useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [currentPage, setCurrentPage] = React.useState(0);

  // Set initial column visibility based on screen size
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) { // sm breakpoint
        setColumnVisibility({
          phoneNumber: false,
          balance: false,
          lastName: true,
          email: true,
        });
      } else if (window.innerWidth < 768) { // md breakpoint
        setColumnVisibility({
          phoneNumber: false,
          balance: true,
          lastName: true,
          email: true,
        });
      } else {
        setColumnVisibility({
          phoneNumber: true,
          balance: true,
          lastName: true,
          email: true,
        });
      }
    };

    // Set initial state
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Clean up
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleRowClick = (id: string | number) => {
    if (!id) {
      console.error("No ID provided for navigation");
      return;
    }

    const userId = id.toString();
    router.push(`/bulksms/user-management/${userId}`);
  };

  const table = useReactTable({
    data: customers,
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
      pagination: {
        pageIndex: currentPage,
        pageSize: 10,
      },
    },
  });

  // Track total pages for pagination UI
  const totalPages = table.getPageCount();

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row items-center py-2 sm:py-4 gap-2">
        <Input
          placeholder="Filter emails..."
          value={(table.getColumn("email")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("email")?.setFilterValue(event.target.value)
          }
          className="w-full sm:max-w-xs"
        />
        <div className="flex gap-2 w-full sm:w-auto sm:ml-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                <span className="mr-1">Columns</span> <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      <div className="rounded-md border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id} className="whitespace-nowrap px-2 py-2 sm:px-4 sm:py-3">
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
                    onClick={() => handleRowClick(row.original.id)}
                    className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="px-2 py-2 sm:px-4 sm:py-3">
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
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 py-4">
        <div className="text-xs sm:text-sm text-muted-foreground order-2 sm:order-1">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        
        <div className="flex items-center justify-center space-x-2 order-1 sm:order-2 w-full sm:w-auto">
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                table.setPageIndex(0);
                setCurrentPage(0);
              }}
              disabled={!table.getCanPreviousPage()}
              className="hidden sm:flex h-8 w-8 p-0 sm:h-8"
            >
              <span className="sr-only">Go to first page</span>
              <span>1</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                table.previousPage();
                setCurrentPage(table.getState().pagination.pageIndex - 1);
              }}
              disabled={!table.getCanPreviousPage()}
              className="h-8 sm:h-8"
            >
              <span>Previous</span>
            </Button>
          </div>
          
          <span className="text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {Math.max(1, table.getPageCount())}
          </span>
          
          <div className="flex gap-1">
            <Button
              variant="outline" 
              size="sm"
              onClick={() => {
                table.nextPage();
                setCurrentPage(table.getState().pagination.pageIndex + 1);
              }}
              disabled={!table.getCanNextPage()}
              className="h-8 sm:h-8"
            >
              <span>Next</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                table.setPageIndex(table.getPageCount() - 1);
                setCurrentPage(table.getPageCount() - 1);
              }}
              disabled={!table.getCanNextPage()}
              className="hidden sm:flex h-8 w-8 p-0 sm:h-8"
            >
              <span className="sr-only">Go to last page</span>
              <span>{table.getPageCount()}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}