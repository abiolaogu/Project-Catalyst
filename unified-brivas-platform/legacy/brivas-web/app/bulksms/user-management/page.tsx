"use client";

import { useNavigation } from "@/components/layout/NavigationContext";
import React from "react";
import Usertestingimage from "@/components/assests/User-testing-img.svg";
import Image from "next/image";
import { DataTableDemo } from "@/components/bulksms/usermanagement/table";

type Props = {};

const page = (props: Props) => {
  const { isSidebarOpen } = useNavigation();

  return (
    <div
      className={`flex-1 text-black transition-all duration-300 overflow-hidden ${
        isSidebarOpen ? "md:pl-52" : "md:pl-12"
      }`}
    >
      {/* Banner Area */}
      <div className="bg-white flex flex-col lg:flex-row justify-between items-center w-full p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-2 sm:gap-3 lg:gap-5 w-full lg:w-3/5">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold break-words">
            User Management
          </h1>
          <p className="text-wrap text-sm lg:text-base text-gray-600">
            Monitor and manage customers using your reseller platform, including
            their SMS usage and account details.
          </p>
        </div>
        <div className="w-full lg:w-2/5 flex justify-center lg:justify-end mt-6 lg:mt-0">
          <Image
            src={Usertestingimage}
            alt="user-image"
            width={300}
            height={200}
            className="w-full max-w-xs h-auto object-contain"
            priority
          />
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col w-full lg:w-3/4 gap-2 sm:gap-3 mb-4 sm:mb-6">
          <h2 className="font-semibold text-xl sm:text-2xl lg:text-3xl break-words">
            User List
          </h2>
          <p className="text-sm lg:text-base text-gray-600">
            View and manage all registered customers, including contact details
            and activity status.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm ">
        {/* Table Container */}
        <div className="w-auto">
          <DataTableDemo />
        </div>
      </div>
    </div>
  );
};

export default page;