"use client";

import { useParams } from "next/navigation";
import { UserDetails } from "@/components/bulksms/usermanagement/user-details";
import { useNavigation } from "@/components/layout/NavigationContext";
import Usertestingimage from "@/components/assests/User-testing-img.svg";
import Image from "next/image";

export default function UserPage() {
  const params = useParams();
  const userId = params?.userid as string;
  const { isSidebarOpen } = useNavigation();

  if (!userId) {
    return <div>Invalid user ID</div>;
  }

  return (
    <div
      className={`flex-1 text-black transition-all duration-300 ${
        isSidebarOpen ? "md:pl-64" : "md:ml-20"
      }`}
    >
      <div>
        <div className="bg-white flex flex-col md:flex-row justify-between items-center h-full pt-4 md:pt-11">
          <div className="flex flex-col gap-3 md:gap-5 p-4 md:p-7 w-full md:w-auto">
            <div className="text-xl md:text-2xl font-semibold">User Management</div>
            <div className="text-wrap w-full md:w-1/2 text-xs md:text-sm">
              Monitor and manage customers using your reseller platform,
              including their SMS usage and account details.
            </div>
            <div></div>
          </div>
          <div className="h-full w-full md:w-auto flex justify-center md:justify-end">
            <Image 
              src={Usertestingimage} 
              alt="user-image"
              className="w-3/4 md:w-auto h-auto object-contain" 
            />
          </div>
        </div>
        <UserDetails userId={userId} />
      </div>
    </div>
  );
}