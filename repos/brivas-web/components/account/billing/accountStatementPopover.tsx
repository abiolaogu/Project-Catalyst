"use client"

import type React from "react"

import { useState } from "react"
import { Download, Calendar, X } from "lucide-react"
import { useAccountStatementStore } from "@/store/userStore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export function AccountStatementPopover() {
  const { getAccountStatement, isLoading, error, success, clearState } = useAccountStatementStore()
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    startDate: "",
    endDate: "",
  })
  const [validationError, setValidationError] = useState("")

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear validation error when user starts typing
    if (validationError) {
      setValidationError("")
    }
    // Clear store state when user starts typing
    if (error || success) {
      clearState()
    }
  }

  const validateForm = () => {
    if (!formData.email.trim()) {
      setValidationError("Email is required")
      return false
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setValidationError("Please enter a valid email address")
      return false
    }

    if (!formData.startDate) {
      setValidationError("Start date is required")
      return false
    }

    if (!formData.endDate) {
      setValidationError("End date is required")
      return false
    }

    // Date validation - end date should be after start date
    const startDate = new Date(formData.startDate)
    const endDate = new Date(formData.endDate)

    if (endDate <= startDate) {
      setValidationError("End date must be after start date")
      return false
    }

    // Check if dates are not in the future
    const today = new Date()
    if (startDate > today || endDate > today) {
      setValidationError("Dates cannot be in the future")
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    if (!validateForm()) {
      return
    }

    try {
      await getAccountStatement({
        email: formData.email.trim(),
        startDate: formData.startDate,
        endDate: formData.endDate,
      })

      // Close popover and reset form on success
      setIsOpen(false)
      setFormData({
        email: "",
        startDate: "",
        endDate: "",
      })
    } catch (error) {
      // Error is handled in the store
      console.error("Failed to generate account statement:", error)
    }
  }

  const handleClose = () => {
    setIsOpen(false)
    setValidationError("")
    clearState()
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2 bg-purple-950 text-white hover:bg-purple-900 border-purple-950"
        >
          <Download className="h-4 w-4" />
          Account Statement
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="start">
        <div className="bg-white rounded-lg shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="text-lg font-semibold text-gray-800">Filter to generate statement</h3>
            <Button variant="ghost" size="sm" onClick={handleClose} className="h-6 w-6 p-0">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            {/* Error Messages */}
            {(error || validationError) && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
                {error || validationError}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded text-sm">
                Account statement request sent successfully!
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="w-full h-10 focus:ring-2 focus:ring-purple-400"
                required
              />
            </div>

            {/* Start Date Field */}
            <div className="space-y-2">
              <Label htmlFor="startDate" className="text-sm font-medium text-gray-700">
                Start date
              </Label>
              <div className="relative">
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleInputChange("startDate", e.target.value)}
                  className="w-full h-10 focus:ring-2 focus:ring-purple-400"
                  required
                />
                <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* End Date Field */}
            <div className="space-y-2">
              <Label htmlFor="endDate" className="text-sm font-medium text-gray-700">
                End date
              </Label>
              <div className="relative">
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => handleInputChange("endDate", e.target.value)}
                  className="w-full h-10 focus:ring-2 focus:ring-purple-400"
                  required
                />
                <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 bg-purple-950 text-white hover:bg-purple-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Generating..." : "Continue"}
            </Button>
          </form>
        </div>
      </PopoverContent>
    </Popover>
  )
}
