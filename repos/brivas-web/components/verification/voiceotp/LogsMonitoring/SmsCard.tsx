"use client"

import { useEffect } from "react"
import Image from "next/image"
import italic from "@/components/assests/italicicon.svg"
import { useVerificationStore } from "@/store/verificationStore"
import { Skeleton } from "@/components/ui/skeleton"

export default function SmsCard() {
  const { voiceMetrics, isLoadingVoiceMetrics, fetchVoiceMetrics } = useVerificationStore()

  useEffect(() => {
    fetchVoiceMetrics()
  }, [fetchVoiceMetrics])

  const formatNumber = (num: number | undefined) => {
    return num?.toLocaleString() || "0"
  }

  if (isLoadingVoiceMetrics) {
    return (
      <div className="bg-white shadow-md rounded-lg border p-4 w-full sm:w-[239px] h-auto sm:h-[334px] mt-4 sm:mt-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <h2 className="text-sm font-semibold text-[#282828]">Voice Index</h2>
            <Image 
              src={italic || "/placeholder.svg"} 
              alt="SMS Icon" 
              width={20} 
              height={20} 
              className="rounded"
            />
          </div>
          <Skeleton className="h-4 w-8 sm:h-5 sm:w-12" />
        </div>
        <hr className="border-gray-300" />
        <div className="mt-4 space-y-3 sm:space-y-2">
          {["Delivered", "Failed", "Pending", "Total"].map((label) => (
            <div key={label} className="flex justify-between">
              <span className="text-xs sm:text-sm font-medium text-[#282828]">{label}</span>
              <Skeleton className="h-4 w-8 sm:h-5 sm:w-10" />
            </div>
          ))}
        </div>
        <div className="mt-4 sm:mt-3">
          <Skeleton className="h-4 w-24 mb-2" />
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div key={item}>
                <div className="flex justify-between mb-1">
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="h-3 w-8" />
                </div>
                <Skeleton className="w-full h-2 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white shadow-md rounded-lg border p-4 w-full sm:w-[239px] h-auto sm:h-[334px] mt-4 sm:mt-8">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <h2 className="text-sm font-semibold text-[#282828]">SMS Index</h2>
          <Image 
            src={italic || "/placeholder.svg"} 
            alt="SMS Icon" 
            width={20} 
            height={20} 
            className="rounded"
          />
        </div>
        <span className="text-sm font-bold text-[#282828]">
          {formatNumber(voiceMetrics?.index?.total)}
        </span>
      </div>
      
      <hr className="border-gray-300" />
      
      {/* Content Section */}
      <div className="mt-4 space-y-3 sm:space-y-2">
        {[
          { label: "Delivered", value: voiceMetrics?.index?.delivered },
          { label: "Failed", value: voiceMetrics?.index?.failed },
          { label: "Pending", value: voiceMetrics?.index?.pending },
          { label: "Total", value: voiceMetrics?.index?.total }
        ].map((item) => (
          <div key={item.label} className="flex justify-between">
            <span className="text-xs sm:text-sm font-medium text-[#282828]">{item.label}:</span>
            <span className="text-xs sm:text-sm text-[#000000]">{formatNumber(item.value)}</span>
          </div>
        ))}
      </div>

      {/* Percentage Bars */}
      <div className="mt-4 sm:mt-3">
        <h3 className="text-xs font-medium text-gray-500 mb-2">Status Distribution</h3>
        <div className="space-y-3">
          {[
            { 
              label: "Delivered", 
              value: voiceMetrics?.percentages?.delivered, 
              color: "bg-green-500" 
            },
            { 
              label: "Failed", 
              value: voiceMetrics?.percentages?.failed, 
              color: "bg-red-500" 
            },
            { 
              label: "Pending", 
              value: voiceMetrics?.percentages?.pending, 
              color: "bg-yellow-500" 
            }
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-xs mb-1">
                <span>{item.label}</span>
                <span>{item.value?.toFixed(1) || "0"}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`${item.color} h-2 rounded-full`}
                  style={{ width: `${item.value || 0}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}