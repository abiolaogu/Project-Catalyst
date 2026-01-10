"use client";
import { useNavigation } from "@/components/layout/NavigationContext";
import React, { useState } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import walletimage from "@/components/assests/wallet.svg";
import PurchaseSMS from "@/components/bulksms/purchase-sms-unit/purchase-sms";
import Image from "next/image";
import Purchasehistory from "@/components/bulksms/purchase-sms-unit/purchase-history";
import FundWallet from "@/components/top-up/fund-wallet";
import PaymentHistory from "@/components/top-up/history";
import Payment from "@/components/top-up/history";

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

// function a11yProps(index: number) {
//   return {
//     id: `simple-tab-${index}`,
//     "aria-controls": `simple-tabpanel-${index}`,
//   };
// }

const page = () => {
  const [value, setValue] = useState(0);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const { isSidebarOpen } = useNavigation();
  return (
    <div
      className={`flex-1 w-full text-black transition-all duration-300 absolute top-12 left-0 ${
        isSidebarOpen ? "md:pl-64 pl-4" : "md:pl-20 pl-4"
      }`}
    >
      <div
        className="bg-white flex flex-col md:flex-row justify-between items-center pt-6 md:pt-11 max-auto"
      >
        <div className="flex flex-col gap-3 md:gap-5 p-4 md:p-7">
          <div className="text-xl md:text-2xl font-semibold">Wallet</div>
          <div className="text-wrap w-full text-sm">
            Manage your account balance, add funds, and make payments
            seamlessly.
          </div>
        </div>
        <div className="h-full md:mr-20 p-4">
          <Image src={walletimage} alt="wallet-image" className="w-auto h-auto" />
        </div>
      </div>
      <div className="mt-4">
        <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
          <Tabs
            value={value}
            onChange={handleChange}
            textColor="secondary"
            indicatorColor="secondary"
            className="bg-white flex gap-2 md:gap-4 px-4 md:ml-10"
            sx={{
              justifyContent: "flex-start",
              "& .MuiTab-root": {
                fontSize: { xs: "14px", md: "16px" },
                padding: { xs: "12px 16px", md: "12px 24px" },
              }
            }}
          >
            <Tab label="Fund Wallet" />
            <Tab label="History" />
          </Tabs>
        </Box>
        <CustomTabPanel value={value} index={0}>
          <FundWallet />
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <PaymentHistory />
        </CustomTabPanel>
        <CustomTabPanel value={value} index={2}>
          Item Three
        </CustomTabPanel>
      </div>
    </div>
  );
};

export default page;
