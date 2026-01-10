import React from 'react'
import { Link } from "react-router-dom";
import helper from '../utils/helper';
const Contentone = () => {
  const aboutUs = helper.getCookie('aboutUs');
 const  resellerName = helper.getCookie('resellerName');
  return (
  <>
  <div className=" flex justify-center pt-20  mt-10">
            <div className="w-auto h-auto  overflow-hidden">
               
                 <img src="images/aout.png" alt="About Us" />
            </div>
        </div>
  <div className="max-w-screen-xl mx-auto my-5 px-4 py-8 flex flex-col md:flex-row items-center justify-center">
        <div className="md:w-1/2 md:mr-8 flex flex-col justify-center items-center text-center md:items-start md:text-left">

          <h1 className="text-2xl text-black font-extrabold mt-4 mb-2">{`${resellerName} Bulk SMS Services`}</h1>
          <h1 className="text-2xl text-black font-extrabold mb-2">Company</h1>
          <p className="text-xl w-auto text-gray-400 mb-2">
   {aboutUs}
          </p>
          
         
    <Link to='/SignUp'
          type="button"
          className="text-white  ml-10 bg-red-600 border-2  hover:bg-blue-800  font-medium rounded-3xl text-sm px-4 py-2 text-center mr-3" 
        >
          Sign up & Start
        </Link>
         
        </div>

        <div className="md:w-1/2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="max-w-xs  p-4">
            <div className="flex justify-center items-center">
              <img
                className="h-auto w-auto "
                src="images/goodone.png"
                alt="React Jobs"
              />
            </div>
            
          </div>
          <div className="max-w-xs  p-4">
            <div className="flex justify-center items-center">
              <img
                className="h-auto w-auto "
                src="images/goodone.png"
                alt="React Jobs"
              />
            </div>
            
          </div>
          <div className="max-w-xs p-4">
            <div className="flex justify-center items-center">
              <img
                className="h-auto w-auto "
                src="images/goodone.png"
                alt="React Jobs"
              />
            </div>
            
          </div>
          <div className="max-w-xs p-4">
            <div className="flex justify-center items-center">
              <img
                className="h-auto w-auto "
                src="images/goodone.png"
                alt="React Jobs"
              />
            </div>
            
          </div>
        </div>
      </div>
  </>
  )
}

export default Contentone