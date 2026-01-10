// import { Mail, Lock, Eye, EyeOff, Google } from "lucide-react";
// import { useAuthStore } from "@/store/authStore";
// import { useRouter } from "next/navigation";
// import { useEffect, useState } from "react";
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import useAuthStore from "@/store/authStore";
import Image from "next/image";
import logoimg from "@/components/assests/Artboard.svg";
import google from "@/components/assests/googlebtn.png";
import backgroundimg from "@/components/assests/bgimg.png";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

// Define form input types
type LoginInputs = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export default function Login() {
  const [showPassword, setShowPassword] = React.useState(false);
  const { login } = useAuthStore();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);


  // Initialize React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors},
  } = useForm<LoginInputs>({
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  // Form submission handler
  const onSubmit = async (data: LoginInputs) => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      // The toast will be handled in the store, no need to duplicate it here
      const result = await login(data.email, data.password);
      
      if (result.success) {
        // Redirect to dashboard or home page after successful login
        router.push("/");
      }
      // If not successful, the toast error is already shown in the store
    } catch (err) {
      // This catch is just a safety net, errors should be handled in the store
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center w-[790px] absolute -inset-9 mx-auto">
      <div className="flex w-full bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="flex flex-col w-1/2 p-8">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col items-center mb-6">
              <div className="w-16 h-16 mb-4 flex items-center justify-center">
                <Image src={logoimg} alt="Logo" width={64} height={64} />
              </div>

              <h1 className="text-2xl font-bold text-gray-800 mb-2">Sign In</h1>
              <p className="text-gray-600">
                Welcome back! Please sign in to continue.
              </p>
            </div>

            <button
              type="button"
              className="w-full bg-purple-950 text-white py-2 rounded-full font-medium mt-4 flex items-center justify-center space-x-2"
            >
              <Image src={google} alt="Google" className="w-5" />
              <span className="ml-2">Sign in with Google</span>
            </button>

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
                disabled={isSubmitting}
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
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className={`w-full h-[40px] p-3 border ${
                  errors.password ? "border-red-500" : "border-gray-300"
                } rounded-full`}
                disabled={isSubmitting}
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
              <a href="#" className="text-sm text-purple-950 hover:underline">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-2 text-white bg-purple-950 rounded-full hover:bg-opacity-70"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>

            <p className="text-center text-sm text-gray-600 mt-4">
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

// import Image from "next/image"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Checkbox } from "@/components/ui/checkbox"
// import { Eye } from "lucide-react"

// export default function SignInPage() {
//   return (
//     <main className="min-h-screen flex items-center justify-center  p-4 border:1px solid bg-red-500 w-[1000px]">
//       <div className="w-full  grid md:grid-cols-2 gap-8 items-center">
//         {/* Left Column - Sign In Form */}
//         <div className="w-full max-w-md mx-auto space-y-6 p-6">
//           {/* Logo */}
//           <div className="mb-8">
//             <Image
//               src="/placeholder.svg?height=40&width=120"
//               alt="Brivas Logo"
//               width={120}
//               height={40}
//               className="mx-auto md:mx-0"
//             />
//           </div>

//           {/* Sign In Header */}
//           <div className="space-y-2 text-center md:text-left">
//             <h1 className="text-2xl font-bold tracking-tight text-purple-700">Sign In</h1>
//             <p className="text-muted-foreground">Welcome back! Please sign in to continue.</p>
//           </div>

//           {/* Google Sign In Button */}
//           <Button
//             variant="outline"
//             className="w-full py-6 border-2"
//           >
//             <Image
//               src="/placeholder.svg?height=24&width=24"
//               alt="Google Logo"
//               width={24}
//               height={24}
//               className="mr-2"
//             />
//             Sign In with Google
//           </Button>

//           <div className="relative">
//             <div className="absolute inset-0 flex items-center">
//               <span className="w-full border-t" />
//             </div>
//             <div className="relative flex justify-center text-xs uppercase">
//               <span className="bg-white px-2 text-muted-foreground">
//                 or sign in with Email
//               </span>
//             </div>
//           </div>

//           {/* Sign In Form */}
//           <form className="space-y-4">
//             <div className="space-y-2">
//               <Input
//                 type="email"
//                 placeholder="Email"
//                 className="w-full px-3 py-2"
//               />
//             </div>
//             <div className="space-y-2">
//               <div className="relative">
//                 <Input
//                   type="password"
//                   placeholder="Password"
//                   className="w-full px-3 py-2"
//                 />
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
//                 >
//                   <Eye className="h-4 w-4 text-muted-foreground" />
//                 </Button>
//               </div>
//             </div>

//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-2">
//                 <Checkbox id="remember" />
//                 <label
//                   htmlFor="remember"
//                   className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
//                 >
//                   Remember Me
//                 </label>
//               </div>
//               <Button variant="link" className="text-purple-700 hover:text-purple-800">
//                 Forgot Password?
//               </Button>
//             </div>

//             <Button className="w-full bg-purple-700 hover:bg-purple-800 text-white">
//               Log In
//             </Button>
//           </form>

//           <p className="text-center text-sm text-muted-foreground">
//             Not registered yet?{" "}
//             <Button variant="link" className="text-purple-700 hover:text-purple-800">
//               Create an Account
//             </Button>
//           </p>
//         </div>

//         {/* Right Column - Illustration */}
//         <div className="hidden md:block relative h-full min-h-[500px] bg-purple-700 rounded-3xl p-6">
//           <div className="relative h-full w-full">
//             <Image
//               src="/placeholder.svg?height=600&width=600"
//               alt="Sign In Illustration"
//               width={600}
//               height={600}
//               className="object-contain"
//             />
//           </div>
//         </div>
//       </div>
//     </main>
//   )
// }

// import React from 'react'

// type Props = {}

// const Login = (props: Props) => {
//   return (
//     <div>Login</div>
//   )
// }

// export default Login
