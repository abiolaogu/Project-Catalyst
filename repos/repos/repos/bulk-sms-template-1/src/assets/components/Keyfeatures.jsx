import React from 'react'
import helper from '../../utils/helper'
const Keyfeatures = () => {
  const secondaryColor = helper.getCookie('secondaryColor');
  return (
<>
<div className=" mt-2 pt-2"    style={{background: `${secondaryColor}`, }}>
        <h1 className="pl-4 text-2xl mt-5 text-white">Key Features</h1>
        <div className="px-2 max-w-screen-xl text-center py-2 mt-0 mx-auto lg:py-16">
          <div className="w-auto font-sans max-w-80 p-10 m-10 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center pt-9 items-center">
              <img className="h-13 w-auto" src="images/photo.png" alt="React Jobs" />
            </div>
            <h1 className="mt-2 mx-3 text-2xl">Bulk SMS Sending</h1>
            <p className="text-sm text-gray-500">
              Easily send thousands of messages with just a few clicks.
            </p>
          </div>
          <div className="w-auto font-sans max-w-80 p-10 m-10 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center pt-3 items-center">
              <img className="h-13 w-auto" src="images/photo.png" alt="React Jobs" />
            </div>
            <h1 className="mt-2 mx-3 text-2xl">Custom Sender ID</h1>
            <p className="text-sm text-gray-500">
              Personalize your messages with a custom sender ID to enhance brand recognition.
            </p>
          </div>
          <div className="w-auto font-sans max-w-80 pb-10 pt-16 m-10 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center items-center">
              <img className="h-13 w-auto" src="images/photo.png" alt="React Jobs" />
            </div>
            <h1 className="mt-2 mx-3 text-2xl">Scheduled&nbsp;Messaging</h1>
            <p className="text-sm text-gray-500">
              Send personalized messages to your recipients to increase engagement.
            </p>
          </div>
          
        </div>
      </div>
</>
  )
}

export default Keyfeatures