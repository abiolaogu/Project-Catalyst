import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import PendingRequest from './PendingRequest';
import { api } from '../../../utils/api';
import helper from '../../../utils/helper';
import AlertModal from './utility/AlertModal'; // Import the AlertModal component

const SenderID = () => {
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const [selectedType, setSelectedType] = useState('Transactional');
  const [showPendingRequests, setShowPendingRequests] = useState(false);
  const [showCac, setShowCac] = useState(false);
  const [senderId, setSenderId] = useState('');
  const [cacFile, setCacFile] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalType, setModalType] = useState('info');

  // Function to show modal alerts instead of using window.alert
  const showAlert = (message, type = 'info') => {
    setModalMessage(message);
    setModalType(type);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validate Sender ID - allow alphanumeric characters
    if (!senderId || senderId.length > 11 || !/^[a-zA-Z0-9]+$/.test(senderId)) {
      showAlert('Sender ID must be between 1 and 11 alphanumeric characters.', 'error');
      setLoading(false);
      return;
    }

    // Validate files and their sizes
    const maxFileSize = 5 * 1024 * 1024; // 5MB limit
    
    if (showCac && !cacFile) {
      showAlert('Please upload a CAC certificate.', 'warning');
      setLoading(false);
      return;
    } else if (!showCac && !file) {
      showAlert('Please upload regulatory documents.', 'warning');
      setLoading(false);
      return;
    }

    // Check file sizes
    if ((showCac && cacFile && cacFile.size > maxFileSize) || 
        (!showCac && file && file.size > maxFileSize)) {
      showAlert('File size must be less than 5MB.', 'error');
      setLoading(false);
      return;
    }

    // Create FormData for file upload
    const formData = new FormData();
    formData.append('senderId', senderId);
    formData.append('type', selectedType.toLowerCase());
    formData.append('setDefault', 'No');
    
    // Append the appropriate files - update field name to match API
    if (showCac) {
      formData.append('uploadedCAC', cacFile); // Changed from 'cacDocument' to 'uploadedCAC'
    } else {
      formData.append('uploadedCAC', cacFile);
      if (file) {
        formData.append('uploadedRegulatory', file); // Add regulatory document if exists
      }
    }

    try {
      // Send the sender ID request with FormData
      const response = await api.post('/sender-id', formData, {
        rawBody: true,
        headers: {
          'Accept': 'application/json',
        }
      });

      const data = await response.json();
      
      if (data.message) {
        showAlert(data.message, 'success'); // Show success message from API
      } else {
        showAlert('Sender ID requested successfully', 'success');
      }

      // Reset form
      setSenderId('');
      setSelectedType('Transactional');
      setShowCac(false);
      setCacFile(null);
      setFile(null);
      // Switch to pending requests view
      setShowPendingRequests(true);

    } catch (error) {
      console.error('Error requesting Sender ID:', error);
      showAlert(error.message || 'Failed to request Sender ID. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (setFile) => (event) => {
    const file = event.target.files[0];
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    
    if (!file) return;
    
    // Check for image file types
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      showAlert('Please upload an image file (JPG, JPEG, or PNG).', 'warning');
      return;
    }
    
    if (file.size > maxSize) {
      showAlert('File size must be less than 5MB.', 'warning');
      return;
    }
    
    setFile(file);
  };
  const primaryColor = helper.getCookie('primaryColor');
  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6">
      {/* Alert Modal */}
      <AlertModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        message={modalMessage} 
        type={modalType} 
      />

      {/* Header Section */}
      <div className="text-center mb-6  sm:mb-8">
        <p className="text-gray-700 mb-4 sm:mb-6 text-sm sm:text-base">
          Request a Sender ID to represent your business or organization in your messages. Choose between a
          Transactional or Promotional Sender ID.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4">
          <button
            className="px-4 py-2 rounded-md transition-colors hover:bg-[#2a572a] text-white text-sm sm:text-base"
            style={{ background: `${primaryColor}` }}
            onClick={() => setShowPendingRequests(false)}
          >
            Sender ID form
          </button>
          <button
            className="px-4 py-2 rounded-md transition-colors bg-[#CAF4A2] text-white text-sm sm:text-base"
            onClick={() => setShowPendingRequests(true)}
          >
            Pending Requests
          </button>
        </div>
      </div>

      {/* Conditional Rendering: Pending Requests or Sender ID Form */}
      {showPendingRequests ? (
        <PendingRequest />
      ) : (
        <form className="space-y-4  shadow-lg rounded-lg  p-8 sm:space-y-6" onSubmit={handleSubmit}>
          {/* Sender ID Input */}
          <div className="space-y-2">
            <label className="text-gray-700 text-sm sm:text-base">Sender ID</label>
            <input
              placeholder="Sender ID"
              maxLength={11}
              type="text"
              value={senderId}
              onChange={(e) => setSenderId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm sm:text-base"
            />
            <p className="text-sm text-gray-500">Max: 11 Characters</p>
          </div>

          {/* Type Selection Dropdown */}
          <div className="space-y-2">
            <label className="text-gray-700 text-sm sm:text-base">Type Selection</label>
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setShowCac(e.target.value === 'Promotional');
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm sm:text-base"
            >
              <option value="Transactional">Transactional</option>
              <option value="Promotional">Promotional</option>
            </select>
          </div>

          {/* Conditional Rendering: CAC Upload or Document Uploads */}
          {showCac ? (
            <div className="space-y-2">
              <label className="text-gray-700">CAC Certificate</label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center border-gray-300">
                <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                <p className="text-sm text-gray-600">Browse and choose an image to upload from your computer.</p>
                <input 
                  type="file" 
                  accept="image/jpeg,image/png,image/jpg" 
                  className="hidden" 
                  id="fileUpload" 
                  onChange={handleFileChange(setCacFile)} 
                />
                <label htmlFor="fileUpload" className="mt-4 px-4 py-2 rounded-md transition-colors border text-white hover:bg-green-900 cursor-pointer inline-block" style={{ background: `${primaryColor}` }}>
                  <span className="text-lg font-bold mr-1">+</span>
                </label>
                {cacFile && <p className="text-sm text-green-600 mt-2">{cacFile.name}</p>}
              </div>
              <p className="text-sm text-gray-500">JPG, JPEG, or PNG, Max: 5MB</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {/* CAC Certificate Upload */}
              <div className="space-y-2">
                <label className="text-gray-700 text-sm sm:text-base">CAC Certificate</label>
                <div className="border-2 border-dashed rounded-lg p-4 sm:p-6 text-center border-gray-300">
                  <Upload className="mx-auto h-6 w-6 sm:h-8 sm:w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">
                    Browse and choose an image to upload from your computer.
                  </p>
                  <input 
                    type="file" 
                    accept="image/jpeg,image/png,image/jpg" 
                    className="hidden" 
                    id="cacUpload" 
                    onChange={handleFileChange(setCacFile)} 
                  />
                  <label htmlFor="cacUpload" className="mt-4 px-4 py-2 rounded-md transition-colors border text-white hover:bg-blue-300 cursor-pointer inline-block" style={{ background: `${primaryColor}` }}>
                    <span className="text-lg font-bold mr-1">+</span>
                  </label>
                  {cacFile && <p className="text-sm text-green-600 mt-2">{cacFile.name}</p>}
                </div>
                <p className="text-sm text-gray-500">JPG, JPEG, or PNG, Max: 5MB</p>
              </div>

              {/* Regulatory Documents Upload */}
              <div className="space-y-2">
                <label className="text-gray-700 text-sm sm:text-base">Regulatory Documents (permits)</label>
                <div className="border-2 border-dashed rounded-lg p-4 sm:p-6 text-center border-gray-300">
                  <Upload className="mx-auto h-6 w-6 sm:h-8 sm:w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">
                    Browse and choose an image to upload from your computer.
                  </p>
                  <input 
                    type="file" 
                    accept="image/jpeg,image/png,image/jpg" 
                    className="hidden" 
                    id="regulatoryUpload" 
                    onChange={handleFileChange(setFile)} 
                  />
                  <label htmlFor="regulatoryUpload" className="mt-4 px-4 py-2 rounded-md transition-colors border text-white hover:bg-blue-300 cursor-pointer inline-block" style={{ background: `${primaryColor}` }}>
                    <span className="text-lg font-bold mr-1">+</span>
                  </label>
                  {file && <p className="text-sm text-green-600 mt-2">{file.name}</p>}
                </div>
                <p className="text-sm text-gray-500">JPG, JPEG, or PNG, Max: 5MB</p>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            className="w-full px-4 py-2 rounded-md transition-colors hover:bg-[#b3e49a] text-white text-sm sm:text-base"  
            style={{ background: `${primaryColor}` }}
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      )}
    </div>
  );
};

export default SenderID;