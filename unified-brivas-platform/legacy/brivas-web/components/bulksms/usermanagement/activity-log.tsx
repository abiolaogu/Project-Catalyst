'use client'

import { Search } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

// import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Download, ChevronDown } from 'lucide-react'


export default function ActivityLog() {
  const stats = [
    { label: "Sent messages", value: "0" },
    { label: "Successful", value: "0" },
    { label: "Undelivered", value: "0" },
    { label: "Rejected", value: "0" },
    { label: "Total units consumed", value: "0" },
  ]

  const messages = [
    {
      type: "SMS",
      userId: "BR2341",
      sentTo: "(234) 80 0118 89",
      date: "12-09-2024",
      status: "Delivered",
      unit: "3"
    },
    {
      type: "SMS", 
      userId: "BR2341",
      sentTo: "(234) 80 0118 89",
      date: "12-09-2024", 
      status: "Delivered",
      unit: "3"
    },
    {
      type: "SMS",
      userId: "BR2341", 
      sentTo: "(302) 555-0107",
      date: "12-09-2024",
      status: "Delivered",
      unit: "3"
    },
    {
      type: "SMS",
      userId: "BR2341",
      sentTo: "(252) 555-0126",
      date: "12-09-2024",
      status: "Delivered", 
      unit: "3"
    },
    {
      type: "SMS",
      userId: "BR2341",
      sentTo: "(629) 555-0129", 
      date: "18-09-2024",
      status: "Undelivered",
      unit: "0"
    }
  ]

  return (
    
    <div className="p-6 space-y-6">
  {/* Align dropdown to the right */}
  <div className="flex justify-end">
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="rounded-full px-6 py-2 text-gray-600 hover:text-gray-700 border-gray-300 hover:bg-gray-50"
        >
          <Download className="mr-2 h-4 w-4" />
          Export
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[200px]">
        <DropdownMenuItem>Export as CSV</DropdownMenuItem>
        <DropdownMenuItem>Export as PDF</DropdownMenuItem>
        <DropdownMenuItem>Export as Excel</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>

  {/* Stats Cards */}
  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
    {stats.map((stat, index) => (
      <Card key={index}>
        <CardContent className="p-6">
          <div className="text-sm text-muted-foreground">{stat.label}</div>
          <div className="text-2xl font-bold">{stat.value}</div>
        </CardContent>
      </Card>
    ))}
  </div>

  {/* Main Content Card */}
  <Card>
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 ">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Users name</h2>
            <div className="text-sm text-green-600">Adenuga Jane</div>
          </div>
          <div className='place-items-start'>
            <Search className="absolute left-2 top-2.5 h-4 w-4 bg-yellow-300" />
            <input
              placeholder="Search by User ID"
              className="pl-8 h-[45px] w-[300px] rounded-lg border border-input bg-purple-100 px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 ">
    {/* Search and Filters */}
    <div className="flex flex-col md:flex-row justify-between items-center w-full gap-4 ">
      {/* Search Bar Aligned Left */}
      <div className="flex-1 ">
        {/* <div className="relative w-full md:w-[200px]">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            placeholder="Search by User ID"
            className="pl-8 h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div> */}
      </div>
      </div>

    {/* Filters Aligned Right */}
    <div className="flex gap-2">
      <Select defaultValue="date">
        <SelectTrigger className="w-[120px] bg-purple-100">
          <SelectValue placeholder="Date" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="date">Date</SelectItem>
          <SelectItem value="today">Today</SelectItem>
          <SelectItem value="yesterday">Yesterday</SelectItem>
        </SelectContent>
      </Select>
      <Select defaultValue="sms">
        <SelectTrigger className="w-[120px] bg-purple-100">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sms">SMS only</SelectItem>
          <SelectItem value="all">All Types</SelectItem>
        </SelectContent>
      </Select>
    </div>
  </div>
</div>


      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Sent to</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Unit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.map((message, index) => (
              <TableRow key={index}>
                <TableCell>{message.type}</TableCell>
                <TableCell>{message.userId}</TableCell>
                <TableCell>{message.sentTo}</TableCell>
                <TableCell>{message.date}</TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                      message.status === "Delivered"
                        ? "bg-green-50 text-green-600"
                        : "bg-yellow-50 text-yellow-600"
                    }`}
                  >
                    {message.status}
                  </span>
                </TableCell>
                <TableCell>{message.unit}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-muted-foreground">
          Showing data 1 to 8 of 256K entries
        </div>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">2</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">4</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">40</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </CardContent>
  </Card>
</div>

  )
}

