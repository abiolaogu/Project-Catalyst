"use client"

import type React from "react"

import { useState } from "react"
import api from "@/services/api"
import { useRouter } from "next/navigation"

// interface PhoneFormProps {
//   token: string
//   onSuccess: () => void
//   onError: (message: string) => void
// }

export default function PhoneForm() {
  const [countryCode, setCountryCode] = useState("+1")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await api.post(
        "/account/otp/send",
        {
          country_code: countryCode,
          phone_number: phoneNumber,
        },
        // {
        //   headers: {
        //     Authorization: `Bearer ${token}`,
        //   },
        // },
      )
      const data = response.data
      console.log(data)

      if (data.status == "success") {
        router.push('/otp-form')
      } else {
        setError(data.msg)
      }
    } catch (error) {
      console.error("Error sending OTP:", error)
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto px-4">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2 text-center">Verify Phone Number</h1>
      <p className="text-sm sm:text-base text-gray-600 text-center mb-4 sm:mb-6">Please enter your phone number to receive a verification code.</p>
      {error && <div className="mb-4 p-2 sm:p-3 bg-red-100 text-red-700 rounded-md text-center text-sm sm:text-base">{error}</div>}

      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex mb-4">
          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="h-[40px] p-2 sm:p-3 border border-gray-300 rounded-l-full w-[70px] sm:w-[80px] text-sm sm:text-base"
            disabled={isLoading}
          >
            <option value="+1">+1</option>
            <option value="+44">+44</option>
            <option value="+91">+91</option>
            <option value="+234">+234</option>
            <option value="+27">+27</option>
            <option value="+254">+254</option>
            {/* Add more country codes as needed */}
          </select>
          <input
            type="tel"
            placeholder="Phone number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            required
            className="w-full h-[40px] p-2 sm:p-3 border border-gray-300 rounded-r-full text-sm sm:text-base"
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full px-4 py-2 text-sm sm:text-base text-white bg-purple-950 rounded-full hover:bg-opacity-70 disabled:opacity-50 transition-all"
        >
          {isLoading ? "Sending Code..." : "Send Verification Code"}
        </button>
      </form>
    </div>
  )
}

