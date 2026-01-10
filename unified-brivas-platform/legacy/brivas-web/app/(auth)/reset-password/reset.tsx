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

interface ResetInputs {
  password: string;
}
// ✅ Move the logic inside this component
export default function ResetPasswordContent() {
  const [showPassword, setShowPassword] = useState(false);
  const { resetpassword, error, isLoading } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetInputs>({
    defaultValues: {
      password: "",
    },
  });

  const onSubmit = async (data: ResetInputs) => {
    if (!token) {
      toast.error(
        "Reset token is missing. Please use the link from your email."
      );
      return;
    }

    try {
      toast.dismiss();
      const result = await resetpassword(token, data.password);

      if (result.success) {
        toast.success(result.data.message);
        router.push("/login");
      } else {
        toast.error(result.data.message);
      }
    } catch (e) {
      toast.error("An error occurred while resetting the password.");
      console.error("Error in onSubmit:", e);
    }
  };

  if (!token) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-8 max-w-md">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Invalid Reset Link
          </h1>
          <p className="text-gray-600 mb-6">
            The password reset link is invalid or has expired. Please request a
            new password reset link.
          </p>
          <button
            onClick={() => router.push("/forgot-password")}
            className="px-4 py-2 text-white bg-purple-950 rounded-full hover:bg-opacity-70"
          >
            Request New Link
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center w-[790px] absolute -inset-9 mx-auto">
      <div className="flex w-full bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="flex flex-col w-1/2 p-8">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col items-center mb-6">
              <div className="w-16 h-16 mb-4 flex items-center justify-center">
                <Image src={logoimg} alt="Logo" width={64} height={64} />
              </div>

              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Reset Password
              </h1>
            </div>

            <div className="flex items-center my-4">
              <div className="flex-grow h-px bg-gray-300"></div>
              <div className="px-2 text-gray-500 text-sm">
                Enter your new password
              </div>
              <div className="flex-grow h-px bg-gray-300"></div>
            </div>

            <div className="relative mb-4 mt-7">
              <input
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className={`w-full h-[40px] p-3 border ${
                  errors.password ? "border-red-500" : "border-gray-300"
                } rounded-full`}
                disabled={isLoading}
              />
              <button
                type="button"
                className="absolute top-3 right-3 text-gray-400"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1 ml-3">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 text-white bg-purple-950 rounded-full hover:bg-opacity-70 mt-20"
            >
              {isLoading ? "Resetting..." : "Reset"}
            </button>

            <p className="text-center text-sm text-gray-600 mt-10">
              Not registered yet?{" "}
              <a href="/register" className="text-purple-950 hover:underline">
                Create an account
              </a>
            </p>
          </form>
        </div>

        <div className="w-1/2 hidden lg:block bg-purple-950">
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

// ✅ Loading Component for Suspense Fallback
function Loading() {
  return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-600">Loading...</p>
    </div>
  );
}
