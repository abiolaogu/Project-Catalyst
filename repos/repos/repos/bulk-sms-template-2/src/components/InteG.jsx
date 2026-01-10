import React from 'react'
import { Link } from "react-router-dom";
import helper from '../utils/helper';
const InteG = () => {
  const primaryColor = helper.getCookie('primaryColor');
  const resellerName = helper.getCookie('resellerName');
  return (
<>
<div className="max-w-screen-xl mx-auto my-12 px-4 py-8 flex flex-col md:flex-row items-center justify-center">
            <div className="md:w-1/2 md:mr-8 flex flex-col justify-center items-center text-center md:items-start md:text-left">
                <h1 className="   text-black font-extrabold mt-4 ml-10 mb-2">{`${resellerName} Bulk SMS Services`}</h1>
                <h1 className="   text-black font-extrabold ml-10 mb-2">Company</h1>
                <p className="text-1xl ml-10  w-auto text-gray-400 mb-2">{`Welcome to ${resellerName}, your go-to solution for reliable, efficient, and cost-effective bulk SMS services. Whether you’re looking to enhance your marketing efforts, improve customer engagement, or simply keep your audience informed,  ${resellerName} has you covered.`}
                </p>
                
                <Link to='/SignUp'><button
              type="button"
              className="text-white  ml-10 border-2 font-medium rounded-3xl text-sm px-4 py-2 text-center mr-3"    style={{ background: `${primaryColor}`   }}
            >
              Sign up & Start
            </button>
            </Link>
            </div>
    
            <div className="md:w-1/2 md:ml-8 flex justify-center">
                <div className="w-auto h-auto rounded-full overflow-hidden">
                    <img
                        src="images/worlds.png"
                        alt="Placeholder"
                        className="w-full h-full object-cover"
                    />
                </div>
            </div>
        </div>
</>
  )
}

export default InteG