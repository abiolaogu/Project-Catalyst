import React, { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react'; // Import Eye and EyeOff icons
import { api } from '../../../utils/api';
import helper from '../../../utils/helper';
const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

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
      console.log('Sending request to /change-password with payload:', {
        current_password: formData.currentPassword,
        newpassword: formData.newPassword,
      });

      const response = await api.post('/change-password', {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
        confirmNewPassword: formData.confirmPassword
      });

      // Debug: Log the API response
      console.log('API Response:', response);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to change password');
      }

      const data = await response.json();
      setSuccess('Password changed successfully');

      // Clear form fields after success
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      // Close modal after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Error changing password:', error);
      setError(error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    try {
      setLoading(true);
      const email = 'toluwaniol@billyronks.net';
      const token = '93d645da7e89f730303ec51b0c9b319662a66d001f42055e';
      const response = await api.get(`/reset-password?email=${encodeURIComponent(email)}&token=${token}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to reset password');
      }

      const data = await response.json();
      setSuccess('Password reset link sent successfully');
    } catch (error) {
      console.error('Error resetting password:', error);
      setError(error.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;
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

        <h2 className="text-xl font-semibold mb-4">Change Password</h2>

        {error && (
          <div className="mb-4 p-2 bg-red-100 text-red-600 rounded">{error}</div>
        )}

        {success && (
          <div className="mb-4 p-2 bg-green-100 text-green-600 rounded">{success}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Current Password</label>
            <div className="relative">
              <input
                type={showPassword.currentPassword ? 'text' : 'password'}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                className="w-full p-2 border rounded focus:ring-2  focus:border-transparent"
                required
              />
              <button
                type="button"
                onClick={() => toggleShowPassword('currentPassword')}
                className="absolute right-2 top-2 text-gray-500 hover:text-gray-700"
              >
                {showPassword.currentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">New Password</label>
            <div className="relative">
              <input
                type={showPassword.newPassword ? 'text' : 'password'}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                className="w-full p-2 border rounded focus:ring-2  focus:border-transparent"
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
                className="w-full p-2 border rounded focus:ring-2  focus:border-transparent"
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
            className="w-full  text-white py-2 rounded hover:/90 disabled:opacity-50"   style={{ background: `${primaryColor}`}}  
          >
            {loading ? 'Changing Password...' : 'Change Password'}
          </button>
        </form>

       
      </div>
    </div>
  );
};

export default ChangePasswordModal;