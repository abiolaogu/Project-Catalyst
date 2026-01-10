import { FC, useState } from "react";
import Image from "next/image";
import profileimg from "@/components/assests/stephen.svg"; // Adjusted path
import ServiceButton from "@/components/account/Account/ServiceButton";
import { useUserStore } from "@/store/userStore";

const ProfileCard: FC = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { authData } = useUserStore();

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <div
      className="flex flex-row items-center p-6 bg-white rounded-lg shadow-md px-8 relative h-[273px] w-full "
      
    >
      {/* Left Section */}
      <div className="flex flex-col items-center">
        {/* Image Container */}
        <div className="w-24 h-24 rounded-full overflow-hidden">
          <Image src={profileimg} alt="Profile Image" width={96} height={96} />
        </div>
        {/* Upload Button */}
        <div className="mt-3 ">
        <button 
          className="flex justify-center items-center px-4 py-2 bg-purple-950 text-white text-sm font-medium rounded-md w-[150px] h-[28px]"
        >
          Upload Photo
        </button>



        </div>
      </div>

      {/* Right Section */}
      <div className="ml-6 flex flex-col justify-center">
        {/* Header */}
        <h2 className="text-[28px] font-semibold text-purple-900 mt-5">{authData?.first_name} <span>{authData?.last_name}</span></h2>
        {/* Paragraph */}
        <p className="text-[12px] text-gray-400">Last seen 21/10/2024</p>
        {/* Buttons */}
        <div className="mt-7 flex items-center">
          <div style={{ display: "flex", gap: "16px", }}>
            {/* <ServiceButton
              placeholder="Active"
              backgroundColor="#118959"
              textColor="white"
              width={116}
              height={28}
            /> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
