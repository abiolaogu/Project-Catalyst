"use client"
import { MultiStepForm } from "@/components/bulksms/reseller-setup/NEW/Multistep-from";
import { useNavigation } from "@/components/layout/NavigationContext";
import React from "react";

type Props = {};

const page = (props: Props) => {
  const { isSidebarOpen } = useNavigation();
  return (
    <div>
      <MultiStepForm />
    </div>
  );
};

export default page;
