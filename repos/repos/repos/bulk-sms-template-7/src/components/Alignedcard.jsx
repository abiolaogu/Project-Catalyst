import React from 'react';
import helper from '../utils/helper';
const Alignedcard = () => {
  const resellerName = helper.getCookie('resellerName');
  return (
    <>
      <footer className="mt-6 bg-blue-50">
        <div className="flex justify-center pt-20 items-center mb-4">
          <img
            className="h-13 w-a11 mb-5"
            src="images/frame.png"
            alt="React Jobs"
          />
        </div>
        <div className="max-w-screen-xl mx-auto px-4 py-6">
          <div className="flex flex-wrap gap-4 justify-center">
            <div
              className="flex flex-col items-center justify-center p-6 bg-indigo-600 text-white shadow-2xl"
              style={{
                backgroundImage: "url('images/tv.png')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                height: '300px',
                width: '300px',
              }}
            >
              {/* Add your content here */}
            </div>

            <div
              className="flex items-center justify-center p-6"
              style={{ height: '300px', width: '300px' }}
            >
              <div className="w-full">
                <div className="py-16">
                  <h1 className="text-3xl pt-7 font-bold">Bulk SmS</h1>
                  <p className="text-gray-400">
                 {` Welcome to ${resellerName}, your trusted partner in reliable and efficient Bulk SMS solutions. We specialize in delivering fast, effective, and affordable communication services that help businesses connect with their customers in real-time.`}
                  </p>
                </div>
              </div>
            </div>
            <div
              className="flex items-center justify-center p-6"
              style={{ height: '300px', width: '300px' }}
            >
              <div className="w-full">
                <div className="py-16">
                  <img
                    className="h-13 w-11 mb-5"
                    src="images/tick.png"
                    alt="React Jobs"
                  />
                  <img
                    className="h-13 w-11 mb-5"
                    src="images/tick.png"
                    alt="React Jobs"
                  />
                  <img
                    className="h-13 w-11 mb-5"
                    src="images/tick.png"
                    alt="React Jobs"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Alignedcard;