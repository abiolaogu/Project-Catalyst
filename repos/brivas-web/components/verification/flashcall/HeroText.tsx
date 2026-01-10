"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import React, { useState } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import phone from "@/components/assests/PhoneCall.svg";
import Image from "next/image";
import RadioButtonSelect from "./RadioButtonSelect";
import Overview from "./overview";
import GeneralSettings from "./generalsettings";
import LogsMonitoring from "./LogsMonitoring";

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
      {value === index && <Box sx={{ p: { xs: 1, sm: 3 } }}>{children}</Box>}
    </div>
  );
}

const page = () => {
  const [value, setValue] = useState(0);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header Section */}
      <div className="bg-white flex flex-col md:flex-row justify-between items-center w-full pt-6 md:pt-11 px-4 md:px-7">
        <div className="flex flex-col gap-3 md:gap-5 w-full md:w-auto">
          <div className="text-xl md:text-2xl font-semibold">Flash Call</div>
          <div className="text-sm md:text-base w-full md:w-2/3">
            Configure the Flash Call service to provide secure and instant authentication for your users.
          </div>
          <div className="w-full">
            <RadioButtonSelect />
          </div>
        </div>
        <div className="mt-4 md:mt-0 md:mr-20">
          <Image 
            src={phone} 
            alt="phone-image" 
            width={120} 
            height={120}
            className="w-20 h-20 md:w-auto md:h-auto"
          />
        </div>
      </div>

      {/* Tabs Section */}
      <div className="w-full px-0">
        <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
          <Tabs
            value={value}
            onChange={handleChange}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            textColor="secondary"
            indicatorColor="secondary"
            className="bg-white w-full mt-2"
            sx={{
              '& .MuiTabs-flexContainer': {
                gap: { xs: 2, sm: 14 },
                justifyContent: { xs: 'flex-start', sm: 'center' }
              }
            }}
          >
            <Tab label="Overview" className="min-w-fit" />
            <Tab label="General setting" className="min-w-fit" />
            <Tab label="Logs and monitoring" className="min-w-fit" />
          </Tabs>
        </Box>
        
        {/* Tab Panels */}
        <CustomTabPanel value={value} index={0}>
          <Overview />
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <GeneralSettings />
        </CustomTabPanel>
        <CustomTabPanel value={value} index={2}>
          <LogsMonitoring />
        </CustomTabPanel>
      </div>
    </div>
  );
};

export default page;