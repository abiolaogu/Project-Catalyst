"use client";
import { useForm } from "react-hook-form";
import { useVerificationStore } from "@/store/verificationStore";
import { toast } from "react-hot-toast";
import { useEffect, useState } from "react";
import api from "@/services/api";

interface FormValues {
  webhook: string;
}

const HeroSection = () => {
  // const [flashCallDetails, setflashCallDetails] = useState("");
  const { register, handleSubmit } = useForm<FormValues>();
  const { setupVoiceOtp, isLoadingVoiceOtp, VoiceOtpResponse } = useVerificationStore();
  const [otpDetails, setOtpDetails] = useState<any>({})

  useEffect(() => {
    const fetchOtpDetails = async () => {
      try {
        const response = await api.get("/voice-otp/settings")
        console.log(response)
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
    const result = await setupVoiceOtp(data.webhook);
    if (result) {
      if (result.status === "success") {
        toast.success(result.data.msg);
      } else {
        toast.error(result.data.msg);
      }
    }
  };

  const isSetupSuccessful = VoiceOtpResponse?.status === "success";

  return (
    <div className="flex flex-col gap-4 p-4 sm:gap-5 sm:p-7 w-full min-h-screen">
      <div className="text-xl sm:text-2xl font-semibold mt-5 sm:mt-10">
        Voice-OTP setup
      </div>
      
      <div className="text-[#787878] w-full sm:w-4/5 lg:w-1/2">
        Set up key parameters to ensure secure verification, and access our
        comprehensive API documentation for quick integration.
        
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 sm:mt-10">
          <label className="text-black text-sm sm:text-[16px] font-Work Sans">
            <h3 className="mb-2 sm:mb-3 font-semibold">Web hook URL (Optional)</h3>
            <input
              type="text"
              placeholder={otpDetails || "Enter webhook URL"}
              {...register("webhook")}
              className="border border-[#646464] w-full sm:w-[540px] h-[30px] px-2"
            />
          </label>
          
          <p className="mt-2 sm:mt-3 text-xs sm:text-sm">
            Add a webhook URL to receive instant notifications on verification
            status and manage call logs for tracking purposes.
          </p>

          <div className="flex gap-3 sm:gap-5 mt-10 sm:mt-20">
            <button
              type="submit"
              disabled={isLoadingVoiceOtp}
              className="w-full sm:w-[121px] h-[40px] sm:h-[44px] bg-[#40196D] text-white font-bold hover:bg-[#301154] transition-colors"
            >
              {isLoadingVoiceOtp ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HeroSection;