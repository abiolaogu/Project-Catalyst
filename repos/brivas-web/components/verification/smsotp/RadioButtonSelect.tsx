"use client"

import type React from "react"
import { useEffect } from "react"
import { useVerificationStore } from "@/store/verificationStore"

const RadioButtonToggle: React.FC = () => {
  const { isEnabled, enableError, enableIsLoading, fetchSmsServiceStatus, toggleSmsService } = useVerificationStore()

  useEffect(() => {
    fetchSmsServiceStatus()
  }, [fetchSmsServiceStatus])


  const handleToggle = () => {
    if (!enableIsLoading) {
      toggleSmsService()
    }
  }

  const isServiceEnabled = isEnabled === true;

  const statusText = isEnabled === null ? "" : isServiceEnabled ? "Enabled" : "Disabled";

  const statusColor = isEnabled === null ? "bg-gray-300" : isServiceEnabled ? "bg-green-500" : "bg-red-500";

  return (
    <div className="flex flex-col space-y-2">

      <div
        className={`flex items-center border border-neutral-500 rounded-full overflow-hidden w-fit ${enableIsLoading ? "opacity-70" : "cursor-pointer"}`}
        onClick={!enableIsLoading ? handleToggle : undefined}
      >
        <div className="flex items-center px-4 py-2 space-x-3 h-[40px]">
          <div className={`h-4 w-4 rounded-full ${statusColor} transition-colors duration-300`}></div>
          <span className="font-medium">{statusText}</span>

          {enableIsLoading ? (
            <div className="ml-2 h-4 w-4 border-2 border-t-transparent border-blue-500 rounded-full animate-spin"></div>
          ) : (
            <button
              className="ml-2 text-blue-600 hover:text-blue-800 transition-colors"
              disabled={enableIsLoading}
              onClick={(e) => {
                e.stopPropagation()
                handleToggle()
              }}
            >
              {isServiceEnabled ? "Disable" : "Enable"}
            </button>
          )}
        </div>
      </div>

      <p className="text-sm text-gray-500">Click to {isServiceEnabled ? "disable" : "enable"} SMS OTP service</p>
    </div>
  )
}

export default RadioButtonToggle

