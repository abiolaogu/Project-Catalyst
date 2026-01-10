import React from 'react';
import { api } from './utils/api';
import { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import helper from './utils/helper'
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Resetpassword = ({  isOpen, onClose }) => {
   // Extract email and token from URL query parameters
    const [searchParams] = useSearchParams();
   const email = searchParams.get('email');
   const token = searchParams.get('token');

   // Debugging: Log the extracted values
   console.log('Extracted email:', email);
   console.log('Extracted token:', token);

   // Check if email and token are present
   if (!email || !token) {
     setError('Please provide both email and token parameters in the URL.');
     return;
   }

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    newPassword: false,
    confirmPassword: false,
  });
console.log(email)
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const toggleShowPassword = (field) => {
    setShowPassword({
      ...showPassword,
      [field]: !showPassword[field],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
  
    // Validate new password and confirm password
    if (formData.newPassword !== formData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
  
    // Validate password strength (optional)
    if (formData.newPassword.length < 8) {
      setError('New password must be at least 8 characters long');
      return;
    }
  
    try {
      setLoading(true);
  
      // Debug: Log the request payload
      console.log('Sending request to /reset-password with payload:', {
        password: formData.newPassword,
        confirm_password: formData.confirmPassword,
      });
  
      // Include email and token as query parameters
      const response = await api.post(`${BASE_URL}/reset-password?email=${email}&token=${token}`, {
        password: formData.newPassword,
        confirm_password: formData.confirmPassword,
      });
  
      // Debug: Log the API response
      console.log('API Response:', response);
  
      if (response.status !== 200) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to reset password');
      }
  
      const data = await response.json();
      setSuccess('Password reset successfully');
  
      // Clear form fields after success
      setFormData({
        newPassword: '',
        confirmPassword: '',
      });
  
    } catch (error) {
      console.error('Error resetting password:', error);
      setError(error.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  }; 
  const primaryColor = helper.getCookie('primaryColor');
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md relative">
        <button
                  onClick={onClose}
                  className="absolute right-4 top-4 text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
        <h2 className="text-xl font-semibold mb-4">Reset Password</h2>

        {error && (
          <div className="mb-4 p-2 bg-red-100 text-red-600 rounded">{error}</div>
        )}

        {success && (
          <div className="mb-4 p-2 bg-green-100 text-green-600 rounded">{success}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">New Password</label>
            <div className="relative">
              <input
                type={showPassword.newPassword ? 'text' : 'password'}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                className="w-full p-2 border rounded focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
              <button
                type="button"
                onClick={() => toggleShowPassword('newPassword')}
                className="absolute right-2 top-2 text-gray-500 hover:text-gray-700"
              >
                {showPassword.newPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Confirm New Password</label>
            <div className="relative">
              <input
                type={showPassword.confirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full p-2 border rounded focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
              <button
                type="button"
                onClick={() => toggleShowPassword('confirmPassword')}
                className="absolute right-2 top-2 text-gray-500 hover:text-gray-700"
              >
                {showPassword.confirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full  text-white py-2 rounded hover:bg-primary/90 disabled:opacity-50" style={{ background: `${primaryColor}`}}
          >
            {loading ? 'Resetting Password...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Resetpassword;