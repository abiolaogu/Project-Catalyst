"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import Image from "next/image";
import useAuthStore from "@/store/authStore";
import logoimg from "@/components/assests/Artboard.svg";
import backgroundimg from "@/components/assests/bgimg.png";
import toast from "react-hot-toast";

interface ForgotInputs {
  email: string;
}

export default function ForgotPassword() {
  const { forgotpassword, error, isLoading } = useAuthStore();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotInputs>({
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotInputs) => {
    const result = await forgotpassword(data.email);

    if (result.success) {
      toast.success(result.data.message);
      router.push("/forgot-success");
    } else {
      toast.error(result.data.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen w-full px-4 py-8 sm:px-6 md:px-8">
      <div className="flex w-full max-w-4xl bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="flex flex-col w-full lg:w-1/2 p-4 sm:p-6 md:p-8">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col items-center mb-4 sm:mb-6">
              <div className="w-12 h-12 sm:w-16 sm:h-16 mb-3 sm:mb-4 flex items-center justify-center">
                <Image
                  src={logoimg || "/placeholder.svg"}
                  alt="Logo"
                  width={64}
                  height={64}
                  className="w-full h-full"
                />
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">
                Forgot Password
              </h1>
            </div>

            <div className="flex items-center my-3 sm:my-4">
              <div className="flex-grow h-px bg-gray-300"></div>
              <div className="px-2 text-gray-500 text-xs sm:text-sm">
                Enter your email address
              </div>
              <div className="flex-grow h-px bg-gray-300"></div>
            </div>

            <div className="relative mb-4 mt-8 sm:mt-12">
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
                } rounded-full text-sm sm:text-base`}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1 ml-3">
                  {errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 text-white bg-purple-950 rounded-full hover:bg-opacity-70 mt-12 sm:mt-20 text-sm sm:text-base"
            >
              {isLoading ? "Confirming..." : "Confirm"}
            </button>

            <p className="text-center text-xs sm:text-sm text-gray-600 mt-5 sm:mt-7">
              Not registered yet?{" "}
              <a href="/register" className="text-purple-950 hover:underline">
                Create an account
              </a>
            </p>
          </form>
        </div>

        <div className="hidden lg:block w-1/2 bg-purple-950">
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
