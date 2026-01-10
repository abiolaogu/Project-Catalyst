"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import logoimg from "@/components/assests/Artboard.svg";
import backgroundimg from "@/components/assests/bgimg.png";
import useAuthStore from "@/store/authStore";
import { CircleCheckBig } from "lucide-react";

export default function Success() {
  const { pendingEmail, isLoading, error, fetchPendingEmail } = useAuthStore();

  return (
    <div className="flex items-center justify-center min-h-screen w-full p-4">
      <div className="flex flex-col lg:flex-row w-full max-w-[790px] bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="flex flex-col w-full lg:w-1/2 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-12 h-12 sm:w-16 sm:h-16 mb-4 flex items-center justify-center">
              <Image src={logoimg} alt="Logo" width={64} height={64} className="w-full h-full" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-800 mb-2 text-center">
              Verify email
            </h1>
            <p className="text-purple-900 text-center px-2">
              Check your email <strong>{pendingEmail}</strong>
            </p>
            <div className="mt-6 sm:mt-10">
              <CircleCheckBig
                size={80}
                className="bg-green-500 text-white rounded-full p-4 sm:p-5 sm:w-[120px] sm:h-[120px]"
              />
            </div>
          </div>

          <p className="text-center text-xs sm:text-sm text-gray-600 mt-10 sm:mt-20">
            Already have an account?
            <a href="/login" className="text-purple-950 hover:underline ml-1">
              Login
            </a>
          </p>
        </div>

        <div className="w-full lg:w-1/2 hidden lg:block bg-purple-950">
          <Image
            src={backgroundimg}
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
