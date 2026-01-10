"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import React, { useState } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import phone from "@/components/assests/PhoneCall.svg";
import PurchaseSMS from "@/components/bulksms/purchase-sms-unit/purchase-sms";
import Image from "next/image";
import RadioButtonSelect from "./RadioButtonSelect";
import Card from "@/components/verification/smsotp/Card";
import user from "@/components/assests/user-check.svg";
import transact from "@/components/assests/transaction.svg";
import regimg from "@/components/assests/check.svg";
import Devtext from "./Devtext";
import Overview from "./overview";
import GeneralSettings from "./generalsettings";
import Activitylogs from "./LogsMonitoring";
import LogsMonitoring from "./LogsMonitoring";
import { useMediaQuery, useTheme } from "@mui/material";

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

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <div className="max-w-full overflow-x-hidden">
      <div className="bg-white flex flex-col sm:flex-row justify-between items-center h-full pt-4 sm:pt-8 px-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:gap-4 w-full sm:w-auto">
          <div className="text-lg sm:text-2xl pt-9 font-semibold">VOICE OTP</div>
          <div className="text-xs sm:text-base text-gray-600 w-full max-w-2xl">
            Configure the VOICE-OTP service to provide secure and instant
            authentication for your users.
          </div>
          <div className="w-full mt-2 sm:mt-0">
            <RadioButtonSelect />
          </div>
        </div>
        <div className="h-full mx-auto sm:mr-10 mt-4 sm:mt-0 flex-shrink-0">
          <Image 
            src={phone} 
            alt="user-image" 
            width={isMobile ? 120 : 180}
            height={isMobile ? 120 : 180}
            className="object-contain"
          />
        </div>
      </div>
      <div className="w-full">
        <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
          <Tabs
            value={value}
            onChange={handleChange}
            centered={!isMobile}
            variant={isMobile ? "scrollable" : "standard"}
            scrollButtons={isMobile ? true : false}
            allowScrollButtonsMobile
            textColor="secondary"
            indicatorColor="secondary"
            sx={{
              '& .MuiTab-root': {
                fontSize: isMobile ? '0.75rem' : '0.875rem',
                padding: isMobile ? '8px 12px' : '12px 16px',
                minWidth: 'unset',
              }
            }}
          >
            <Tab label="Overview" {...a11yProps(0)} />
            <Tab label={isMobile ? "Settings" : "General setting"} {...a11yProps(1)} />
            <Tab label={isMobile ? "Logs" : "Logs and monitoring"} {...a11yProps(2)} />
          </Tabs>
        </Box>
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