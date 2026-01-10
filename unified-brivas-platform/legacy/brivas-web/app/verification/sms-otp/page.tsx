"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import Card from "@/components/verification/smsotp/Card";
import CardContainer from "@/components/verification/smsotp/CardContainer";
import Devtext from "@/components/verification/smsotp/Devtext";
import HeroText from "@/components/verification/smsotp/HeroText";
// import Smstext from "@/components/verification/smsotp";
import React from "react";

type Props = {};

const page = (props: Props) => {
  const { isSidebarOpen } = useNavigation();
  return (
    <div
      className={`flex-1 w-full text-black transition-all duration-300 absolute top-12 left-0 ${
    isSidebarOpen ? "md:pl-60" : "md:pl-12"
      }`}
    >
      <HeroText />
    </div>
  );
};

export default page;
