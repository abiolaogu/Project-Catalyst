"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import React from "react";
import SIDimage from "@/components/assests/SID-image.svg";
import Image from "next/image";
import { DataTableDemo } from "@/components/bulksms/senderid/table";
import { useCustomerSIDStore } from "@/store/userStore";

type Props = {};

const page = (props: Props) => {
  const { isSidebarOpen } = useNavigation();
  const { approved, rejected, pending, total } = useCustomerSIDStore();

  return (
    <div
      className={`flex-1 w-full text-black transition-all duration-300 absolute top-12 left-0 ${
        isSidebarOpen ? "md:pl-64" : "md:pl-20"
      } px-4 md:px-0`}
    >
      {/* Banner Area */}
      <div className="bg-white flex flex-col md:flex-row justify-between items-center h-full pt-6 md:pt-11 rounded-lg">
        <div className="flex flex-col gap-3 md:gap-5 p-4 md:p-7">
          <div className="text-xl md:text-2xl font-semibold">SID Management</div>
          <div className="text-wrap w-full md:w-1/2 text-sm">
            Customers must request a Sender ID before sending messages. Approve
            or reject requests based on compliance requirements.
          </div>
        </div>
        <div className="h-full w-full md:w-auto max-w-xs mx-auto md:mx-0">
          <Image 
            src={SIDimage} 
            alt="user-image" 
            className="object-contain"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mx-0 md:mx-7 my-4 md:my-7">
        <div className="bg-white rounded-md flex flex-col gap-3 p-4 shadow-sm">
          <div className="text-sm text-green-600">
            <h1>Total</h1>
          </div>
          <div className="text-semibold text-lg">{total}</div>
        </div>
        <div className="bg-white rounded-md flex flex-col gap-3 p-4 shadow-sm">
          <div className="text-sm text-green-600">
            <h1>Approved</h1>
          </div>
          <div className="text-semibold text-lg">{approved}</div>
        </div>
        <div className="bg-white rounded-md flex flex-col gap-3 p-4 shadow-sm">
          <div className="text-sm text-red-700">
            <h1>Rejected</h1>
          </div>
          <div className="text-semibold text-lg">{rejected}</div>
        </div>
        <div className="bg-white rounded-md flex flex-col gap-3 p-4 shadow-sm">
          <div className="text-sm text-yellow-300">
            <h1>Pending</h1>
          </div>
          <div className="text-semibold text-lg">{pending}</div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-xl shadow-md my-6 md:my-16 p-4 md:p-8 mx-0 md:mx-7 overflow-x-auto">
        <DataTableDemo />
      </div>
    </div>
  );
};

export default page;