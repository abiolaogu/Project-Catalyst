import React from 'react'

const Support = () => {
  return (
    <div className="px-4 sm:px-6">
      <div className="mt-6 sm:mt-8 bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-md sm:shadow-lg w-full max-w-[675px] mx-auto min-h-[200px] sm:h-[244px]">
        <h2 className="text-lg sm:text-xl text-gray-900 mb-3 sm:mb-4 font-semibold">
          Need assistance?
        </h2>
        <p className="text-gray-800 mb-4 sm:mb-4 mt-4 sm:mt-7 text-sm sm:text-base">
          For expert assistance with account setup, contact our dedicated Support Team.
        </p>
        <button className="text-purple-900 font-medium sm:font-semibold mt-6 sm:mt-12 text-sm sm:text-base hover:underline">
          Contact support
        </button>
      </div>
    </div>
  )
}

export default Support