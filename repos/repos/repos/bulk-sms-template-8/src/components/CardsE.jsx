import React from 'react'
import helper from '../utils/helper'
import { Link } from 'react-router-dom';
const CardsE = () => {
  const primaryColor = helper.getCookie('primaryColor');
  return (
<>
<div className="bg-sky-50">
<h1 className=" text-center text-3xl pt-20  font-extrabold"style={{ color: `${primaryColor}`}}>Services</h1>
<div className="px-2 max-w-screen-xl text-center py-2 mt-0 mx-auto lg:py-16">
          <div className="w-auto font-sans max-w-80 pb-10 pt-12 px-13 mx-10 my-4 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center items-center">
              <img
                class="h-13 w-a12   "
                src="images/Group 24.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 mx-3 text-2xl  ">Reliable&nbsp;&&nbsp;Fast&nbsp;Delivery:</h1>
            <p className="text-sm text-gray-500 ">
            Our platform delivers your messages swiftly, reliably, reaching your audience when needed.

            </p>
          </div>
          <div className="w-auto font-sans max-w-80  pb-10 pt-12 m-10 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center items-center">
              <img
                class="h-13 w-a12   "
                src="images/Group 24.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 mx-3  text-2xl  ">Competitive&nbsp;Pricing:</h1>
            <p className="text-sm text-gray-500">
            Enjoy the best rates in the market, helping you maximize your profits.

            </p>
          </div>
          <div className="w-auto font-sans max-w-80 pb-10 pt-12 m-10 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center items-center">
              <img
                class="h-13 w-a12   "
                src="images/Group 24.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 mx-3  text-2xl  ">User-Friendly Interface:</h1>
            <p className="text-sm text-gray-500">
            Manage your SMS campaigns effortlessly with our intuitive dashboard.
            </p>
          </div>
          <div className="w-auto font-sans max-w-80 pb-10 pt-20 m-10 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center items-center">
              <img
                class="h-13 w-a12   "
                src="images/Group 24.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 mx-3   text-2xl ">Comprehensive Analytics:</h1>
            <p className="text-sm text-gray-500">
            Track your campaign performance with detailed reports and analytics.

            </p>
          </div>
          <div className="w-auto font-sans max-w-80 pb-10 pt-16 m-10 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center items-center">
              <img
                class="h-13 w-a12   "
                src="images/Group 24.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 mx-3   text-2xl ">Immediate Delivery:</h1>
            <p className="text-sm text-gray-500">
            SMS messages are delivered almost instantly, making it an effective channel for time-sensitive information.

            </p>
          </div>
            <div className="w-auto font-sans max-w-80 pb-10 pt-16 m-10 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center items-center">
              <img
                class="h-13 w-a12   "
                src="images/Group 24.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 mx-3   text-2xl ">High Engagement</h1>
            <p className="text-sm text-gray-500">
            SMS typically garners higher engagement rates compared to email and other forms of digital marketing.

            </p>
          </div>
         </div>
        </div>
        
</>
  )
}

export default CardsE