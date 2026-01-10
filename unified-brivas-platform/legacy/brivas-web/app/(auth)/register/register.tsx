"use client";

import {useState } from "react";
import Image from "next/image";
import { useForm, type SubmitHandler } from "react-hook-form";
import logoimg from "@/components/assests/Artboard.svg";
import backgroundimg from "@/components/assests/bgimg.png";
import useAuthStore from "@/store/authStore";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";

type FormInputs = {
  firstName: string;
  lastName: string;
  email: string;
};

export default function Register() {
  const [isSuccess, setIsSuccess] = useState(false);
  const router = useRouter();
  // const [pendingEmail, setPendingEmail] = useState("");

  const { signup, isLoading, error } =
    useAuthStore();


  // useEffect(() => {
  //   getPendingEmail();
  // }, [getPendingEmail]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInputs>();

  const onSubmit: SubmitHandler<FormInputs> = async (data) => {
    const result = await signup({
      email: data.email,
      first_name: data.firstName,
      last_name: data.lastName,
      type: "Service Provider",
    });

    if (result.success) {
      // setIsSuccess(true);
      router.push("/success");
      // await getPendingEmail()
      // try {
      //   const email = await getPendingEmail();
      //   if (email) {
      //     setPendingEmail(email);
      //   } else {
      //     toast.error("Failed to retrieve email information");
      //   }
      // } catch (err) {
      //   console.error("Error fetching pending email:", err);
      //   toast.error("Failed to retrieve email information");
      // }
    } else {
      // console.error("Failed to fetch email information");
    }
  };


  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="flex flex-col lg:flex-row w-full max-w-4xl bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="w-full lg:w-1/2 p-6 sm:p-8">
          {isSuccess ? (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 mb-4 flex items-center justify-center">
                <Image
                  src={logoimg || "/placeholder.svg"}
                  alt="Logo"
                  width={64}
                  height={64}
                />
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Email Sent
              </h1>
              <p className="text-gray-600">Check your email</p>
              <p className="text-center text-sm text-gray-600 mt-4">
                Already have an account?
                <a
                  href="/login"
                  className="text-purple-950 hover:underline ml-1"
                >
                  Login
                </a>
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center mb-6">
                <div className="w-16 h-16 mb-4 flex items-center justify-center">
                  <Image
                    src={logoimg || "/placeholder.svg"}
                    alt="Logo"
                    width={64}
                    height={64}
                  />
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">
                  Register
                </h1>
                <p className="text-gray-600">
                  Welcome back! Please sign up to continue.
                </p>
              </div>

              {/* {error && (
                <div className="mb-4 text-red-500 text-center">{error}</div>
              )} */}

              {/* <button className="w-full bg-purple-950 text-white py-2 rounded-full font-medium mt-4 flex items-center justify-center space-x-2">
                <Image
                  src={google || "/placeholder.svg"}
                  alt="Google"
                  className="w-5"
                />
                <span>Sign up with Google</span>
              </button> */}

              <div className="flex items-center my-4">
                <div className="flex-grow h-px bg-gray-300"></div>
                <div className="px-2 text-gray-500 text-sm">
                  or sign up with email
                </div>
                <div className="flex-grow h-px bg-gray-300"></div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="relative mb-4">
                  <input
                    {...register("firstName", {
                      required: "First name is required",
                    })}
                    type="text"
                    placeholder="First Name"
                    className="w-full h-[40px] p-3 border border-gray-300 rounded-full"
                  />
                  {errors.firstName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div className="relative mb-4">
                  <input
                    {...register("lastName", {
                      required: "Last name is required",
                    })}
                    type="text"
                    placeholder="Last Name"
                    className="w-full h-[40px] p-3 border border-gray-300 rounded-full"
                  />
                  {errors.lastName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.lastName.message}
                    </p>
                  )}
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
                    className="w-full h-[40px] p-3 border border-gray-300 rounded-full"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full px-4 py-2 text-white bg-purple-950 rounded-full hover:bg-opacity-70 disabled:opacity-50"
                >
                  {isLoading ? "Signing up..." : "Sign up"}
                </button>
              </form>

              <p className="text-center text-sm text-gray-600 mt-4">
                Already have an account?
                <a
                  href="/login"
                  className="text-purple-950 hover:underline ml-1"
                >
                  Login
                </a>
              </p>
              
            </>
          )}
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
