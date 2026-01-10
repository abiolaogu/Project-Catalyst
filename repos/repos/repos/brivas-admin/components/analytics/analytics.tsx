"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { Calendar } from "lucide-react";
import GrowthandEngagement from "./growth-and-engagement";
import SenderIdInsights from "./sender-id-insights";
import UserGrowthEngagement from "./growth-and-engagement";
import ServiceUsageMetrics from "./service-usage-metrics";
import RevenueCredits from "./revenue-credits";

interface AnalyticsDashboardProps {
  className?: string;
}

export default function AnalyticsDashboard({
  className,
}: AnalyticsDashboardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState("today");
  const [bulkSMSType, setBulkSMSType] = useState("bulk-sms");
  const [regularType, setRegularType] = useState("regular");

  return (
    <div className={`min-h-screen bg-purple-50 p-6 ${className}`}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Controls */}
        <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
          <Select value={bulkSMSType} onValueChange={setBulkSMSType}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bulk-sms">Bulk SMS</SelectItem>
              <SelectItem value="single-sms">Single SMS</SelectItem>
            </SelectContent>
          </Select>

          <Select value={regularType} onValueChange={setRegularType}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="regular">Regular</SelectItem>
              <SelectItem value="premium">Premium</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant={selectedPeriod === "today" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPeriod("today")}
              className={
                selectedPeriod === "today"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : ""
              }
            >
              Today
            </Button>
            <Button
              variant={selectedPeriod === "yesterday" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPeriod("yesterday")}
              className={
                selectedPeriod === "yesterday"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : ""
              }
            >
              Yesterday
            </Button>
            <Button
              variant={selectedPeriod === "last7days" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPeriod("last7days")}
              className={
                selectedPeriod === "last7days"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : ""
              }
            >
              Last 7 days
            </Button>
            <Button variant="outline" size="sm">
              <Calendar className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Analytics Accordions */}
        <div className="bg-white rounded-lg shadow-sm">
          <Accordion type="single" defaultValue="user-growth" collapsible>
            {/* User Growth & Engagement */}
            <AccordionItem value="user-growth">
              <AccordionTrigger className="px-6 py-4 text-left hover:no-underline">
                <span className="text-lg font-medium text-gray-700">
                  User Growth & Engagement
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <UserGrowthEngagement />
              </AccordionContent>
            </AccordionItem>

            {/* Service Usage Metrics */}
            <AccordionItem value="service-usage">
              <AccordionTrigger className="px-6 py-4 text-left hover:no-underline">
                <span className="text-lg font-medium text-gray-700">
                  Service Usage Metrics
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <ServiceUsageMetrics />
              </AccordionContent>
            </AccordionItem>

            {/* Sender ID Insights - Default Open */}
            <AccordionItem value="sender-insights">
              <AccordionTrigger className="px-6 py-4 text-left hover:no-underline">
                <span className="text-lg font-medium text-gray-700">
                  Sender ID Insights
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <SenderIdInsights />
              </AccordionContent>
            </AccordionItem>

            {/* Revenue & Credits */}
            <AccordionItem value="revenue-credits">
              <AccordionTrigger className="px-6 py-4 text-left hover:no-underline">
                <span className="text-lg font-medium text-gray-700">
                  Revenue & Credits
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
               <RevenueCredits />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
}
