import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import helper from '../utils/helper';
const Cardcomp = () => {
  const [isTextVisible, setIsTextVisible] = useState(false);

  const toggleText = () => {
    setIsTextVisible(!isTextVisible);
  };
  const aboutUs = helper.getCookie('aboutUs');
  const primaryColor = helper.getCookie('primaryColor');
  const resellerName = helper.getCookie('resellerName');
  return (
    <>
      <div className="max-w-screen-xl mx-auto my-5 px-4 py-8 flex flex-col md:flex-row items-center justify-center">
        <div className="md:w-1/2 md:mr-8 flex flex-col justify-center items-center text-center md:items-start md:text-left">
        <h1 className="text-sm border-2   bg-white px-2  mt-4 mb-2"style={{ color: `${primaryColor}`, border:`2px solid${primaryColor}` }}>About Us</h1>
          <h1 className="text-2xl text-black font-extrabold mt-4 mb-2">{ `${resellerName} Bulk SMS Services`}</h1>
          <h1 className="text-2xl text-black font-extrabold mb-2">Company</h1>
          <p className="text-xl w-auto text-gray-400 mb-2">
          {aboutUs}

          {isTextVisible && (
            <span>
             Whether you need to send OTPs (One-Time Passwords), order confirmations, payment alerts, or any other essential notifications, our platform is designed to meet your needs with precision.
            </span>
          )}
        </p>
        {!isTextVisible ? (
          <button onClick={toggleText} className="text-white mt-4 mb-4 focus:ring-4 font-medium rounded-lg text-sm px-5 py-2.5 hover:bg-blue-700 focus:outline-none focus:ring-blue-800"style={{ backgroundColor: `${primaryColor}` }}>
            Read More
          </button>
        ) : (
          <button onClick={toggleText} className="text-white mt-4 mb-4 focus:ring-4 font-medium rounded-lg text-sm px-5 py-2.5 hover:bg-blue-700 focus:outline-none focus:ring-blue-800"style={{ backgroundColor: `${primaryColor}` }}>
            Hide
          </button>
        )}
      </div>

        <div className="md:w-1/2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="max-w-xs p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
            <div className="flex justify-start items-center">
              <img
                className="h-auto w-auto "
                src="images/thin.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">Professional & Concise
            </h1>
            <p className="mt-2 text-gray-400">
            Fast, reliable, affordable Bulk SMS with APIs and analytics for businesses.
            </p>
          </div>
          <div className="max-w-xs p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
            <div className="flex justify-start items-center">
            <img
                className="h-auto w-auto "
                src="images/thin.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">Engaging & Customer-Focused</h1>
            <p className="mt-2 text-gray-400">
            Easy-to-use SMS platform for instant, secure messaging and global engagement.
            </p>
          </div>
          <div className="max-w-xs p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
            <div className="flex justify-start items-center">
            <img
                className="h-auto w-auto "
                src="images/thin.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl"> Tech-Savvy & API-Focused</h1>
            <p className="mt-2 text-gray-400">
            API-driven SMS with instant delivery, scalability, and analytics for tech-focused businesses.
            </p>
          </div>
          <div className="max-w-xs p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
            <div className="flex justify-start items-center">
            <img
                className="h-auto w-auto "
                src="images/thin.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">Warm & Trustworthy</h1>
            <p className="mt-2 text-gray-400">
            Reliable, user-friendly SMS for instant messaging, global reach, and affordability.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Cardcomp;
