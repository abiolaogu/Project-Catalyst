"use client";

import { useNavigation } from "@/components/layout/NavigationContext";
import React, { useState } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Onlinepaymentimage from "@/components/assests/online-payment-img.svg";
import Image from "next/image";
import Overview from "@/components/selfhosted/sms-mt/overview";
import GeneralSettings from "@/components/selfhosted/sms-mt/general-settings";
import LogsandMonitoring from "@/components/selfhosted/sms-mt/logsandmonitoring";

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
      {value === index && <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const Page = () => {
  const [value, setValue] = useState(0);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const { isSidebarOpen } = useNavigation();

  return (
    <div
      className={`flex-1 w-full text-black transition-all duration-300 ${
        isSidebarOpen 
          ? "md:pl-52 sm:pl-48 pl-0" 
          : "md:pl-20 sm:pl-16 pl-0"
      } relative pt-12`}
    >
      <div className="bg-white w-full">
        <div className="flex flex-col md:flex-row justify-between items-center w-full p-4 md:p-7">
          <div className="flex flex-col gap-3 md:gap-5 w-full md:w-1/2">
            <div className="text-xl md:text-2xl font-semibold">SMS MT</div>
            <div className="text-wrap text-xs md:text-sm">
              The SMS MT (Mobile Terminated) service allows you to send SMS
              messages directly to users' mobile phones. Utilize our robust API
              for streamlined integration and automated SMS distribution.
            </div>
          </div>
          <div className="hidden md:block md:w-1/3 lg:w-1/4 xl:w-1/5 mt-4 md:mt-0">
            <Image 
              src={Onlinepaymentimage} 
              alt="user-image" 
              className="w-full h-auto"
            />
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
          <Tabs
            value={value}
            onChange={handleChange}
            variant="scrollable"
            scrollButtons="auto"
            textColor="secondary"
            indicatorColor="secondary"
            className="bg-white w-full mt-2"
            sx={{
              '& .MuiTabs-flexContainer': {
                gap: { xs: '8px', sm: '16px', md: '24px' }
              }
            }}
          >
            <Tab label="Overview" {...a11yProps(0)} />
            <Tab label="General settings" {...a11yProps(1)} />
            <Tab label="Logs and Monitoring" {...a11yProps(2)} />
          </Tabs>
        </Box>
        
        <div className="overflow-x-hidden w-full">
          <CustomTabPanel value={value} index={0}>
            <Overview />
          </CustomTabPanel>
          <CustomTabPanel value={value} index={1}>
            <GeneralSettings />
          </CustomTabPanel>
          <CustomTabPanel value={value} index={2}>
            <LogsandMonitoring />
          </CustomTabPanel>
        </div>
      </div>
    </div>
  );
};

export default Page;