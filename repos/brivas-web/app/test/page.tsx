"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import React from "react";
import Usertestingimage from "@/components/assests/User-testing-img.svg";
import Image from "next/image";
import { DataTableDemo } from "@/components/bulksms/usermanagement/table";
import Usermanagement from "@/components/bulksms/usermanagement";

type Props = {};

const page = (props: Props) => {
  const { isSidebarOpen } = useNavigation();
  return (
    <div
      className={`flex-1 text-black transition-all duration-300 absolute top-12 left-1 ${
        isSidebarOpen ? "ml-64" : "ml-20"
      }`}
    >
      {/* Banner Area */}
      <div className="bg-white flex justify-between items-center h-full pt-11">
        <div className="flex flex-col gap-5 p-7">
          <div className="text-2xl font-semibold">Adamu test</div>
          <div className="text-wrap w-1/2 text-sm">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Distinctio
            molestias nesciunt animi suscipit, cumque neque qui unde amet error
            consequuntur consectetur architecto deserunt.
          </div>
          <div></div>
        </div>
        <div className="h-full" style={{ border: "2px solid red" }}>
          <Image src={Usertestingimage} alt="user-image" />
        </div>
      </div>
      <Usermanagement/>

    </div>
  );
};

export default page;
