// import React, { useState } from "react";

// const Smstext = () => {
//   const [activeTab, setActiveTab] = useState(0);
//   const tabs = ["Overview", "General Setting", "Logs and Monitoring"];

//   const handleTabClick = (index: any) => {
//     setActiveTab(index);
//   };

//   return (
//     <div className="relative shadow-sm  bg-[#FFFFFF]">
//       {/* Navbar */}
//       <ul className="flex flex-row space-x-8 text-[#282828] text-[16px] gap-5 mx-20">
//         {tabs.map((tab, index) => (
//           <li
//             key={index}
//             className={`cursor-pointer pb-2 transition-colors duration-300 ${
//               activeTab === index ? "text-blue-600" : "text-[#282828]"
//             }`}
//             onClick={() => handleTabClick(index)}
//           >
//             {tab}
//           </li>
//         ))}
//       </ul>

//       {/* Underline slider */}
//       <div
//         className="absolute bottom-0 h-0.5 bg-[#40196D] transition-all duration-300"
//         style={{
//           width: `${30 / tabs.length}%`,
//           transform: `translateX(${activeTab * 100}%)`,
//         }}
//       />

//       {/* Content for each tab */}
//       <div className="mt-1">
//         {activeTab === 0 && <div>Overview Content</div>}
//         {activeTab === 1 && <div>General Setting Content</div>}
//         {activeTab === 2 && <div>Logs and Monitoring Content</div>}
//       </div>
//     </div>
//   );
// };

// export default Smstext;
