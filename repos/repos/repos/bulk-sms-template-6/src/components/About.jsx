import React from 'react'

const About = () => {
  return (
   <>
   <div className=''>
   <div className="max-w-screen-xl mx-auto my-5 px-4 py-8 flex flex-col md:flex-row items-center justify-center">
        <div className="md:w-1/2 md:mr-8 flex flex-col justify-center items-center text-center md:items-start md:text-left">
        <h1 className="text-sm border-2  text-indigo-600 bg-white px-2   mt-4 mb-2">About Us</h1>
          <h1 className="text-2xl text-black font-extrabold mt-4 mb-2">LOGO Bulk SMS Services</h1>
          <h1 className="text-2xl text-black font-extrabold mb-2">Company</h1>
          <p className="text-xl w-auto text-gray-400 mb-2">
            Lorem ipsum dolor sit amet, consectetur adipisicing elit. Officiis sit illo quisquam, vitae voluptatem placeat reiciendis eum, recusandae sapiente aliquid voluptas quaerat animi veritatis qui nesciunt ratione tempora deleniti voluptatum.
          </p>
          
          
            <button
              type="button"
              className="text-white bg-indigo-600 border-2 hover:bg-white hover:text-indigo-600 rounded-md font-medium  text-sm px-4 py-2 text-center"
            >
              Read More
            </button>
          
        </div>

        <div className="md:w-1/2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="max-w-xs p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
            <div className="flex justify-start items-center">
              <img
                className="h-auto w-auto "
                src="images/ph.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">lorem</h1>
            <p className="mt-2 text-gray-400">
              Lorem ipsum dolor sit amet consectetur adipisicing eli
            </p>
          </div>
          <div className="max-w-xs p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
            <div className="flex justify-start items-center">
            <img
                className="h-auto w-auto "
                src="images/ph.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">lorem</h1>
            <p className="mt-2 text-gray-400">
              Lorem ipsum dolor sit amet consectetur adipisicing eli
            </p>
          </div>
          <div className="max-w-xs p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
            <div className="flex justify-start items-center">
            <img
                className="h-auto w-auto "
                src="images/ph.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">lorem</h1>
            <p className="mt-2 text-gray-400">
              Lorem ipsum dolor sit amet consectetur adipisicing eli
            </p>
          </div>
          <div className="max-w-xs p-4 border-2 shadow-2xl text-center rounded-lg bg-white">
            <div className="flex justify-start items-center">
            <img
                className="h-auto w-auto "
                src="images/ph.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">lorem</h1>
            <p className="mt-2 text-gray-400">
              Lorem ipsum dolor sit amet consectetur adipisicing eli
            </p>
          </div>
        </div>
      </div>
      </div>
   </>
  )
}

export default About