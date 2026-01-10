import React, { useState } from 'react';
import helper from '../utils/helper';
const About = () => {
  const [isTextVisible, setIsTextVisible] = useState(false);
 const toggleText = () => {
    setIsTextVisible(!isTextVisible);
  };
  const primaryColor = helper.getCookie('primaryColor');
  const resellerName = helper.getCookie('resellerName');
  return (
   <>
   <div className=''>
   <div className="max-w-screen-xl mx-auto my-5 px-4 py-8 flex flex-col md:flex-row items-center justify-center">
        <div className="md:w-1/2 md:mr-8 flex flex-col justify-center items-center text-center md:items-start md:text-left pb-4">
        <h1 className="text-sm border-2  text-primary bg-white px-2   mt-4 mb-2">About Us</h1>
          <h1 className="text-2xl text-black font-extrabold mt-4 mb-2">{  `${resellerName} Bulk SMS Services `}</h1>
          <h1 className="text-2xl text-black font-extrabold mb-2">Company</h1>
          <p className="text-xl w-auto text-gray-400 mb-2">
         {` Welcome to ${resellerName}, where innovation meets reliability. We are a dynamic team of passionate professionals dedicated to helping businesses connect with their customers in the most efficient and effective way possible.`}
          {isTextVisible && (
            <span>
            nothing here
            </span>
          )}
        </p>
        {!isTextVisible ? (
          <button onClick={toggleText} className="text-white  border-2  rounded-md font-medium  text-sm px-4 py-2 text-center"style={{background: `${primaryColor}`}}>
            Read More
          </button>
        ) : (
          <button onClick={toggleText} className="text-white  border-2  rounded-md font-medium  text-sm px-4 py-2 text-center"style={{background: `${primaryColor}`}}>
            Hide
          </button>
        )}
      </div>
        
        <div className="md:w-1/2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="max-w-xs p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
            <div className="flex justify-start items-center">
              <img
                className="h-auto w-auto "
                src="images/ph.png"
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
                src="images/ph.png"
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
                src="images/ph.png"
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
                src="images/ph.png"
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
      </div>
   </>
  )
}

export default About