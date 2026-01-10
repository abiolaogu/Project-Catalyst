import React from 'react'
import { Link } from "react-router-dom";
import helper from '../utils/helper';
const SectionOne = () => {
  const primaryColor = helper.getCookie('primaryColor');
    const resellerName = helper.getCookie('resellerName');
  return (
    <>
      <div className="flex justify-center">
        <img className="h-auto w-auto" src="images/us.png" alt="React Jobs" />
      </div>
      <div className="mx-auto px-1 py-1 flex flex-col md:flex-row items-center justify-center">
        <div className="md:w-1/2 md:mr-2 flex flex-col justify-center items-center text-center md:items-start md:text-left">
          <h1 className="text-2xl text-black font-extrabold ml-4 mb-1">{`${resellerName} Bulk SMS Services`}</h1>
          <h1 className="text-2xl text-black font-extrabold ml-4 mb-1">Company</h1>
          <p className="text-1xl ml-4 w-auto text-gray-400 mb-1">In today's fast-paced digital world, effective communication is the key to success. Whether you're running a small business or a large enterprise, our Bulk SMS service provides a reliable, efficient, and cost-effective solution to reach your customers instantly.</p>
          <Link to='/SignUp'>
            <button
              type="button"
              className="text-white ml-4  border-2 hover:bg-white  font-medium rounded-3xl text-sm px-3 py-1 text-center" style={{background: `${primaryColor}`}}
            >
              Sign up & Start
            </button>
          </Link>
        </div>
        <div className="md:w-1/2 md:ml-2 flex justify-center">
          <div className="w-auto h-auto rounded-full overflow-hidden">
            <img
              src="images/Earth.png"
              alt="Placeholder"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </>
  )
}

export default SectionOne