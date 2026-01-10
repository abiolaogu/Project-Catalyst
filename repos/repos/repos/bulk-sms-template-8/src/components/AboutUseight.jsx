import React, { useState } from 'react';
import helper from '../utils/helper';
const AboutUseight = () => {
  const [isTextVisible, setIsTextVisible] = useState(false);

  const toggleText = () => {
    setIsTextVisible(!isTextVisible);
  };
  const primaryColor = helper.getCookie('primaryColor');
  const aboutUs = helper.getCookie('aboutUs');
  const resellerName = helper.getCookie('resellerName');
  return (
  <>
  <div className=" bg-white">
  <h1 className=' text-center  pt-20 pb-5 text-3xl'style={{ color: `${primaryColor}`}}>About Us</h1>
  <p className='text-center mt-5 mx-28 pt-2 text-gray-500'>{aboutUs}
  {isTextVisible && (
            <span>
        We specialize in delivering fast, effective, and affordable communication services that help businesses connect with their customers in real-time.
            </span>
          )}
        </p>
        {!isTextVisible ? (
         <div className='flex justify-center items-center mt-8'>
         <button onClick={toggleText} className="text-white rounded-3xl  border-2  hover:bg-white  font-medium  text-sm px-4 py-2 text-center"style={{background:`${primaryColor}`}}>
                Read More
              </button>
      
      </div>
        ) : (
          <div className='flex justify-center items-center mt-8'>
          <button onClick={toggleText} className="text-white rounded-3xl  border-2  hover:bg-white font-medium  text-sm px-4 py-2 text-center"style={{background:`${primaryColor}`}}>
                 Hide
               </button>
       
       </div>
        )}
      </div>

  </>
  )
}

export default AboutUseight