"use client";

import { useParams } from "next/navigation";
import { useNavigation } from "@/components/layout/NavigationContext";
import SIDimage from "@/components/assests/SID-image.svg";
import Image from "next/image";
import { CustomerSenderIDTable } from "@/components/bulksms/senderid/customer-sender-id-table";

export default function UserPage() {
  const params = useParams();
  const userId = params?.userid as string;
  
  const { isSidebarOpen } = useNavigation();
  
  return (
    <div
      className={`flex-1 text-black transition-all duration-300 w-full ${
        isSidebarOpen ? "md:ml-64" : "md:ml-20"
      } ml-0 px-4 md:px-0`}
    >
      <div>
        {/* Banner Area */}
        <div className="bg-white flex flex-col md:flex-row justify-between items-center h-full pt-6 md:pt-11 rounded-lg">
          <div className="flex flex-col gap-3 md:gap-5 p-4 md:p-7">
            <div className="text-xl md:text-2xl font-semibold">SID Management</div>
            <div className="text-wrap w-full md:w-1/2 text-sm">
              Customers must request a Sender ID before sending messages.
              Approve or reject requests based on compliance requirements.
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
        
        {/* Customer Sender ID Table */}
        <div className="mt-4 md:mt-8 overflow-x-auto">
          <CustomerSenderIDTable customerId={userId as string} />
        </div>
      </div>
    </div>
  );
}