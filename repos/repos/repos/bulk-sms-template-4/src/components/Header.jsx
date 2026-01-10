import React from 'react'
import { Link } from "react-router-dom";
import helper from '../utils/helper';
const Header = () => {
  const primaryColor = helper.getCookie('primaryColor');
  const resellerName = helper.getCookie('resellerName');
  const secondaryColor = helper.getCookie('secondaryColor');
  return (
 <>
 <div className="max-w-screen-xl mx-auto my-12 px-4 py-8 flex flex-col md:flex-row items-center justify-center" style={{ background: `${primaryColor}`}}>
        <div className="md:w-1/2 md:mr-8 flex flex-col justify-center items-center text-center md:items-start md:text-left">
        <h1 className="text-4xl ml-10 pt-5 font-extrabold mt-6 text-white mb-4">
      Welcome
    </h1>
            <h1 className="text-2xl  text-white font-bold   ml-10 mb-2">{`Welcome to ${resellerName}, your go-to solution for reliable, efficient, and cost-effective bulk SMS services. Whether you’re looking to enhance your marketing efforts, improve customer engagement, or simply keep your audience informed,  ${resellerName} has you covered.`}</h1>
    
            <div className="flex flex-col justify-center items-start h-full px-4 md:px-16">
  
    <form className="w-full mt-5 max-w-md flex space-x-3">
    <Link to='/SignUp'> <button
        type="button"
        className="px-2 py-2 text-sm font-medium text-white  rounded-lg hover:bg-white  focus:z-10 focus:ring-2 w-36 "
        style={{ background: `${secondaryColor}`}}  
      >
        Register
      </button></Link>
      <Link to='/SignIn'><button
        type="button"
        className="px-2 py-2 text-sm font-medium text-white  rounded-lg hover:bg-white  focus:z-10 focus:ring-2 w-36 "
        style={{ background: `${secondaryColor}`}}      >
        login
      </button>
      </Link>
    </form>
  </div>
        </div>

        <div className="md:w-1/2 md:ml-8 flex justify-center">
            <div className="w-auto h-auto  overflow-hidden">
                <img
                    src="images/eng.png"
                    alt="Placeholder"
                    className="w-full h-full object-cover"
                />
            </div>
        </div>
    </div>
 </>
  )
}

export default Header