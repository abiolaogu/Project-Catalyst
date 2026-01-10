import React from "react";
import LogSection from "./LogSection";
import HeroCards from "./HeroCards";
import PerformanceChart from "./PerformanceChart";
import SmsCard from "./SmsCard";
import SmsLogs from "./SmsLogs";

const LogsMonitoring = () => {
  return (
    <div className="w-full h-full flex flex-col">
      <section className="p-4">
        <LogSection />
      </section>

      <section className="p-4"></section>
      <div className="flex flex-col md:flex-row mt-10 md:mt-20 gap-4 md:gap-2 w-full">
        <PerformanceChart />
        <SmsCard />
      </div>
      <div className="mb-10">
        <SmsLogs />
      </div>
    </div>
  );
};

export default LogsMonitoring;
