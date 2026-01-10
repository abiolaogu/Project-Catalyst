import React from 'react'
import { Link } from "react-router-dom";
import helper from "../utils/helper";

const Contentseven = () => {
  const primaryColor = helper.getCookie('primaryColor');
  const resellerName = helper.getCookie('resellerName');
  return (
  <>
  <div
  className="relative w-full h-screen bg-cover bg-center "
  style={{ backgroundImage: "url('images/City.png')" }}
>
<div className="flex flex-col justify-center items-start h-full px-4 md:px-16">
<div className="flex items-center justify-center ">
    <h1 className="text-4xl font-extrabold mt-6 mb-4">
      Welcome to
    </h1>
    <h1 className="text-4xl pl-4 text-primary font-extrabold mt-6 mb-4">{resellerName}</h1>
    </div>
    <p className=' font-bold w-8/12  text-black'>{`Thank you for choosing ${resellerName} as your go-to Bulk SMS provider! We are thrilled to have you on board and are excited to help you connect with your customers in a fast, efficient, and impactful way.`}</p>
    <form className="w-full max-w-md flex space-x-3">
     
    <Link to='/SignUp'> <button
        type="button"
        className="text-sm py-2  mt-3 font-medium rounded-md text-white y hover:text-white  focus:z-10 focus:ring-2 w-44  focus:ring-primary dark:text-blue dark:hover:text-red"style={{ background: `${primaryColor}`}}
  
      >
        Sign up
      </button></Link>
    </form>
  </div>





</div>
  </>
  )
}

export default Contentseven