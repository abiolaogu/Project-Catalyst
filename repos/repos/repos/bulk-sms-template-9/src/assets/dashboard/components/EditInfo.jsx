import React, { useState, useEffect } from "react";
import { api } from "../../../utils/api";
import helper from "../../../utils/helper";
import Cookies from "js-cookie";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const EditInfo = ({ user: initialUser, onSaveSuccess }) => {
  const [user, setUser] = useState({
    firstName: initialUser.firstName || "",
    lastName: initialUser.lastName || "",
    email: initialUser.email || "",
    phoneNumber: initialUser.phoneNumber || "",
    dateOfBirth: initialUser.dateOfBirth || "",
    profileImage: initialUser.profileImage || "/images/profile",
  });

  const [selectedFile, setSelectedFile] = useState(null);

  // Update user state when props change
  useEffect(() => {
    setUser({
      firstName: initialUser.firstName || "",
      lastName: initialUser.lastName || "",
      email: initialUser.email || "",
      phoneNumber: initialUser.phoneNumber || "",
      dateOfBirth: initialUser.dateOfBirth || "",
      profileImage: initialUser.profileImage || "/images/Ellipse 21.png",
    });
  }, [initialUser]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUser({
      ...user,
      [name]: value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUser({
        ...user,
        profileImage: URL.createObjectURL(file),
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("firstName", user.firstName);
    formData.append("lastName", user.lastName);
    formData.append("phoneNumber", user.phoneNumber);
    formData.append("dateOfBirth", user.dateOfBirth);
    if (selectedFile) {
      formData.append("profileImage", selectedFile);
    }

    try {
      const response = await api.put("/profile/edit", formData, {
        rawBody: true,
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(data.message || "Profile updated successfully");
        // Call the parent component's onSaveSuccess callback
        if (onSaveSuccess) {
          onSaveSuccess();
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(error.message || "Failed to update profile");
    }
  };

  const primaryColor = helper.getCookie("primaryColor");

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <ToastContainer />
      <div className="flex flex-col sm:flex-row gap-6">
        <div className="w-full sm:w-1/3 lg:w-1/4">
          <div className="relative">
            <picture>
              <source srcSet={user.profileImage} type="image/jpeg" />
              <img
                src={user.profileImage}
                alt="Profile"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover"
                crossOrigin="anonymous"
              />
            </picture>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
        </div>
        <div className="w-full sm:w-2/3 lg:w-3/4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm text-gray-600">First Name</label>
              <input
                type="text"
                name="firstName"
                value={user.firstName}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-lg bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm text-gray-600">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={user.lastName}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-lg bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm text-gray-600">Email</label>
              <input
                type="email"
                name="email"
                value={user.email}
                disabled
                onChange={handleInputChange}
                className="w-full p-3 border rounded-lg bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm text-gray-600">Number</label>
              <input
                type="tel"
                name="phoneNumber"
                value={user.phoneNumber}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-lg bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm text-gray-600">Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={user.dateOfBirth}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-lg bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleSubmit}
                className="flex items-center gap-2 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm"
                style={{ background: `${primaryColor}` }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditInfo;