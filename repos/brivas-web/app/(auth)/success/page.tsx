"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import React from "react";
import Success from "./success";

type Props = {};

const pages = (props: Props) => {
  const { isSidebarOpen } = useNavigation();
  return (
    <div>
      <Success />
    </div>
  );
};

export default pages;
