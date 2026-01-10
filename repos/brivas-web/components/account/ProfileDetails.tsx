"use client"

import { useUserStore } from "@/store/userStore"
import { useProfileStore } from "@/store/userStore"
import type React from "react"
import { useState, useEffect } from "react"
import toast from "react-hot-toast"
// import "react-toastify/dist/ReactToastify.css"

const ProfileDetails = () => {
  const { authData } = useUserStore()
  const { updateProfile, isLoading, error, success, clearState } = useProfileStore()

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
  })

  // Initialize form with authData when component mounts or authData changes
  useEffect(() => {
    if (authData) {
      setFormData({
        firstName: authData.first_name || "",
        lastName: authData.last_name || "",
        email: authData.email || "",
        phoneNumber: "",
      })
    }
  }, [authData])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prevData) => ({ ...prevData, [name]: value }))

    // Clear any existing errors when user starts typing
    if (error || success) {
      clearState()
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim()) {
      toast.error("First name, last name, and email are required")
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address")
      return
    }

    // Phone number validation (optional, only if provided)
    if (formData.phoneNumber && formData.phoneNumber.length < 10) {
      toast.error("Please enter a valid phone number")
      return
    }

    try {
      const updateData = {
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        email: formData.email.trim(),
        phone_number: formData.phoneNumber.trim(),
      }

      await updateProfile(updateData)
      // console.log("Profile updated successfully")
    } catch (error) {
      console.error("Failed to update profile:", error)
    }
  }

  return (
    <div className="container mx-auto">
      <div className="p-6 bg-white rounded-lg shadow-md w-full mt-7">
        <h2 className="text-2xl mb-8 mt-2">Basic Information</h2>

        <form onSubmit={handleUpdate}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 justify-items-center mt-5">
            {/* Row 1 */}
            <div>
              <label className="block text-sm font-medium text-gray-700">First Name</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                placeholder={authData?.first_name || "Enter first name"}
                value={formData.firstName}
                onChange={handleChange}
                className="mt-1 p-2 border border-gray-300 w-[300px] h-[45px] focus:outline-none focus:ring-2 focus:ring-purple-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Last Name</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                placeholder={authData?.last_name || "Enter last name"}
                value={formData.lastName}
                onChange={handleChange}
                className="mt-1 p-2 border border-gray-300 w-[300px] h-[45px] focus:outline-none focus:ring-2 focus:ring-purple-400"
                required
              />
            </div>

            {/* Row 2 */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder={authData?.email || "Enter email"}
                value={formData.email}
                onChange={handleChange}
                className="mt-1 p-2 border border-gray-300 w-[300px] h-[45px] focus:outline-none focus:ring-2 focus:ring-purple-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                placeholder={ "Enter phone number"}
                value={formData.phoneNumber}
                onChange={handleChange}
                className="mt-1 p-2 border border-gray-300 w-[300px] h-[45px] focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          </div>

          <div className="grid place-items-center">
            <button
              type="submit"
              disabled={isLoading}
              className="mt-10 px-4 py-2 bg-[#40196D] text-white font-semibold w-[258px] h-[44px] hover:bg-[#40196D]/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isLoading ? "Updating..." : "Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProfileDetails
