import React from "react";
import { Skeleton } from "@mui/material";

const DashboardLoadingSkeleton = () => {
  return (
    <div className="fixed inset-0 bg-gray-100 flex flex-col md:flex-row">
      {/* Sidebar Skeleton - Full width on mobile, fixed width on larger screens */}
      <div className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r p-4 space-y-4">
        <div className="flex items-center space-x-3 mb-4 md:mb-8">
          <Skeleton
            animation="wave"
            variant="circular"
            width={40}
            height={40}
            sx={{ flexShrink: 0 }}
          />
          <Skeleton animation="wave" variant="text" width="60%" height={30} />
        </div>
        
        {/* Horizontal scrollable menu on mobile, vertical on desktop */}
        <div className="flex md:hidden overflow-x-auto pb-2 space-x-4">
          {[1, 2, 3, 4, 5].map((item) => (
            <Skeleton
              key={item}
              animation="wave"
              variant="rectangular"
              width={100}
              height={40}
              className="rounded-lg flex-shrink-0"
            />
          ))}
        </div>
        
        <div className="hidden md:block space-y-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
            <Skeleton
              key={item}
              animation="wave"
              variant="rectangular"
              width="100%"
              height={40}
              className="rounded-lg"
            />
          ))}
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="flex-grow p-4 md:p-6 overflow-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-4 md:mb-6">
          <Skeleton animation="wave" variant="text" width="50%" md-width="30%" height={40} />
          <div className="flex space-x-2 md:space-x-4">
            <Skeleton
              animation="wave"
              variant="circular"
              width={36}
              height={36}
              sx={{ display: { xs: 'none', sm: 'block' } }}
            />
            <Skeleton
              animation="wave"
              variant="circular"
              width={36}
              height={36}
            />
          </div>
        </div>
        
        {/* Main Content Grid - 1 column on mobile, 3 on larger screens */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {[1, 2, 3].map((card) => (
            <Skeleton
              key={card}
              animation="wave"
              variant="rectangular"
              height={150}
              className="rounded-lg"
            />
          ))}
        </div>
        
        {/* Detail Section */}
        <div className="mt-6 md:mt-14">
          <Skeleton
            animation="wave"
            variant="text"
            width="40%"
            height={24}
            className="mb-2 md:mb-4"
          />
          <div className="mt-4 md:mt-12">
            <Skeleton
              animation="wave"
              variant="rectangular"
              width="100%"
              height={200}
              className="rounded-lg"
            />
          </div>
          <div className="mt-4 md:mt-7">
            <Skeleton
              animation="wave"
              variant="rectangular"
              width="100%"
              height={200}
              className="rounded-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLoadingSkeleton;