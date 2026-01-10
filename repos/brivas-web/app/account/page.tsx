"use client";
import Herotext from "@/components/account/HeroText";
import ProfileCard from "@/components/account/ProfileCard";
import ProfileDetails from "@/components/account/ProfileDetails";
import { useNavigation } from "@/components/layout/NavigationContext";
import React from "react";

type Props = {};

const page = (props: Props) => {
  const { isSidebarOpen } = useNavigation();
  return (
    <div
    className={`flex-1 w-full text-black transition-all duration-300 absolute top-12 left-0 ${
      isSidebarOpen ? "md:pl-52   " : "md:pl-20"
    }`}
    >
      <div className="">
        <Herotext />
      </div>
    </div>
  );
};

export default page;
