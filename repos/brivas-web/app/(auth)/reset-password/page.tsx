"use client";

import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";
import useAuthStore from "@/store/authStore";
import logoimg from "@/components/assests/Artboard.svg";
import backgroundimg from "@/components/assests/bgimg.png";
import ResetPasswordContent from "./reset";

interface ResetInputs {
  password: string;
}

export default function ResetPassword() {
  return (
    <Suspense fallback={<Loading />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

function Loading() {
  return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-600">Loading...</p>
    </div>
  );
}
