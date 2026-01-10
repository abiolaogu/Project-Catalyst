import { Link } from "react-router-dom";
import React, { useState } from "react";
import ScrollToTop from "./assets/components/ScrollToTop";
import { LoaderIcon } from "lucide-react";
import Alert from '@mui/material/Alert';
import { auth } from './utils/auth';
import Forgot from './Forgot';
import helper from "./utils/helper";

const Signi = () => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${import.meta.env.VITE_API_LOGIN_ENDPOINT}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        auth.setAuth(data.token, data.user, data.expiresIn);
        window.location.href = "/Admin-dashboard";
      } else {
        setError(data.message || "Invalid credentials");
        setLoading(false);
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("An error occurred while logging in");
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/resend-verification`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${auth.getToken()}`,
        },
        body: JSON.stringify({
          email: email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setResendMessage("Verification email sent. Please check your inbox.");
      } else {
        setResendMessage(data.message || "Failed to send verification email.");
      }
    } catch (err) {
      console.error("Resend verification error:", err);
      setResendMessage("An error occurred while sending the verification email.");
    } finally {
      setLoading(false);
    }
  };

  const primaryColor = helper.getCookie('primaryColor');

  return (
    <>
      <div className="mx-auto my-16 px-4 py-8 flex flex-col md:flex-row items-center justify-center">
        <div className="w-96 h-96 overflow-hidden">
          <img
            src="images/online.png"
            alt="Illustration"
            className="object-cover"
          />
        </div>

        <div className="md:w-1/2 mt-6 md:mt-0 md:ml-8">
          <div className="flex justify-center items-center mb-4">
            <div className="inline-flex rounded-md shadow-sm" role="group">
              <Link to='/SignIn'>
                <button 
                  type="button" 
                  className="px-4 py-2 text-sm font-medium rounded-s-md focus:ring-2 focus:ring-blue-700 bg-white hover:border-blue-500"
                  style={{ 
                    color: primaryColor, 
                    border: `2px solid ${primaryColor}` 
                  }}
                >
                  Sign in
                </button>
              </Link>
              <Link to='/SignUp'>
                <button type="button" className="px-4 py-2 text-sm font-medium border-2 rounded-e-md hover:text-white focus:ring-2 focus:ring-blue-700 bg-white" style={{ 
                  color: primaryColor, 
                  border: `2px solid ${primaryColor}` 
                }}>
                  Sign Up
                </button>
              </Link>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-xl max-w-md mx-auto">
            <div className="flex flex-col items-center  space-y-3">
           

              <p
                className="h-13 text-2xl font-bold  w-80 text-center my-2" style={{ color: `${primaryColor}` }}
              
              > Sign Into Your Account</p>
            </div>

            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label htmlFor="email" className="block text-gray-700 font-bold mb-1 text-sm">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  placeholder="example@gmail.com"
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring focus:border-blue-300 text-sm"
                  required
                />
              </div>
              <div className="relative mb-3">
                <label
                  htmlFor="password"
                  className="block text-gray-700 font-bold mb-1 text-sm"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={isPasswordVisible ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-sm"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-600 hover:text-gray-800 focus:outline-none"
                    onClick={togglePasswordVisibility}
                    aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                  >
                    {isPasswordVisible ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-4 h-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-4 h-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-red-700 text-bold mb-3">
                  <Alert severity="error" className="text-sm">{error}</Alert>
                  {error.includes("not Verified") && (
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      className="text-blue-400 hover:underline"
                      disabled={loading}
                    >
                      Resend Verification Email
                    </button>
                  )}
                </p>
              )}

              {resendMessage && (
                <p className="text-green-700 text-bold mb-3">
                  <Alert severity="success" className="text-sm">{resendMessage}</Alert>
                </p>
              )}

              <button
                type="submit"
                className="w-full text-white py-1.5 mt-3 rounded-md hover:bg-blue-600 transition duration-200 text-sm"
                disabled={loading}
                style={{ backgroundColor: `${primaryColor}` }}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <LoaderIcon className="animate-spin w-4 h-4" />
                  </div>
                ) : (
                  "Sign in"
                )}
              </button>
              <p className="text-center text-gray-500 mt-3 text-sm">
                Don't have an Account?{" "}
                <Link to="/SignUp" className=""  style={{color: `${primaryColor}` }}>
                  <u>Sign Up</u>
                </Link>
              </p>
              <p className="text-center mt-1 text-sm">
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className=" hover:underline" style={{color: `${primaryColor}` }}
                >
                  Forgot Password?
                </button>
              </p>

              <Link className="flex items-center justify-center w-full text-white py-1.5 mt-2 rounded-md hover:bg-blue-600 transition duration-200 text-sm" to="/home" style={{ backgroundColor: `${primaryColor}` }} >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-house"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></svg>
              </Link>
            </form>
            <Forgot isOpen={isForgotModalOpen} onClose={() => setIsForgotModalOpen(false)} />
            <ScrollToTop />
          </div>
        </div>
      </div>
    </>
  );
};

export default Signi;