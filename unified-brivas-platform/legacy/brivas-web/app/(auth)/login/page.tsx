"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import Login from "./login";
import Register from "@/components/register";
import React from "react";

type Props = {};

const pages = (props: Props) => {
  const { isSidebarOpen } = useNavigation();
  return (
    <div>
      <Login />
    </div>
  );
};

export default pages;
