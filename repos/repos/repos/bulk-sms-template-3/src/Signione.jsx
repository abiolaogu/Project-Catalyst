import React, { useState } from 'react';
import { Link } from "react-router-dom";
import Alert from '@mui/material/Alert';
import { LoaderIcon} from "lucide-react";
import { auth } from './utils/auth';
import Forgot from './Forgot';
import helper from './utils/helper';
const Signione = () => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const primaryColor = helper.getCookie('primaryColor');
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false); 
  const [resendMessage, setResendMessage] = useState("");
  const togglePasswordVisibility = () => {
    setIsPasswordVisible(prevState => !prevState);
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


  return (
    <>
  
      
      <div className="max-w-screen-xl mx-auto my-16  flex flex-col items-center">
           <div className="flex mt-6 mb-8">
        <Link to='/SignIn'>
        <button type='button' className="px-4 py-2 bg-white rounded-l-md"style={{ color: `${primaryColor}`, border:`2px solid${primaryColor}` }}
       >
         Sign In
        </button>

       </Link>
     <Link to='/SignUp'>
            <button type='button'
         className="px-4 py-2  border-2 bg-white  rounded-r-md"style={{ color: `${primaryColor}`, border:`2px solid${primaryColor}` }}
       >
         Sign Up</button>
       </Link>
     </div>
     
     
             <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md sm:max-w-lg">
               <div className="flex justify-center space-x-4 mb-6">
               <p
                className="h-13   text-2xl font-bold  w-80 text-center my-2" style={{ color: `${primaryColor}` }}
              
              > Sign Into Your Account</p>
               </div>
                <form className="mt-6" onSubmit={handleLogin}>
                <div className="mb-4">
                  <label htmlFor="email" className="block text-gray-700 font-bold mb-2">
                    Email Address
                  </label>
                  <input
                  required
                    type="email"
                    placeholder="Enter your email address"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:border-blue-300"
                  />
                </div>
                <div className="relative mb-4">
                  <label className='block text-gray-700 font-bold mb-2'>Password</label>
                  <input
                  required
                  id="password"
                  type={isPasswordVisible ? "text" : "password"}
                  placeholder="Enter your password"
                   value={password}
                  onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-4 border border-gray-300 rounded-md focus:outline-none focus:ring focus:border-blue-300"
                  />
                  <button
                  type="button"
                    className="absolute inset-y-0 right-0 flex items-center px-4 mt-9 text-gray-600"
                    onClick={togglePasswordVisibility}
                  >
                  {isPasswordVisible ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                    <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                        />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-5 h-5"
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
  className="font-bold w-full rounded-md text-white py-2 rounded-mdhover:bg-white hover:bg-white  border:2 focus:outline-none focus:ring-2"
  style={{ background: `${primaryColor}`}}    disabled={loading}
>
   {loading ? <div className="flex items-center justify-center ">
<LoaderIcon className="animate-spin" />
</div>: "Sign in"}
  
</button>
                <p className='text-center text-gray-500 mt-5 font-s'>
                  Don't have an Account? <Link to='/SignUp'  style={{color: `${primaryColor}`}}  className=''><u>Sign Up</u></Link>
                </p>

                <p className="text-center mt-1 text-sm">
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className="text-blue-400 hover:underline"
                >
                  Forgot Password?
                </button>
              </p>
              </form>
              <Link  className="flex items-center justify-center w-full  text-white py-1.5 mt-3 rounded-md transition duration-200 text-sm"to="/home"  style={{ background: `${primaryColor}`}}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-house"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
              </Link>
              
            </div>
            <Forgot isOpen={isForgotModalOpen} onClose={() => setIsForgotModalOpen(false)} />
           
          </div>
        
   
    </>
  );
};

export default Signione;
