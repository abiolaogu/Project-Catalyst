"use client";

import type React from "react";
import { useState } from "react";
import Image from "next/image";
import { Eye } from "lucide-react";
import logoimg from "@/components/assests/Artboard.svg";
import backgroundimg from "@/components/assests/bgimg.png";
import api from "@/services/api";
import PhoneForm from "./phoneForm";
import OTPVerificationForm from "./otpVerificationForm";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function VerifyForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  // const [step, setStep] = useState(1)
  // const [token, setToken] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await api.post("/account/create", {
        username,
        password,
      });
      const data = response.data;
      console.log("data :::", data);

      if (data.status == "success") {
        toast.success("Account created now login");
        // setToken(data.token || "")
        // setStep(2)
        router.push("/login");
        toast.success("Account created now login");
      } else {
        setError(data.msg);
      }
    } catch (error) {
      console.error("Error during account creation:", error);
      setError("Unexpected error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center w-full px-4 sm:px-6 md:px-8 absolute -inset-9 mx-auto">
      <div className="flex w-full max-w-4xl bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="flex flex-col w-full lg:w-1/2 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col items-center mb-4 sm:mb-6">
            <div className="w-12 h-12 sm:w-16 sm:h-16 mb-3 sm:mb-4 flex items-center justify-center">
              <Image
                src={logoimg || "/placeholder.svg"}
                alt="Logo"
                width={64}
                height={64}
              />
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">
              Create Account
            </h1>
            <p className="text-sm sm:text-base text-gray-600 text-center">
              Please enter your details to create an account.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="flex items-center my-4">
              <div className="flex-grow h-px bg-gray-300"></div>
              <div className="px-2 text-gray-500 text-sm"></div>
              <div className="flex-grow h-px bg-gray-300"></div>
            </div>

            <div className="relative mb-3 sm:mb-4">
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full h-[40px] p-3 text-sm sm:text-base border border-gray-300 rounded-full"
                disabled={isLoading}
              />
            </div>

            <div className="relative mb-3 sm:mb-4">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-[40px] p-3 text-sm sm:text-base border border-gray-300 rounded-full"
                disabled={isLoading}
              />
              <button
                type="button"
                className="absolute top-3 right-3 text-gray-400"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                <Eye />
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 text-sm sm:text-base text-white bg-purple-950 rounded-full hover:bg-opacity-70 disabled:opacity-50"
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
            <p className="text-center text-xs sm:text-sm text-gray-600 my-4 sm:my-6">
              Already have an account?
              <a href="/login" className="text-purple-950 hover:underline ml-1">
                Login
              </a>
            </p>
          </form>
        </div>

        <div className="w-1/2 hidden lg:block bg-purple-950">
          <Image
            src={backgroundimg || "/placeholder.svg"}
            alt="Background"
            layout="responsive"
            width={500}
            height={500}
            className="object-cover w-full h-full mt-20"
          />
        </div>
      </div>
    </div>
  );
}
