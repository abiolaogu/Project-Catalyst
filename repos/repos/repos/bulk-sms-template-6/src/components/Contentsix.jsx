import React from 'react';
import { Link } from "react-router-dom";
import helper from '../utils/helper';
const Contentsix = () => {
  const primaryColor = helper.getCookie('primaryColor');
  const secondaryColor = helper.getCookie('secondaryColor');
  const introText = helper.getCookie('introText');
  const aboutUs = helper.getCookie('aboutUs');
  return (
    <>
      <div className="bg-primary flex justify-center items-center ">
        <div className="max-w-screen-xl  mt-12 w-full flex flex-col md:flex-row">
          {/* Left Section */}
          <div className="md:w-1/2 flex flex-col justify-center p-8 "style={{background:`${primaryColor}`}}>
            <h1 className="text-4xl text-white font-bold   mb-6 pt-11 leading-relaxed">{introText}</h1>
            <div className="border-l-2 border-secondary mb-5  pl-7">
            <p className="text-white  mb-7 ">{aboutUs}
            </p>
            </div>
            <Link to='/SignUp'>
              <button
                type="button"
                className="text-white bg-secondary hover:bg-pink-600 font-medium rounded-full text-sm px-6 py-3"
              >
                Get Started
              </button>
            </Link>
          </div>

          {/* Right Section */}
          <div className="md:w-1/2">
            <img
              src="images/h.png"
              alt="Team working on laptops"
              className="w-max h-full object-cover"
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Contentsix;
