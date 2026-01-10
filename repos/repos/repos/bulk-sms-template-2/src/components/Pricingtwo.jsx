import React, { useEffect } from 'react';
import helper from '../utils/helper';

const Pricing = (props) => {
  useEffect(() => {
    // Scroll to the top when the component mounts
    window.scrollTo(0, 0);
  }, []);
  const primaryColor = helper.getCookie('primaryColor');
  const secondaryColor = helper.getCookie('secondaryColor');
  return (
    <>
 

      <div className="flex   pt-20 justify-center">
      <div className=" mt-16 p-4 text-center">
          <span className="text-4xl font-extrabold">Best Rates Around </span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-6 py-2">
       
      <div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 font-sans max-w-sm inline-block format lg:format-lg format-red px-0 py-0 mx-4 my-4  shadow-2xl text-center rounded-lg "style={{background: `${primaryColor}`, }}>
          <p className="my-0 mt-0 pt-7 rounded-t-xl  border-4 font-thin pb-0 pl-4 pr-4 text-white" style={{background: `${primaryColor}`, border:`${primaryColor}`}}>
            Masking SMS
          </p>
          <p className="my-0 text-white mb-4 text-3xl "style={{background: `${primaryColor}`}}>0.33/SMS</p>
          <p className="bg-gray-100 font-medium pt-4 pb-3">validity: 06 Month</p>
          <p className="bg-gray-50 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <p className="bg-gray-100 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <p className="bg-slate-50 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <p className="bg-gray-100 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <div className="bg-gray-50 px-6 py-2 border-4 border-gray-50 rounded-b-xl pb-3">
            <a href="/">
              <button
                type="button"
                className=" border-2  hover:text-white  focus:ring-4 focus:outline-none  font-medium rounded-3xl text-sm px-5 py-2 text-center"
                style={{color: `${primaryColor}`, border:  `2px solid${secondaryColor}` }}
                
              >
                Try Now
              </button>
            </a>
          </div>
        </div>
        <div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 font-sans max-w-sm inline-block format lg:format-lg format-red px-0 py-0 mx-4 my-4  shadow-2xl text-center rounded-lg "style={{background: `${primaryColor}`, }}>
          <p className="my-0 mt-0 pt-7 rounded-t-xl  border-4 font-thin pb-0 pl-4 pr-4 text-white" style={{background: `${primaryColor}`, border:`${primaryColor}`}}>
            Masking SMS
          </p>
          <p className="my-0 text-white mb-4 text-3xl "style={{background: `${primaryColor}`}}>0.33/SMS</p>
          <p className="bg-gray-100 font-medium pt-4 pb-3">validity: 06 Month</p>
          <p className="bg-gray-50 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <p className="bg-gray-100 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <p className="bg-slate-50 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <p className="bg-gray-100 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <div className="bg-gray-50 px-6 py-2 border-4 border-gray-50 rounded-b-xl pb-3">
            <a href="/">
              <button
                type="button"
                className=" border-2  hover:text-white  focus:ring-4 focus:outline-none  font-medium rounded-3xl text-sm px-5 py-2 text-center"
                style={{color: `${primaryColor}`, border:  `2px solid${secondaryColor}` }}
                
              >
                Try Now
              </button>
            </a>
          </div>
        </div>

        
        <div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 font-sans max-w-sm inline-block format lg:format-lg format-red px-0 py-0 mx-4 my-4  shadow-2xl text-center rounded-lg "style={{background: `${primaryColor}`, }}>
          <p className="my-0 mt-0 pt-7 rounded-t-xl  border-4 font-thin pb-0 pl-4 pr-4 text-white" style={{background: `${primaryColor}`, border:`${primaryColor}`}}>
            Masking SMS
          </p>
          <p className="my-0 text-white mb-4 text-3xl "style={{background: `${primaryColor}`}}>0.33/SMS</p>
          <p className="bg-gray-100 font-medium pt-4 pb-3">validity: 06 Month</p>
          <p className="bg-gray-50 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <p className="bg-gray-100 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <p className="bg-slate-50 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <p className="bg-gray-100 px-6 py-2 font-medium pb-3">validity: 06 Month</p>
          <div className="bg-gray-50 px-6 py-2 border-4 border-gray-50 rounded-b-xl pb-3">
            <a href="/">
              <button
                type="button"
                className=" border-2  hover:text-white  focus:ring-4 focus:outline-none  font-medium rounded-3xl text-sm px-5 py-2 text-center"
                style={{color: `${primaryColor}`, border:  `2px solid${secondaryColor}` }}
                
              >
                Try Now
              </button>
            </a>
          </div>
        </div>
      </div>

 
  
    </>
  );
};

export default Pricing;