"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import useAuthStore from "@/store/authStore";
import logoimg from "@/components/assests/Artboard.svg";
import google from "@/components/assests/googlebtn.png";
import backgroundimg from "@/components/assests/bgimg.png";
import toast from "react-hot-toast";

interface LoginInputs {
  email: string;
  password: string;
  rememberMe: boolean;
}

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, error, isLoading } = useAuthStore();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInputs>({
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginInputs) => {
    const result = await login(data.email, data.password);

    if (result.success) {
      router.push("/");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="flex flex-col lg:flex-row w-full max-w-4xl bg-white shadow-lg rounded-lg overflow-hidden">
        {/* Form Section */}
        <div className="w-full lg:w-1/2 p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col items-center mb-6">
              <div className="w-16 h-16 mb-4 flex items-center justify-center">
                <Image
                  src={logoimg || "/placeholder.svg"}
                  alt="Logo"
                  width={64}
                  height={64}
                />
              </div>

              <h1 className="text-2xl font-bold text-gray-800 mb-2">Sign In</h1>
              <p className="text-gray-600 text-center">
                Welcome back! Please sign in to continue.
              </p>
            </div>

            {/* {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-center">
                {error}
              </div>
            )} */}

            {/* <button
              type="button"
              className="w-full bg-purple-950 text-white py-2 rounded-full font-medium mt-4 flex items-center justify-center space-x-2"
            >
              <Image
                src={google || "/placeholder.svg"}
                alt="Google"
                className="w-5"
              />
              <span className="ml-2">Sign in with Google</span>
            </button> */}

            <div className="flex items-center my-4">
              <div className="flex-grow h-px bg-gray-300"></div>
              <div className="px-2 text-gray-500 text-sm">
                or sign in with email
              </div>
              <div className="flex-grow h-px bg-gray-300"></div>
            </div>

            <div className="relative mb-4">
              <input
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address",
                  },
                })}
                type="email"
                placeholder="Email"
                className={`w-full h-[40px] p-3 border ${
                  errors.email ? "border-red-500" : "border-gray-300"
                } rounded-full`}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1 ml-3">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="relative mb-4">
              <input
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 1,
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

            <div className="flex items-center justify-between mb-4">
              <label className="flex items-center text-sm text-gray-600">
                <input
                  type="checkbox"
                  className="mr-2"
                  {...register("rememberMe")}
                />
                Remember me
              </label>
              <a href="/forgot-password" className="text-sm text-purple-950 hover:underline">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 text-white bg-purple-950 rounded-full hover:bg-opacity-70 transition duration-300"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>

            <p className="text-center text-sm text-gray-600 mt-4">
              Not registered yet?{" "}
              <a href="/register" className="text-purple-950 hover:underline">
                Create an account
              </a>
            </p>
          </form>
        </div>

        {/* Image Section - Hidden on mobile */}
        <div className="hidden lg:block lg:w-1/2 bg-purple-950 relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <Image
              src={backgroundimg || "/placeholder.svg"}
              alt="Background"
              layout="fill"
              objectFit="cover"
              className="opacity-90"
            />
          </div>
        </div>
      </div>
    </div>
  );
}