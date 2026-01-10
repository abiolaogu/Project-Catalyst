"use client";

import type React from "react";
import { useState, useRef, useCallback } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";

// interface OTPVerificationFormProps {
//   token: string
//   onSuccess: () => void
//   onError: (message: string) => void
// }

export default function OTPVerificationForm() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [phoneNumber, setPhoneNumber] = useState('')
  const router = useRouter();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  

  const setRef = useCallback(
    (index: number) => (el: HTMLInputElement | null) => {
      inputRefs.current[index] = el;
    },
    []
  );

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.charAt(0);
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    // Handle backspace
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpValue = otp.join("");

    if (otpValue.length !== 6) {
      setError("Please enter a valid 6-digit code");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post(
        "/account/otp/verify",
        {
          otp: otpValue,
        }
        // {
        //   headers: {
        //     Authorization: `Bearer ${token}`,
        //   },
        // },
      );
      const data = response.data;
      console.log(data)

      if (data.status === 200) {
        router.push("/login");
      } else {
        setError(data.msg);
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-2 text-center">
        Verify Code
      </h1>
      <p className="text-sm sm:text-base text-gray-600 text-center mb-4 sm:mb-6 px-4">
        Enter the 6-digit code sent to your phone number {phoneNumber}
      </p>
      {error && (
        <div className="mb-4 p-2 sm:p-3 bg-red-100 text-red-700 rounded-md text-center text-sm sm:text-base">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto px-4">
        <div className="flex justify-center sm:justify-between gap-2 sm:gap-4 mb-4 sm:mb-6">
          {otp.map((digit, index) => (
            <input
              key={index}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              ref={setRef(index)}
              className="w-[35px] h-[35px] sm:w-[40px] sm:h-[40px] md:w-[50px] md:h-[50px] text-center border border-gray-300 rounded-md"
              disabled={isLoading}
              required
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={isLoading || otp.join("").length !== 6}
          className="w-full px-4 py-2 sm:py-3 text-sm sm:text-base text-white bg-purple-950 rounded-full hover:bg-opacity-70 disabled:opacity-50"
        >
          {isLoading ? "Verifying..." : "Verify Code"}
        </button>

        <div className="text-center mt-4">
          <button
            type="button"
            className="text-purple-950 text-xs sm:text-sm"
            disabled={isLoading}
          >
            Didn't receive a code? Resend
          </button>
        </div>
      </form>
    </>
  );
}
