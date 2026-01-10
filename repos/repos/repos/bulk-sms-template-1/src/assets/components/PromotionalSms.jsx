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
      {/* Promotional SMS Section */}
      <div className="bg-dsv">
        <div className="max-w-screen-xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-center">
          <div className="md:w-1/2 mt-6 md:mt-0 md:ml-8">
            <div className="ml-0 flex items-center space-x-3 md:space-x-0 rtl:space-x-reverse">
              <img
                className="h-11 w-10"
                src="images/message.png"
                alt="Message Icon"
              />
              <h1 className="text-3xl">Promotional SMS</h1>
            </div>
            <p className="text-gray-700 mt-4">
              Elevate Your Communication! Our platform delivers messages swiftly & reliably. Reach everyone when it matters most! 
              
          {isTextVisible && (
            <span>
📲 Sign up now for unbeatable rates and instant connectivity.
            </span>
          )}
        </p>
        {!isTextVisible ? (
          <button onClick={toggleText} className="text-white mt-4 font-medium rounded-lg text-sm px-5 py-2.5" style={{background: `${primaryColor}`, }}>
            Read More
          </button>
        ) : (
          <button onClick={toggleText} className="text-white mt-4 font-medium rounded-lg text-sm px-5 py-2.5" style={{background: `${primaryColor}`, }}>
            Hide
          </button>
        )}
      </div>
          <div className="md:w-1/2 md:mr-8 flex justify-center">
            <div className="w-60 h-60 rounded-full overflow-hidden">
              <img
                src="images/fire.png"
                alt="Placeholder"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      
    </>
  );
};

export default CombinedComponent;
