"use client";

import { Search, CalendarIcon, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useState, useEffect } from "react";
import { useTransactionStore } from "@/store/userStore";

export default function PaymentHistory() {
  const { transactions, isLoading, error, currentPage, fetchTransactions } =
    useTransactionStore();
  const [date, setDate] = useState<Date>();
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTransactions(0);
  }, [fetchTransactions]);

  const handlePageChange = (page: number) => {
    fetchTransactions(page);
  };

  return (
    <div className="bg-gray-50 p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-6xl space-y-4 sm:space-y-6 md:space-y-8">
        <div className="space-y-1 sm:space-y-2">
          <h1 className="text-xl sm:text-2xl font-medium tracking-tight">
            Payment History
          </h1>
          <p className="text-xs sm:text-sm text-gray-600">
            View a record of all your transactions, including deposits,
            withdrawals, and purchases
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              className="pl-9 w-full sm:w-[281px] h-[38px] bg-purple-100"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full sm:w-[240px] justify-start text-left font-normal bg-purple-100",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : <span>Date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="rounded-lg bg-white p-3 sm:p-4 md:p-6 shadow-sm">
          {isLoading ? (
            <p>Loading transactions...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-gray-500 whitespace-nowrap">Date</TableHead>
                    <TableHead className="text-gray-500 whitespace-nowrap">Transaction ID</TableHead>
                    <TableHead className="text-gray-500 whitespace-nowrap">Amount</TableHead>
                    <TableHead className="text-gray-500 whitespace-nowrap">Status</TableHead>
                    <TableHead className="text-gray-500 whitespace-nowrap">Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="whitespace-nowrap">
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{transaction.trxId}</TableCell>
                      <TableCell className="whitespace-nowrap">₦{transaction.amount}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span
                          className={cn(
                            "rounded-full px-2 py-1 text-xs sm:text-sm font-medium",
                            transaction.status === "Success"
                              ? "bg-green-50 text-green-600"
                              : transaction.status === "Pending"
                              ? "bg-yellow-50 text-yellow-600"
                              : "bg-red-50 text-red-600"
                          )}
                        >
                          {transaction.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon">
                          <FileText className="h-4 w-4 text-gray-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between border-t pt-4 gap-2">
            <p className="text-xs sm:text-sm text-gray-500">
              Showing page {currentPage + 1}
            </p>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => handlePageChange(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
              >
                &lt;
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => handlePageChange(currentPage + 1)}
              >
                &gt;
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
