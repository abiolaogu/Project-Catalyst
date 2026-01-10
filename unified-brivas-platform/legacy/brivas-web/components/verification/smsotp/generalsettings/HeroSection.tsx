"use client"
import { useForm } from "react-hook-form"
import { useVerificationStore } from "@/store/verificationStore"
import { toast } from "react-hot-toast"
import { useEffect, useState } from "react"
import api from "@/services/api"

interface FormValues {
  webhook: string
  digit: string
}

const SmsOtpHeroSection = () => {
  const [otpDetails, setOtpDetails] = useState<any>({})
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      digit: "4",
    },
  })

  const currentWebhook = watch("webhook")
  const currentDigit = watch("digit")

  const { setupSmsOtp, isLoadingSmsOtp, smsOtpResponse, smsOtpTest, isTestingOtp } = useVerificationStore()

  useEffect(() => {
    const fetchOtpDetails = async () => {
      try {
        const response = await api.get("/sms/otp/get-details")
        if (response.status === 200 && response.data) {
          setOtpDetails(response.data.data.webhook)
        } else if (response.data.status === "error") {
          setOtpDetails("")
        }
      } catch (error) {
        console.error("Error fetching OTP details:", error)
      }
    }

    fetchOtpDetails()
  }, [setOtpDetails])

  const onSubmit = async (data: FormValues) => {
    const digit = String(data.digit)

    if (!["4","5", "6","7", "8"].includes(digit)) {
      toast.error("Pin length must be 4, 6, or 8 digits")
      return
    }

    try {
      const result = await setupSmsOtp(data.webhook, digit)
      if (result.status === 200) {
        toast.success(result.data.msg)
      } else {
        toast.error(result.data.msg)
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.msg || "Failed to setup SMS OTP"
      toast.error(errorMessage)
      // console.error("Error in onSubmit:", error)
    }
  }

  const handleTest = async () => {
    const webhook = currentWebhook || otpDetails
    const digit = currentDigit

    if (!["4","5", "6","7", "8"].includes(digit)) {
      toast.error("Pin length must be 4, 6, or 8 digits")
      return
    }

    try {
      const result = await smsOtpTest(webhook, digit)
      // console.log("Result response",result)
      if (result.status === 200) {
        toast.success(result.data.msg)
      } else {
        toast.error(result.data.msg)
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.msg || "Failed to test SMS OTP"
      toast.error(errorMessage)
      console.error("Error in test:", error)
    }
  }

  return (
    <div className="flex flex-col gap-5 p-4 md:p-7 w-full min-h-screen">
      <div className="text-xl md:text-2xl font-semibold mt-5 md:mt-10">SMS OTP Setup</div>
      
      <div className="text-[#787878] w-full md:w-3/4 lg:w-1/2">
        <p>
          Customise your OTP settings, including pin length, webhook notifications, and access to our integration-ready
          API documentation.
        </p>
        
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 md:mt-10">
          <div className="mb-6">
            <h3 className="mb-2 md:mb-3 font-semibold text-black">Webhook URL (Optional)</h3>
            <input
              type="text"
              placeholder={otpDetails || "Enter webhook URL"}
              {...register("webhook")}
              className="border border-[#646464] p-2 md:p-4 w-full h-[40px] rounded"
            />
            <p className="mt-2 text-sm text-[#787878]">
              Add a webhook URL to receive real-time notifications of OTP usage and status.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="mb-2 md:mb-4 font-semibold text-black">Pin Length</h3>
            <select
              id="digit"
              {...register("digit", {
                required: "Pin length is required",
              })}
              className="w-full h-[40px] border border-[#646464] p-2 rounded"
            >
              <option value="4">4 digits</option>
              <option value="4">5 digits</option>
              <option value="6">6 digits</option>
              <option value="6">7 digits</option>
              <option value="8">8 digits</option>
            </select>
            <p className="mt-2 text-sm text-[#787878]">
              You can customise the length of your OTP pin. Choose between 4, 6, or 8 digits to fit your security
              requirements.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 md:gap-5 mt-10 md:mt-20">
            <button
              type="submit"
              disabled={isLoadingSmsOtp}
              className="w-full sm:w-[121px] h-[44px] bg-purple-950 text-white hover:bg-purple-850 font-bold rounded"
            >
              {isLoadingSmsOtp ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              disabled={isTestingOtp}
              onClick={handleTest}
              className="w-full sm:w-[121px] h-[44px] bg-[#C8C8C8] text-white hover:bg-[#A8A8A8] font-bold rounded"
            >
              {isTestingOtp ? "Testing..." : "Test"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SmsOtpHeroSection