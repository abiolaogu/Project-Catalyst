"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import React, { useState } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import RadioButtonSelect from "./RadioButtonSelect";
import Profile from "./profile/profile";
import Account from "./Account";
import Notification from "./Notification";
import BillingHistory from "./billing/Billing";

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
      {value === index && (
        <Box sx={{ 
          p: { xs: 2, sm: 3 }, // Responsive padding
          px: { xs: 1, sm: 2, md: 3 } // Responsive horizontal padding
        }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const Herotext = () => {
  const [value, setValue] = useState(0);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const { isSidebarOpen } = useNavigation();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white">
        <div className="px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 lg:pt-11">
          <div className="flex flex-col gap-3 sm:gap-4 lg:gap-5 py-4 sm:py-6 lg:py-7">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-gray-900">
              Account
            </h1>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl leading-relaxed">
              Manage your profile, settings, and account preferences.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="bg-white border-t border-gray-200">
        <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
          <Tabs
            value={value}
            onChange={handleChange}
            textColor="secondary"
            indicatorColor="secondary"
            variant="scrollable" // Makes tabs scrollable on small screens
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              mt: 0,
              minHeight: { xs: 48, sm: 64 }, // Responsive tab height
              '& .MuiTab-root': {
                minWidth: { xs: 90, sm: 120, md: 160 }, // Responsive tab width
                fontSize: { xs: '0.875rem', sm: '1rem' }, // Responsive font size
                fontWeight: 500,
                textTransform: 'none',
                px: { xs: 2, sm: 3 }, // Responsive padding
                py: { xs: 1.5, sm: 2 },
              },
              '& .MuiTabs-flexContainer': {
                justifyContent: { xs: 'flex-start', md: 'center' }, // Center on larger screens
                gap: { xs: 0, md: '2rem' }, // Gap only on larger screens
              },
              '& .MuiTabs-scrollButtons': {
                '&.Mui-disabled': {
                  opacity: 0.3,
                },
              },
            }}
          >
            <Tab label="Profile" {...a11yProps(0)} />
            <Tab label="Billing" {...a11yProps(1)} />
            <Tab label="Account" {...a11yProps(2)} />
            <Tab label="Notification" {...a11yProps(3)} />
          </Tabs>
        </Box>
      </div>

      {/* Tab Panels */}
      <div className="bg-gray-50 min-h-[calc(100vh-200px)]">
        <CustomTabPanel value={value} index={0}>
          <div className="max-w-7xl mx-auto">
            <Profile />
          </div>
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <div className="max-w-7xl mx-auto">
            <BillingHistory />
          </div>
        </CustomTabPanel>
        <CustomTabPanel value={value} index={2}>
          <div className="max-w-7xl mx-auto">
            <Account />
          </div>
        </CustomTabPanel>
        <CustomTabPanel value={value} index={3}>
          <div className="max-w-7xl mx-auto">
            <Notification />
          </div>
        </CustomTabPanel>
      </div>
    </div>
  );
};

export default Herotext;