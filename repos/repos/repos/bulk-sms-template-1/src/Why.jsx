import React from 'react';
import helper from './utils/helper';
const Why = () => {
  const resellerName = helper.getCookie('resellerName');
  return (
    <>
      <div className="flex justify-center">
        <div className="border-accent border-dashed border-4 mt-4 p-4">
          <span className="text-xl font-bold">{`Why Choose  ${resellerName} ?`}</span>
        </div>
      </div>
      <div className="px-1 max-w-screen-xl text-center py-2  mx-auto lg:">
        <div className="w-auto font-sans max-w-80 pb-6 pt-6 px-6  rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center items-center">
            <img className="h-13 w-auto" src="images/photo.png" alt="React Jobs" />
          </div>
          <h1 className="mt-2 mx-3 text-2xl">Reliable&nbsp;&&nbsp;Fast&nbsp;Delivery:</h1>
          <p className="text-sm text-gray-500">
            Our platform delivers your messages swiftly, reliably, reaching your audience when needed.
          </p>
        </div>
        <div className="w-auto font-sans max-w-80 p-6 m-6 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center pt-3 items-center">
            <img className="h-13 w-auto" src="images/photo.png" alt="React Jobs" />
          </div>
          <h1 className="mt-2 mx-3 text-2xl">Competitive&nbsp;Pricing:</h1>
          <p className="text-sm text-gray-500">
            Enjoy the best rates in the market, helping you maximize your profits.
          </p>
        </div>
        <div className="w-auto font-sans max-w-80 pb-6  m-6 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center items-center">
            <img className="h-13 w-auto" src="images/photo.png" alt="React Jobs" />
          </div>
          <h1 className="mt-2 mx-3 text-2xl">User-Friendly Interface:</h1>
          <p className="text-sm text-gray-500">
            Manage your SMS campaigns effortlessly with our intuitive dashboard.
          </p>
        </div>
        <div className="w-auto font-sans max-w-80 pb-6  m-6 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center items-center">
            <img className="h-13 w-auto" src="images/photo.png" alt="React Jobs" />
          </div>
          <h1 className="mt-2 mx-3 text-2xl">Comprehensive Analytics:</h1>
          <p className="text-sm text-gray-500">
            Track your campaign performance with detailed reports and analytics.
          </p>
        </div>
        <div className="w-auto font-sans max-w-80 pb-6  m-6 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
          <div className="flex justify-center items-center">
            <img className="h-13 w-auto" src="images/photo.png" alt="React Jobs" />
          </div>
          <h1 className="mt-2 mx-3 text-2xl">24/7 Customer Support:</h1>
          <p className="text-sm text-gray-500">
            Our dedicated support team is always available to assist you.
          </p>
        </div>
      </div>
     
    </>
  );
};

export default Why;