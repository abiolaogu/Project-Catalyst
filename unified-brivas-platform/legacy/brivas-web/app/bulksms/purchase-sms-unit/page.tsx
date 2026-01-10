"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import React, { useState } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Onlinepaymentimage from "@/components/assests/online-payment-img.svg";
import PurchaseSMS from "@/components/bulksms/purchase-sms-unit/purchase-sms";
import Image from "next/image";
import Purchasehistory from "@/components/bulksms/purchase-sms-unit/purchase-history";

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
    <div>
      Empty
    </div>
    // <div
    //   className={`flex-1 text-black transition-all duration-300 absolute top-12 left-1 ${
    //     isSidebarOpen ? "ml-64" : "ml-20"
    //   }`}
    // >
    //   <div className="bg-white flex justify-between items-center h-full pt-11">
    //     <div className="flex flex-col gap-5 p-7">
    //       <div className="text-2xl font-semibold">Purchase SMS Unit</div>
    //       <div className="text-wrap w-1/2 text-sm">
    //         Lorem ipsum dolor sit amet consectetur adipisicing elit. Distinctio
    //         molestias nesciunt animi suscipit, cumque neque qui unde amet error
    //         consequuntur consectetur architecto deserunt.
    //       </div>
    //       <div></div>
    //     </div>
    //     <div className="h-full mr-20">
    //       <Image src={Onlinepaymentimage} alt="user-image" />
    //     </div>
    //   </div>
    //   <div className="">
    //     <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
    //       <Tabs
    //         value={value}
    //         onChange={handleChange}
    //         centered
    //         textColor="secondary"
    //         indicatorColor="secondary"
    //         className="bg-white w-full mt-2 flex gap-14 "
    //       >
    //         <Tab label="Purchase SMS" />
    //         <Tab label="Purchase History" />
    //       </Tabs>
    //     </Box>
    //     <CustomTabPanel value={value} index={0}>
    //       <PurchaseSMS />
    //     </CustomTabPanel>
    //     <CustomTabPanel value={value} index={1}>
    //       <Purchasehistory />
    //     </CustomTabPanel>
    //     <CustomTabPanel value={value} index={2}>
    //       Item Three
    //     </CustomTabPanel>
    //   </div>
    // </div>
  );
};

export default page;
