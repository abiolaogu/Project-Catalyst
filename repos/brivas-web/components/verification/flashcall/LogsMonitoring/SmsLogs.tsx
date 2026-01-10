"use client";

import { useState, useEffect } from "react";
import { Search, Download } from "lucide-react";
import { useVerificationStore } from "@/store/verificationStore";
import onlineimg from "@/components/assests/OnlineSearch.svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Image from "next/image";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Replace the existing component with this updated version that includes pagination
export default function FlashCallHistory() {
  const { smsTable, smsTableError, isSmsTableLoading, fetchSmsOtpTable } =
    useVerificationStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 7;

  useEffect(() => {
    fetchSmsOtpTable();
  }, [fetchSmsOtpTable]);

  useEffect(() => {
    // Reset to first page when filters change
    setCurrentPage(1);
  }, [searchQuery, statusFilter, dateFilter]);

  const filteredCalls = smsTable.filter((call) => {
    const matchesSearch =
      call.to.toLowerCase().includes(searchQuery.toLowerCase()) ||
      call.from.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || call.status === statusFilter;
    // Simple date filter implementation - can be expanded based on requirements
    const matchesDate = dateFilter === "all" || call.date === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredCalls.length / rowsPerPage);
  const paginatedCalls = filteredCalls.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const formatDateTime = (dateStr: string, timeStr: string) => {
    try {
      const date = new Date(`${dateStr}T${timeStr}`);
      return format(date, "dd/MM/yyyy HH:mm:ss");
    } catch (error) {
      return `${dateStr} ${timeStr}`;
    }
  };

  const handleDownloadReport = () => {
    // Implementation for downloading report
    console.log("Downloading report...");
    // Could implement CSV export here
  };

  return (
    <div className="w-full bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-2xl font-bold">Flash Call Logs</h1>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>

            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="2024-12-06">Today</SelectItem>
                <SelectItem value="2024-12-05">Yesterday</SelectItem>
                <SelectItem value="last7days">Last 7 Days</SelectItem>
                <SelectItem value="last30days">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>

            <div className="relative w-full sm:w-[280px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search MSISDNs"
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Button
              variant="outline"
              className="gap-2 whitespace-nowrap"
              onClick={handleDownloadReport}
            >
              <Download className="h-4 w-4" />
              Download report
            </Button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>MSISDN</TableHead>
              <TableHead>Sent time</TableHead>
              <TableHead>Delivery time</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!isSmsTableLoading && paginatedCalls.length > 0 ? (
              paginatedCalls.map((call, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{call.to}</TableCell>
                  <TableCell>{formatDateTime(call.date, call.time)}</TableCell>
                  <TableCell>{formatDateTime(call.date, call.time)}</TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        call.status === "delivered"
                          ? "bg-green-100 text-green-800"
                          : call.status === "fail"
                          ? "bg-red-300 text-black"
                          : call.status === "pending"
                          ? "bg-yellow-300 text-balck"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {call.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-[400px] text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Image
                      src={onlineimg}
                      alt="No data"
                      width={150}
                      height={150}
                      className="mb-4"
                    />
                    <p className="text-gray-500">No data available</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {filteredCalls.length > 0 && (
        <div className="flex items-center justify-between px-6 py-4 border-t">
          <div className="text-sm text-gray-500">
            Showing{" "}
            {Math.min(
              filteredCalls.length,
              (currentPage - 1) * rowsPerPage + 1
            )}{" "}
            to {Math.min(filteredCalls.length, currentPage * rowsPerPage)} of{" "}
            {filteredCalls.length} entries
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="sr-only">Previous Page</span>
            </Button>
            <div className="text-sm">
              Page {currentPage} of {totalPages || 1}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages || totalPages === 0}
            >
              <ChevronRight className="h-4 w-4" />
              <span className="sr-only">Next Page</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
