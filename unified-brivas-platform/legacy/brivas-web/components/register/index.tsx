import { useState } from "react";
import Image from "next/image";
import logoimg from "@/components/assests/Artboard.svg";
import google from "@/components/assests/googlebtn.png";
import backgroundimg from "@/components/assests/bgimg.png";
import { Eye } from 'lucide-react';

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className=" flex items-center justify-center w-[790px] absolute -inset-9 mx-auto">
      {/* Card Container */}
      <div className="flex w-full bg-white shadow-lg rounded-lg overflow-hidden">
        {/* Left Section - Login */}
        <div className="flex flex-col w-1/2 p-8">
          <div className="flex flex-col items-center mb-6">
            {/* Logo */}
            <div className="w-16 h-16 mb-4 flex items-center justify-center">
              <Image src={logoimg} alt="Logo" width={64} height={64} />
            </div>
            {/* Header */}
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Sign up</h1>
            <p className="text-gray-600">Welcome back! Please sign Up to continue.</p>
          </div>

          {/* Sign In with Google */}
          <button className="w-full bg-purple-950 text-white py-2 rounded-full font-medium mt-4 flex items-center justify-center space-x-2">
             <Image src={google} alt="Google" className="w-5" /> 
            <span></span>Sign up with Google
          </button>

          {/* Divider */}
          <div className="flex items-center my-4">
            <div className="flex-grow h-px bg-gray-300"></div>
            <div className="px-2 text-gray-500 text-sm">or sign up in with email</div>
            <div className="flex-grow h-px bg-gray-300"></div>
          </div>

          {/* Email Input */}
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Name"
              className="w-full h-[40px] p-3 border border-gray-300 rounded-full"
            />
          </div>

          <div className="relative mb-4">
            <input
              type="email"
              placeholder="Email"
              className="w-full h-[40px] p-3 border border-gray-300 rounded-full"
            />
          </div>

          {/* Password Input */}
          <div className="relative mb-4">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full h-[40px] p-3 border border-gray-300 rounded-full"
            />
            <button
              type="button"
              className="absolute top-3 right-3 text-gray-400"
              onClick={() => setShowPassword(!showPassword)}
            >
              {/* Add an eye icon here */}
              <Eye /> 
            </button>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between mb-4">
            <label className="flex items-center text-sm text-gray-600">
              <input type="checkbox" className="mr-2" />
              I agree to the Terms & condition
            </label>
            {/* <a href="#" className="text-sm text-purple-950 hover:underline">
              Forgot password?
            </a> */}
          </div>

          {/* Login Button */}
          <button className="w-full px-4 py-2 text-white bg-purple-950 rounded-full hover:bg-opacity-70">
           Sign up
          </button>

          {/* Footer */}
          <p className="text-center text-sm text-gray-600 mt-4">
            Already have an account? 
            <a href="/login" className="text-purple-950 hover:underline ml-1">
              Login
            </a>
          </p>
        </div>

        {/* Right Section - Image */}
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