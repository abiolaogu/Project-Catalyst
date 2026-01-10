import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import helper from "./utils/helper";
const Verify = () => {
  const [searchParams] = useSearchParams();
  const [verificationStatus, setVerificationStatus] = useState('Verifying...');
  const [error, setError] = useState(null);
  const [verified, setVerified] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        // Extract email and token from URL query parameters
        const email = searchParams.get('email');
        const token = searchParams.get('token');
        
        // Debugging: Log the extracted values
        console.log('Extracted email:', email);
        console.log('Extracted token:', token);
        
        // Check if email and token are present
        if (!email || !token) {
          setError('Missing required parameters. Please use the verification link from your email.');
          return;
        }
        
        // Make API request to verify email
        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/verify`,
          { email, token },
          {
            headers: {
              'Content-Type': 'application/json'
            },
            params: {
              email,
              token
            }
          }
        );
        
        // Debugging: Log the API response
        console.log('API response:', response);
        
        // Handle successful verification
        if (response.data && (response.data.success === true || response.data.status === 'success')) {
          console.log('Verification successful!');
          setVerificationStatus('Email verified successfully!');
          setVerified(true);
          
          // You could also automatically redirect after a delay:
          // setTimeout(() => navigate('/SignIn'), 3000);
        } else {
          console.log('Verification returned non-success:', response.data);
          setError(response.data?.message || 'Verification failed. Please try again.');
        }
      } catch (err) {
        // Enhanced error logging
        console.error('Verification error:', err);
        
        if (err.response) {
          console.error('Error response:', {
            status: err.response.status,
            data: err.response.data
          });
          setError(err.response.data?.message || ` Verification failed`);
        } else if (err.request) {
          console.error('No response received:', err.request);
          setError('No response from server. Please check your connection and try again.');
        } else {
          console.error('Request error:', err.message);
          setError(err.message || 'An unexpected error occurred');
        }
      }
    };
    
    // Call the verification function
    verifyEmail();
  }, [searchParams, navigate]);

  const handleLogin = () => {
    console.log('Navigating to SignIn page');
    navigate('/SignIn');
  };
  const primaryColor = helper.getCookie('primaryColor');

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">Email Verification</h1>
        
        {error ? (
          <div className="text-center mb-4">
            <p className='text-gray-500'>{error}</p>
            <button
              onClick={() => navigate('/SignIn')}
              className="mt-4  hover:bg-green-400 text-white py-2 px-6 rounded-md transition duration-300"style={{ background: `${primaryColor}`}}
            >
              Return to Login
            </button>
          </div>
        ) : (
          <div className="text-center">
            <p className={`mb-6 ${verified ? 'text-gray-600 text-4xl font-semibold' : 'text-gray-600'}`}>
              {verificationStatus}
            </p>
            
            {verified ? (
              <button
                onClick={handleLogin}
                className="hover:bg-green-600 bg-green-500 text-4xl text-white py-2 px-6 rounded-md transition duration-300" 
              >
                Login to Your Account
              </button>
            ) : (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Verify;