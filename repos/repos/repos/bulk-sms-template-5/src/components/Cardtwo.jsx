import React from 'react'
import helper from '../utils/helper'
const Cardtwo = () => {
  const primaryColor = helper.getCookie('primaryColor');
  return (

<>
<div className="flex flex-wrap justify-center mt-1 gap-4 ">
</div>
<footer className=" mt-1 pt-10">
  <div className="max-w-screen-xl mx-auto px-4 py-6">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4  shadow-2xl text-center rounded-lg bg-s gap-4">
   
      <div className="format lg:format-lg format-red p-6 m-4 "  style={{background: `${primaryColor}`}}>
        <div className="flex justify-center items-center mb-4">
          <h1 className=' text-white font-bold text-3xl'>Why Choose Logo</h1>
        </div>
        <p className="text-white">

        In today’s fast-paced world, effective communication is vital. Bulk SMS is a powerful tool for businesses, offering instant, reliable, and personalized customer reach. Here  why you should choose Bulk SMS:
        </p>
      </div>
      <div className="format lg:format-lg format-red p-4 border-2 shadow-2xl text-center rounded-lg bg-white   m-4 bg">
      <div className="flex justify-center mb-4">
      <img
        className="h-auto w-auto"
        src="images/one.png"
        alt="React Jobs"
      />
    </div>
    <h1 className="mt-2 text-2xl">Instant Delivery: </h1>
    <p className="mt-2 text-gray-400">
    Messages reach customers within seconds.
   </p>
      </div>
      <div className="format lg:format-lg format-red p-4 border-2 shadow-2xl text-center rounded-lg bg-white   m-4 bg">
      <div className="flex justify-center mb-4">
      <img
        className="h-auto w-auto"
        src="images/one.png"
        alt="React Jobs"
      />
    </div>
    <h1 className="mt-2 text-2xl">High Open Rates:</h1>
    <p className="mt-2 text-gray-400">
    SMS boasts a 98% open rate, ensuring your message is seen
    </p>
      </div>
      <div className="format lg:format-lg format-red p-4 border-2 shadow-2xl text-center rounded-lg bg-white   m-4 bg">
      <div className="flex justify-center mb-4">
      <img
        className="h-auto w-auto"
        src="images/one.png"
        alt="React Jobs"
      />
    </div>
    <h1 className="mt-2 text-2xl">Cost-Effective:</h1>
    <p className="mt-2 text-gray-400">
    Reach a large audience affordably.
    </p>
      </div>
      
     </div>
  </div>
</footer>
</>
  )
}

export default Cardtwo

