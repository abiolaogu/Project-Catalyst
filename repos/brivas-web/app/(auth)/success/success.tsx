"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import logoimg from "@/components/assests/Artboard.svg";
import backgroundimg from "@/components/assests/bgimg.png";
import useAuthStore from "@/store/authStore";
import { CircleCheckBig, MailCheck } from "lucide-react";

export default function Success() {
  const { pendingEmail, isLoading, error, fetchPendingEmail } = useAuthStore();

  useEffect(() => {
    // Fetch the pending email when the component mounts
    fetchPendingEmail();
  }, [fetchPendingEmail]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-4xl bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Left Section - Content */}
          <div className="flex flex-col w-full lg:w-1/2 p-6 sm:p-8">
            <div className="flex flex-col items-center mb-6">
              <div className="w-12 h-12 sm:w-16 sm:h-16 mb-4 flex items-center justify-center">
                <Image 
                  src={logoimg} 
                  alt="Logo" 
                  width={64} 
                  height={64}
                  className="w-full h-full object-contain"
                />
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-800 mb-2 text-center">
                Verify email
              </h1>
              <p className="text-purple-900 text-center text-sm sm:text-base px-4">
                Check your email <strong className="break-all">{pendingEmail}</strong>
              </p>
              <div className="mt-6 sm:mt-10">
                <MailCheck
                  size={80}
                  className="bg-green-500 text-white rounded-full p-4 sm:p-5 w-20 h-20 sm:w-28 sm:h-28"
                />
              </div>
            </div>

            <div className="mt-auto">
              <p className="text-center text-sm text-gray-600">
                Already have an account?
                <a href="/login" className="text-purple-950 hover:underline ml-1">
                  Login
                </a>
              </p>
            </div>
          </div>

          {/* Right Section - Image */}
          <div className="w-full lg:w-1/2 bg-purple-950 min-h-48 lg:min-h-full">
            <div className="relative w-full h-48 lg:h-full">
              <Image
                src={backgroundimg}
                alt="Background"
                fill
                className="object-cover lg:object-center lg:mt-20"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}