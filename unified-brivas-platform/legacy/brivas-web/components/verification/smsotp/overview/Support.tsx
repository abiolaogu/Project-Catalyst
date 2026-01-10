import React from 'react'

const Support = () => {
  return (
    <div className="px-4 sm:px-6"> {/* Added horizontal padding for mobile */}
      <div className="mt-8 bg-white p-6 rounded-2xl shadow-lg w-full max-w-[675px] h-auto min-h-[200px] sm:h-[244px] mx-auto">
        <h2 className="text-lg sm:text-xl text-gray-900 mb-4 font-semibold">
          Need assistance?
        </h2>
        <p className="text-gray-800 mb-4 sm:mt-7 text-sm sm:text-base">
          For expert assistance with account setup, contact our
          dedicated Support Team.
        </p>
        <button className="text-purple-900 font-semibold mt-6 sm:mt-12 text-sm sm:text-base">
          Contact support
        </button>
      </div>
    </div>
  )
}

export default Support