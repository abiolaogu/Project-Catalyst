import React, { useState } from 'react';
import { useRef } from "react";
import { Link} from "react-router-dom";
import App from '../../App';

const Navbar = () => {
  
  const footer = useRef(null);
  
  const scrollToTopSection = (elementRef) =>{
    window.scrollTo({
      top:elementRef.current.offsetTop,
      behavior:"smooth",
    }

    )
  }
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
      setIsOpen(!isOpen);
    };
  
  return (
<>
<nav className="fixed w-full top-0 start-0 bg-white border-b-2 border-blue-500">
        <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
        <Link to='/home'className="flex items-center space-x-3 rtl:space-x-reverse">
            <img className="h-13 w-12 " src="images/integ.png" alt="React Jobs" />
          </Link>
          {/* Side content on navbar located on the left */}
          <div className="flex md:order-2 space-x-3 md:space-x-0 rtl:space-x-reverse">
           
        
  
        
              
            {/* Nav button */}
            <div className="relative inline-block text-left">
              <button
                onClick={toggleMenu}
                className="inline-flex items-center ml-3 justify-center px-4 py-2 border border-transparent shadow-sm rounded-md bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <svg
                  className="w-6 h-6"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16m-7 6h7"
                  />
                </svg>
              </button>

              {isOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
                  <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                    {/* Content in nav button */}
                    <Link to='/home'
                      className="block px-4 py-2 text-sm text-blue-600 hover:bg-gray-100"
                      role="menuitem"
                    >
                      Home
                      </Link>
                     
       </div>
                </div>
              )}
            </div>
          </div>
          {/* Content located in navbar */}
          <div
            className="items-center justify-between hidden w-full md:flex md:w-auto md:order-1"
            id="navbar-sticky"
          >
           
           

          </div>
        </div>
      </nav>
</>
  )
}

export default Navbar;