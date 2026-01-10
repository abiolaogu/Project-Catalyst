import React from 'react'
import { Link } from "react-router-dom";
import helper from "../utils/helper";
const Serviceseight = () => {
  const resellerName = helper.getCookie('resellerName');
  return (
<>
<div className="max-w-screen-xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-center">
        <div className="md:w-1/2 md:mr-8  pt-8 flex justify-center">
          <div className="w-72 h-80 overflow-hidden">
            <img
              src="images/Frame 102.png"
              alt="Placeholder"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

    
        <div className="md:w-1/2 mt-6 md:mt-0 md:ml-8">

          
            <h1 className="text-3xl">{`${resellerName} Bulk SmS Services`}</h1>
            <h1 className="text-3xl">Company</h1>
   
          <p className="text-gray-700 mt-4">
          In today's fast-paced digital world, effective communication is the key to success. Whether you’re running a small business or a large enterprise, our Bulk SMS service provides a reliable, efficient, and cost-effective solution to reach your customers instantly.
          </p>
          <Link to='/signup'>
            <button
              type="button"
              className="text-white mt-4 focus:ring-4 font-medium rounded-3xl  text-sm px-7 py-2.5 bg-red-700 hover:bg-white  0 hover:text-primary focus:outline-none ">
            
              Sign Up & Start
            </button>
      </Link>
        </div>
      </div>
</>
  )
}

export default Serviceseight