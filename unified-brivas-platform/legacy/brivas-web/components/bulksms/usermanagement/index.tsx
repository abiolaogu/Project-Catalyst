"use client";

import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import React, { useState } from "react";
import Unitmanagement from "./unit-management";
import ActivityLog from "./activity-log";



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

export default function Usermanagement() {
  const [value, setValue] = useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <div className="w-full p-6">

  <Box
    sx={{
      display: "flex", // Use flexbox
      justifyContent: "flex-start", // Align content to the left
      alignItems: "center", // Center vertically
    }}
  >
    <Tabs
      value={value}
      onChange={handleChange}
      textColor="secondary"
      indicatorColor="secondary"
      TabIndicatorProps={{
        style: {
          height: "2px", // Reduced slider size
        },
      }}
      sx={{
        mt: 2,
        display: "flex", // Ensure flex layout for tabs
        justifyContent: "flex-start", // Align tabs to the left
      }}
    >
      <Tab
        label="Unit Management"
        iconPosition="start"
        {...a11yProps(0)}
        sx={{
          justifyContent: "flex-start", // Align text to the left
          textTransform: "capitalize", // First letter uppercase, rest lowercase
          fontSize: "1.5rem",
          width: "auto", // Adjust width
        }}
      />

      <Tab
        label="Activity Logs"
        iconPosition="start"
        {...a11yProps(1)}
        sx={{
          justifyContent: "flex-start", // Align text to the left
          textTransform: "capitalize", // First letter uppercase, rest lowercase
          fontSize: "1.5rem",
          width: "auto", // Adjust width
        }}
      />
      {/* Uncomment the additional tab if needed */}
      {/* 
      <Tab
        label="Additional-features"
        iconPosition="start"
        {...a11yProps(2)}
        sx={{
          justifyContent: "flex-start", // Align text to the left
          textTransform: "capitalize", // First letter uppercase, rest lowercase
          fontSize: "1.5rem",
          width: "auto", // Adjust width
        }}
      /> 
      */}
    </Tabs>
  </Box>


        <CustomTabPanel value={value} index={0}>
          <div>
            {/* Add notification-specific content */}
            <Unitmanagement/>
          </div>
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <div>
            {/* Add configuration-specific content */}
             <ActivityLog />  
          </div>
        </CustomTabPanel>
        <CustomTabPanel value={value} index={2}>
          <div>
            {/* Add configuration-specific content */}
            {/* <Features /> */}
          </div>
        </CustomTabPanel>
      </div>
    );
  }


