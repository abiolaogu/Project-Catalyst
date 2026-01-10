"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import HeroText from "@/components/verification/flashcall/HeroText";
import React from "react";

type Props = {};

const page = (props: Props) => {
  const { isSidebarOpen } = useNavigation();
  return (
    <div
      className={`flex-1 w-full text-black transition-all duration-300 absolute top-12 left-0 ${
        isSidebarOpen ? "md:pl-64" : "md:pl-12"
      }`}
    >
      <HeroText />
    </div>
  );
};

export default page;
