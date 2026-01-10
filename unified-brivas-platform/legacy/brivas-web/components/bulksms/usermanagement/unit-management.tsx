"use client";

import { useState } from "react";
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
import { Card } from "@/components/ui/card";
import { Filter, Coins } from "lucide-react";
import Image from "next/image";
import coinimg from "@/components/assests/coin.svg"

// Define the User interface outside the component
interface User {
  customerName: string;
  userId: string;
  phoneNumber: string;
  email: string;
  status: string;
}

export default function Unitmanagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [users] = useState<User[]>([
    {
      customerName: "Jane Adenuga",
      userId: "BR2341",
      phoneNumber: "(234) 80 0118 89",
      email: "jane@microsoft.com",
      status: "Active",
    },
  ]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-medium tracking-tight">Users Unit Management</h1>
        <p className="text-[#282828]">
        Allocate SMS units to customers.
        </p>
      </div>

      <div className="flex gap-4 flex-col sm:flex-row ">
        <div className="relative ">
          <Input
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 bg-purple-100 w-[300px] border border-purple-200 hover:opacity-70"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="absolute left-2.5 top-2.5 h-5 w-5 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        <Button variant="outline" className="w-full sm:w-auto bg-purple-100 hover:opacity-70 border border-purple-200">
          User Name
          <Filter className="ml-2 h-4 w-4" />
        </Button>
      </div>

      <div className="rounded-3xl border  w-[968px] h-[227px] shadow-md bg-[#FFFFFF] p-10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer Name</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Phone Number</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="border-b">
            {users.map((user) => (
              <TableRow key={user.userId}>
                <TableCell>{user.customerName}</TableCell>
                <TableCell>{user.userId}</TableCell>
                <TableCell>{user.phoneNumber}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <span className=" items-center  px-2 py-1 text-sm font-medium  ring-inset ring-green-600/20 text-green-700">
                    {user.status}
                  </span>
                </TableCell>
                <TableCell>
                  {/* <Button variant="ghost" size="sm">
                    View
                  </Button> */}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Card className="p-6 w-[950px] h-[251px] border rounded-3xl shadow-md">
        <div className="flex items-center justify-between bg-white w-[778px] h-[147px] border rounded-2xl mx-5 p-10 mt-5 ml-10">
          <div className="flex items-center space-x-4">
            <div className="p-2 bg-purple-100 rounded-full">
              {/* <Coins className="h-6 w-6 text-purple-600" /> */}
              <Image src={coinimg} alt=""/>
            </div>
            <div>
              <div className="text-sm font-medium text-[#282828]">User Unit Balance</div>
              <div className="text-3xl font-medium text-[#40196D]">200.00</div>
            </div>
          </div>
          <div className="flex items-center gap-4 ">
            <Button className="bg-[#118959] hover:bg-green-700 w-[140px] h-[45px] font-bold ">Add Unit</Button>
            <Button className=" w-[140px] h-[45px] bg-white text-black font-bold hover:text-white">Top-Up User Unit</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
