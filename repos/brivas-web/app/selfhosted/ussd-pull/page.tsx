"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import React, { useState } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Onlinepaymentimage from "@/components/assests/online-payment-img.svg";
import Image from "next/image";
import Overview from "@/components/selfhosted/usd-pull/overview";
import GeneralSettings from "@/components/selfhosted/usd-pull/general-settings";


interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const page = () => {
  const [value, setValue] = useState(0);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const { isSidebarOpen } = useNavigation();
  return (
    <div
      className={`flex-1 text-black transition-all duration-300 absolute top-12 left-0 right-0 ${
        isSidebarOpen ? "lg:ml-64" : "lg:ml-20"
      }`}
    >
      <div className="bg-white flex flex-col lg:flex-row justify-between items-center min-h-[200px] p-4 lg:pt-11">
        <div className="flex flex-col gap-5 p-4 lg:p-7 w-full lg:w-3/5">
          <div className="text-xl lg:text-2xl font-semibold">USSD Pull</div>
          <div className="text-wrap text-sm w-full lg:w-2/3">
            The USSD Pull Service allows businesses to create interactive,
            on-demand sessions with users via shortcodes.
          </div>
          <div></div>
        </div>
        <div className="hidden lg:block lg:w-2/5 p-4 lg:mr-20">
          <Image src={Onlinepaymentimage} alt="user-image" className="w-full h-auto" />
        </div>
      </div>
      <div className="w-full">
        <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
          <Tabs
            value={value}
            onChange={handleChange}
            centered
            textColor="secondary"
            indicatorColor="secondary"
            className="bg-white w-full mt-2 flex"
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="Overview" />
            <Tab label="General settings" />
          </Tabs>
        </Box>
        <CustomTabPanel value={value} index={0}>
          <Overview />
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <GeneralSettings />
        </CustomTabPanel>
      </div>
    </div>
  );
};

export default page;
