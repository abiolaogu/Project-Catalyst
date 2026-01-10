"use client"

import type React from "react"

import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { usePasswordStore } from "@/store/userStore"

export default function ManagePassword() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const { changePassword, isLoading, error, success, clearState } = usePasswordStore()

  const [formData, setFormData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  })

  const [validationError, setValidationError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    // Validation
    if (!formData.current_password || !formData.new_password || !formData.confirm_password) {
      setValidationError("All fields are required")
      return
    }

    if (formData.new_password !== formData.confirm_password) {
      setValidationError("New passwords do not match")
      return
    }

    if (formData.new_password.length < 6) {
      setValidationError("New password must be at least 6 characters long")
      return
    }

    try {
      await changePassword(formData)
      // Clear form on success
      setFormData({
        current_password: "",
        new_password: "",
        confirm_password: "",
      })
    } catch (error) {
      // Error is handled in the store
    }
  }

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

  return (
    <div className="flex items-center justify-center p-4 sm:p-6 min-h-screen">
      <div className="w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl space-y-6 rounded-lg bg-white p-4 sm:p-8 shadow-md">
        {/* Manage Password Header */}
        <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 text-center">Manage Password</h1>

        <form onSubmit={handleSubmit}>
          {/* Current Password Input */}
          <div className="relative flex flex-col items-center w-full mb-6">
            <label htmlFor="current-password" className="block text-sm font-medium text-gray-700 text-center mb-2 ml-2">
              Current Password
            </label>

            <div className="flex justify-center items-center w-full">
              <div className="relative w-full max-w-xs sm:max-w-sm mx-auto">
                <input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  className="w-full h-11 px-4 pr-10 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-400"
                  placeholder="Enter current password"
                  value={formData.current_password}
                  onChange={(e) => handleInputChange("current_password", e.target.value)}
                  required
                />
                <div
                  className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </div>
              </div>
            </div>
          </div>

          {/* Change Password Card */}
          <div className="shadow-md border p-4 sm:p-6 rounded-lg flex flex-col items-center space-y-6 w-full bg-white">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 text-center">Change Password</h2>

            {/* Error Messages */}
            {(error || validationError) && (
              <div className="w-full max-w-xs sm:max-w-sm mx-auto">
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm text-center">
                  {error || validationError}
                </div>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="w-full max-w-xs sm:max-w-sm mx-auto">
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-sm text-center">
                  Password changed successfully!
                </div>
              </div>
            )}

            {/* New Password Input */}
            <div className="relative flex flex-col items-center w-full">
              <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 text-center mb-2">
                New Password
              </label>
              <div className="relative w-full max-w-xs sm:max-w-sm mx-auto">
                <input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  className="w-full h-11 px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-400"
                  placeholder="Enter new password"
                  value={formData.new_password}
                  onChange={(e) => handleInputChange("new_password", e.target.value)}
                  required
                />
                <div
                  className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </div>
              </div>
            </div>

            {/* Confirm Password Input */}
            <div className="relative flex flex-col items-center w-full">
              <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 text-center mb-2">
                Confirm Password
              </label>
              <div className="relative w-full max-w-xs sm:max-w-sm mx-auto">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  className="w-full h-11 px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-400"
                  placeholder="Confirm new password"
                  value={formData.confirm_password}
                  onChange={(e) => handleInputChange("confirm_password", e.target.value)}
                  required
                />
                <div
                  className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </div>
              </div>
            </div>

            {/* Change Password Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-2/3 h-11 bg-purple-950 text-white py-2 rounded-md hover:bg-purple-900 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Changing Password..." : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
