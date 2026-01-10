import React from 'react';
import { Link } from "react-router-dom";

const Feature = () => {
  return (
    <>
      <div className='bg-white'>
        <div className="flex justify-center">
          <div className="mt-6 pt-10 p-2">
            <span className="text-4xl font-extrabold">Key Features</span>
          </div>
        </div>
        
        <div className="flex justify-center">
          <div className="w-auto h-auto rounded-full overflow-hidden">
            <img src="images/fran.png" alt="Placeholder" />
          </div>
        </div>
        
        <div className="px-2 max-w-screen-xl text-center py-1 mt-0 mx-auto lg:py-8">
          <div className="w-auto font-sans max-w-80 pb-6 pt-8 px-6 mx-4 my-2 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center items-center">
              <img className="h-10 w-auto" src="images/yellow.png" alt="Icon" />
            </div>
            <h1 className="mt-1 mx-3 text-2xl">Bulk SMS Sending:</h1>
            <p className="text-sm text-gray-500">
              Our platform delivers your messages swiftly, reliably, reaching your audience when needed.
            </p>
          </div>
          
          <div className="w-auto font-sans max-w-80 p-6 m-4 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center pt-2 items-center">
              <img className="h-10 w-auto" src="images/yellow.png" alt="Icon" />
            </div>
            <h1 className="mt-1 mx-3 text-2xl">Custom&nbsp;Sender&nbsp;ID:</h1>
            <p className="text-sm text-gray-500">
              Personalize your messages with a custom sender ID to enhance brand recognition.
            </p>
          </div>
          
          <div className="w-auto font-sans max-w-80 pb-6 pt-8 m-4 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center items-center">
              <img className="h-10 w-auto" src="images/yellow.png" alt="Icon" />
            </div>
            <h1 className="mt-1 mx-3 text-2xl">Scheduled Messaging:</h1>
            <p className="text-sm text-gray-500">
              Plan your campaigns in advance with our scheduled messaging feature.
            </p>
          </div>
          
          <div className="w-auto font-sans max-w-80 pb-6 pt-8 m-4 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center items-center">
              <img className="h-10 w-auto" src="images/yellow.png" alt="Icon" />
            </div>
            <h1 className="mt-1 mx-3 text-2xl">Personalized Messaging:</h1>
            <p className="text-sm text-gray-500">
              Send personalized messages to your recipients to increase engagement.
            </p>
          </div>
          
          <div className="w-auto font-sans max-w-80 pb-6 pt-8 m-4 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center items-center">
              <img className="h-10 w-auto" src="images/yellow.png" alt="Icon" />
            </div>
            <h1 className="mt-1 mx-3 text-2xl">High Delivery Speed:</h1>
            <p className="text-sm text-gray-500">
              Ensure rapid delivery of messages, with the capability to handle large volumes within seconds.
            </p>
          </div>
          
          <div className="w-auto font-sans max-w-80 pb-6 pt-8 m-4 rounded-lg bg-white inline-block border-2 border-transparent shadow-2xl text-center">
            <div className="flex justify-center items-center">
              <img className="h-10 w-auto" src="images/yellow.png" alt="Icon" />
            </div>
            <h1 className="mt-1 mx-3 text-2xl">Mass Messaging:</h1>
            <p className="text-sm text-gray-500">
              Send thousands or even millions of messages to a large audience with a single click.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Feature;