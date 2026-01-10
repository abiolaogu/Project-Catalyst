import React, { useState } from 'react';
import helper from '../../utils/helper';
const CombinedComponent = () => {
  const [isTextVisible, setIsTextVisible] = useState(false);

  const toggleText = () => {
    setIsTextVisible(!isTextVisible);
  };

  const primaryColor = helper.getCookie('primaryColor');
  return (
    <>
      {/* Transactional SMS Section */}
      <div className="max-w-screen-xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-center">
        <div className="md:w-1/2 md:mr-8 flex justify-center">
          <div className="w-60 h-60 rounded-full overflow-hidden">
            <img
              src="images/sms.png"
              alt="Placeholder"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="md:w-1/2 mt-6 md:mt-0 md:ml-8">
          <div className="flex items-center space-x-3 md:order-2 md:space-x-0 rtl:space-x-reverse">
            <img className="w-8 h-8" src="images/lock.png" alt="Lock Icon" />
            <h1 className="pl-3 text-3xl">Transactional SMS</h1>
          </div>
          <p className="text-gray-700 mt-4">
            In today's fast-paced world, timely and accurate communication is crucial. At QuickReach SMS, we specialize in providing reliable transactional SMS services that ensure your critical messages are delivered promptly and securely. 
            {isTextVisible && (
            <span>
             Whether you need to send OTPs (One-Time Passwords), order confirmations, payment alerts, or any other essential notifications, our platform is designed to meet your needs with precision.
            </span>
          )}
        </p>
        {!isTextVisible ? (
          <button onClick={toggleText} className="text-white mt-4 focus:ring-4 font-medium rounded-lg text-sm px-5 py-2.5 bg-secondary  focus:outline-none focus:ring-blue-800 " style={{background: `${primaryColor}`, }}>
            Read More
          </button>
        ) : (
          <button onClick={toggleText} className="text-white mt-4 focus:ring-4 font-medium rounded-lg text-sm px-5 py-2.5 bg-secondary focus:outline-none focus:ring-blue-800" style={{background: `${primaryColor}`, }}>
            Hide
          </button>
        )}
      </div>
      </div>


    </>
  );
};

export default CombinedComponent;
