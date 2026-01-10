import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import helper from './utils/helper';
import { LoaderIcon } from "lucide-react";
import Alert from '@mui/material/Alert';
import { auth } from './utils/auth';

const Signuone = () => {
  const [loading, setLoading] = useState(false);
  // Separate state variables for each password field visibility
  const [isPasswordVisible, setIsPasswordVisible] = useState({
    createPassword: false,
    confirmPassword: false,
  });

  // Toggle function for password visibility
  const togglePasswordVisibility = (field) => {
    setIsPasswordVisible((prevState) => ({
      ...prevState,
      [field]: !prevState[field],
    }));
  };
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Clear previous errors
    setError('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Prevent multiple submissions
    if (loading) return;

    setLoading(true);

    try {
      const domain = 'stage.brivas.io'; // Hardcoded domain for now
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}${import.meta.env.VITE_API_REGISTER_ENDPOINT}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain: domain,
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 201) {
        // Show success popup instead of immediately redirecting
        setShowSuccessPopup(true);
        // Redirect after a delay to allow the user to see the success message
        setTimeout(() => {
          navigate('/SignIn');
        }, 3000);
      } else {
        setError(data.message || 'Registration failed'); // Set error message
      }
    } catch (error) {
      setError('An error occurred. Please try again.'); // Handle network errors
      console.error('Error:', error);
    } finally {
      setLoading(false); // Reset loading state
    }
  };

  const primaryColor = helper.getCookie('primaryColor');
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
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
                className="px-4 py-2  bg-white  rounded-r-md"style={{ color: `${primaryColor}`, border:`2px solid${primaryColor}` }}
              >
                Sign Up</button>
              </Link>
     </div>
     
     
             <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md sm:max-w-lg">
               <div className="flex  justify-center space-x-4 mb-6">
               <p
                className="h-13   text-2xl font-bold  w-80 text-center my-2" style={{ color: `${primaryColor}` }}
              
              > Create An  Account</p>
               </div>

              <form className="mt-6" onSubmit={handleSubmit}>
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-full flex space-x-2">
                    <div className="mb-4">
                      <label htmlFor="firstName" className="block text-gray-700 font-bold mb-2">
                        First Name
                      </label>
                      <input
                      required
                        type="text"
                        id="firstName" placeholder='First Name' 
                        alue={formData.firstName} onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:border-blue-300"
                      />
                    </div>
                    <div className="mb-4">
                      <label htmlFor="lastName" className="block text-gray-700 font-bold mb-2">
                        Last Name
                      </label>
                      <input
                      required
                        type="text"
                      
                        value={formData.lastName} onChange={handleChange}
                        id="lastName" placeholder='Last Name'
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:border-blue-300"
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="email" className="block text-gray-700 font-bold mb-2">
                    Email Address
                  </label>
                  <input
                   required
                   id="email" placeholder='email@gmail.com' 
                    type="email"
                    value={formData.email} onChange={handleChange} 
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:border-blue-300"
                  />
                </div>
                <div className="mb-4">
                <label htmlFor="phoneNumber" className="block text-gray-700 font-bold mb-2">Phone Number</label>
                <input type="text" id="phoneNumber" placeholder='Phone Number' className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring focus:border-blue-300" value={formData.phoneNumber} onChange={handleChange} required />
              </div>

                <div className="relative mb-4">
                  <label className='block text-gray-700 font-bold mb-2'>Create Password</label>
                  <input
                  required
                  id="password" placeholder='Password'
                    type={isPasswordVisible.createPassword ? "text" : "password"}
                    value={formData.password} onChange={handleChange}
                    className="w-full px-3 py-4 border border-gray-300 rounded-md focus:outline-none focus:ring focus:border-primary"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center px-4 mt-9 text-gray-600"
                    onClick={() => togglePasswordVisibility('createPassword')}
                  >
                    {isPasswordVisible.createPassword ? (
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

                <div className="relative mb-4">
                  <label className='block text-gray-700 font-bold mb-2'>Confirm Password</label>
                  <input 
                                    required
                    type={isPasswordVisible.confirmPassword ? "text" : "password"}
                     id="confirmPassword" placeholder='Confirm Password'
                     value={formData.confirmPassword} onChange={handleChange}
                    className="w-full px-3 py-4 border border-gray-300  rounded-md focus:outline-none focus:ring focus:border-primary"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center px-4 mt-9 text-gray-600"
                    onClick={() => togglePasswordVisibility('confirmPassword')}
                  >
                    {isPasswordVisible.confirmPassword ? (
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

                {error && <p className="text-red-700 text-bold mb-4"><Alert severity="error">{error}</Alert></p>}
                <button
                type="submit"
                className="w-full  text-white py-2 mt-4 rounded-md "style={{ background: `${primaryColor}`}}
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <LoaderIcon className="animate-spin" />
                  </div>
                ) : (
                  'Sign Up'
                )}
              </button>
                <p className="text-center text-gray-500 mt-5">
                Already have an Account? <Link to='/SignIn' className=""style={{ color: `${primaryColor}`}}><u>login</u></Link>
              </p>
               
              </form>
              <Link  className="flex items-center justify-center w-full  text-white py-1.5 mt-3 rounded-md hover:bg-blue-600 transition duration-200 text-sm"to="/home" style={{ background: `${primaryColor}`}}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-house"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                        </Link>
            </div>
          </div>
          {showSuccessPopup && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="absolute inset-0 bg-black opacity-50"></div>
            <div className="bg-white rounded-lg p-8 max-w-md relative z-10 shadow-2xl">
              <div className="text-center">
                <div className="flex justify-center">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-16 w-16 text-green-500 mb-4"
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
                    />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold mb-4" style={{ color: `${primaryColor}` }}>
                  Sign Up Successful!
                </h2>
                <p className="text-gray-600 mb-6">
                  Your account has been created successfully. You will be redirected to the login page in a moment.
                </p>
                <button
                  onClick={() => {
                    setShowSuccessPopup(false);
                    navigate('/SignIn');
                  }}
                  className="px-6 py-2  text-white rounded-md hover:bg-blue-600 transition duration-200" style={{ background: `${primaryColor}`}}
                >
                  Log In Now
                </button>
              </div>
            </div>
          </div>
        )}

    </>
  );
};

export default Signuone;
