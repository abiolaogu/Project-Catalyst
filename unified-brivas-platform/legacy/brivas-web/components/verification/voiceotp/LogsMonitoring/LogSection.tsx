"use client"

import { useEffect } from "react"
import Image from "next/image"
import italic from "@/components/assests/italicicon.svg"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Month from "./Month"
import { useVerificationStore } from "@/store/verificationStore"

const LogSection = () => {
  const { fetchMonthVoiceMetrics } = useVerificationStore()

  // Fetch initial data for 7 days
  useEffect(() => {
    fetchMonthVoiceMetrics(7)
  }, [fetchMonthVoiceMetrics])

  const handleTabChange = (value: string) => {
    let span = 7

    switch (value) {
      case "7days":
        span = 7
        break
      case "30days":
        span = 30
        break
      case "60days":
        span = 60
        break
    }

    fetchMonthVoiceMetrics(span)
  }

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white rounded-md shadow-sm p-4 w-full min-h-[62px] gap-4">
      {/* Left Section */}
      <div className="flex items-center gap-2">
        <div className="text-lg sm:text-xl md:text-[24px] font-light">Performance</div>
        <div className="w-5 h-5">
          <Image 
            src={italic || "/placeholder.svg"} 
            alt="italicicon" 
            width={20} 
            height={20}
          />
        </div>
      </div>

      {/* Right Section - Tabs */}
      <div className="w-full sm:w-auto">
        <Tabs defaultValue="7days" onValueChange={handleTabChange}>
          <TabsList className="bg-purple-100 rounded-xl w-full sm:w-auto">
            <TabsTrigger value="7days" className="px-2 sm:px-3 py-1 text-xs sm:text-sm">
              7 Days
            </TabsTrigger>
            <TabsTrigger value="30days" className="px-2 sm:px-3 py-1 text-xs sm:text-sm">
              30 Days
            </TabsTrigger>
            <TabsTrigger value="60days" className="px-2 sm:px-3 py-1 text-xs sm:text-sm">
              60 Days
            </TabsTrigger>
          </TabsList>
          
          {/* Tab Contents (hidden on mobile if you want) */}
          <div className="hidden sm:block">
            <TabsContent value="7days">
              <Month />
            </TabsContent>
            <TabsContent value="30days">
              <Month />
            </TabsContent>
            <TabsContent value="60days">
              <Month />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}

export default LogSection