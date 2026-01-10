import React, { useState, useEffect } from "react";
import { PencilLine, Lock } from "lucide-react";
import Tooltip from "@mui/material/Tooltip";
import EditInfo from "./EditInfo";
import { Button } from "@mui/material";
import ChangePasswordModal from "./ChangePasswordModal";
import { api } from "../../../utils/api";
import helper from "../../../utils/helper";
import Cookies from "js-cookie";

const Settings = () => {
  const [showEdit, setShowEdit] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    dateOfBirth: "",
    profileImage: "",
  });
  const [imageError, setImageError] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  const [requestCount, setRequestCount] = useState(0);
  const requestLimit = 5;
  // Use cookies instead of localStorage
  const token = Cookies.get("token");
  
  const fetchUserData = async () => {
    try {
      const response = await api.get("/profile");
      const data = await response.json();

      if (response.ok) {
        // Store original profile image URL
        const originalProfileImage = data.Profile.profileImage || "";
        
        // Adapt the image URL to use your own domain or a proxy if needed
        let profileImageUrl = originalProfileImage;
        
        // Check if the profile image URL contains specific patterns we need to handle
        if (originalProfileImage.includes("stage.brivas.io") || 
            originalProfileImage.match(/\d+-\d+\.jpg$/)) {
          // Convert external URLs to use your backend proxy
          profileImageUrl = `/api/proxy-image?url=${encodeURIComponent(originalProfileImage)}`;
        }
        
        setUser({
          firstName: data.Profile.firstName || "",
          lastName: data.Profile.lastName || "",
          email: data.Profile.email || "",
          phoneNumber: data.Profile.phoneNumber || "",
          dateOfBirth: data.Profile.dateOfBirth || "",
          profileImage: data.Profile.profileImage || "",
        });
        
        setImageError(false);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  // Initial data fetch and fetch on refreshTrigger change
  useEffect(() => {
    if (token) {
      fetchUserData();
    }
  }, [token, refreshTrigger]);

  // Handle save in child component
  const handleSaveChanges = () => {
    // This function will be passed to EditInfo and called when save is successful
    setRefreshTrigger(prev => prev + 1);
    setShowEdit(false);
  };

  // Helper function to safely get the image URL with fallback
  const getProfileImageUrl = () => {
    if (imageError || !user.profileImage) {
      return "/images/Ellipse 21.png"; // Path to your placeholder image
    }
    
    // Special handling for problematic URLs (like the ones causing CORS issues)
    if (user.profileImage.includes("1740498964480-565940768.jpg") || 
        user.profileImage.includes("1740498609229-188551305.jpg")) {
        
      // Option 1: Return path to locally saved copy if you've saved these images locally
      // return `/images/profile-fallback.jpg`;
      
      // Option 2: If you have a proxy endpoint on your server
      return `/api/proxy-image?url=${encodeURIComponent(user.profileImage)}`;
    }
    
    return user.profileImage;
  };

  const handleImageError = () => {
    console.log("Image failed to load:", user.profileImage);
    setImageError(true);
  };

  const primaryColor = helper.getCookie("primaryColor");
  return (
    <div className="min-h-screen  shadow-lg p-4 sm:p-6">
      <div className="bg-white rounded-lg p-4 sm:p-6 shadow-sm">
        <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold">
              Personal Information
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage your personal information, including phone numbers and
              email addresses where you can be contacted.
            </p>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Button
              variant="contained"
              style={{ background: primaryColor }}
              startIcon={<PencilLine size={16} />}
              onClick={() => setShowEdit(!showEdit)}
            >
              {showEdit ? "Cancel Edit" : "Edit Info"}
            </Button>
            <Button
              variant="outlined"
              style={{color: primaryColor }}
              startIcon={<Lock size={16} />}
              onClick={() => setShowPasswordModal(true)}
            >
              Change Password
            </Button>
          </div>
        </div>

        {showEdit ? (
          <EditInfo user={user} onSaveSuccess={handleSaveChanges} />
        ) : (
          <div className="flex flex-wrap gap-6 mt-6">
            <div className="w-full sm:w-64">
              <div className="relative">
                {/* Using picture tag for better fallback handling */}
                <picture>
                  <source srcSet={getProfileImageUrl()} type="image/jpeg" />
                  <img
                    src={getProfileImageUrl()} // Use the function to get the image URL
                    alt="Profile"
                    onError={handleImageError} // Handle image loading errors
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover"
                    crossOrigin="anonymous" // Try with crossOrigin attribute
                  />
                </picture>
              </div>
              <div className="mt-4">
                <h3 className="font-medium">
                  {user.firstName} {user.lastName}
                </h3>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
             
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <label className="block text-sm text-gray-600">
                  First Name
                </label>
                <input
                  type="text"
                  value={user.firstName}
                  readOnly
                  className="w-full p-3 border rounded-lg bg-gray-50"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm text-gray-600">Last Name</label>
                <input
                  type="text"
                  value={user.lastName}
                  readOnly
                  className="w-full p-3 border rounded-lg bg-gray-50"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm text-gray-600">Contact</label>
                <input
                  type="email"
                  value={user.email}
                  readOnly
                  className="w-full p-3 border rounded-lg bg-gray-50"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm text-gray-600">Number</label>
                <input
                  type="tel"
                  value={user.phoneNumber}
                  readOnly
                  className="w-full p-3 border rounded-lg bg-gray-50"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm text-gray-600">
                  Date of Birth
                </label>
                <input
                  type="text"
                  value={user.dateOfBirth}
                  readOnly
                  className="w-full p-3 border rounded-lg bg-gray-50"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  );
};

export default Settings;