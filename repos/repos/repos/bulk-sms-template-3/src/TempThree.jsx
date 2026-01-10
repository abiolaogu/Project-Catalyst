import React, { useState } from 'react';
import Cardcomp from './components/Cardcomp';
import AboutUs from './components/AboutUs';
import { Link} from "react-router-dom";
import { useRef } from'react';
import ScrollToTop from './ScrollToTop';
import helper from './utils/helper';
const Templatethree = () => {
  const home= useRef(null);
  const about = useRef(null);
 const contact = useRef(null);
 const service = useRef(null);
 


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
  const primaryColor = helper.getCookie('primaryColor');
  const secondaryColor = helper.getCookie('secondaryColor');
  const resellerName = helper.getCookie('resellerName');
  const aboutUs = helper.getCookie('aboutUs');
  const smLinks = helper.getCookie('smLinks');
  const supportMail = helper.getCookie('supportMail');
  const supportPhoneNumber = helper.getCookie('supportPhoneNumber');
  const instagramLink = helper.getCookie('instagramLink');
  const facebookLink = helper.getCookie('facebookLink');
  const twitterLink = helper.getCookie('twitterLink');

  const introText = helper.getCookie('introText');
  const physicalAddress = helper.getCookie('physicalAddress');

return (
<>
<nav className="fixed w-full top-0 start-0 bg-white border-b-2 z-10">
  <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
    <Link to='/home' className="flex items-center space-x-3 rtl:space-x-reverse">
    <h1 className="font-bold  "  style={{color: `${primaryColor}` }}>{resellerName}</h1>
    </Link>
    <div className="flex md:order-2 space-x-3 md:space-x-0 rtl:space-x-reverse">
      <Link to='/SignIn'>
        <button
          type="button"
          className="text-white border-2   focus:ring-4 font-medium rounded-lg text-sm px-4 py-2 text-center"style={{ background: `${primaryColor}`}}
        >
          Login
        </button>
      </Link>
      <div className="relative inline-block text-left md:hidden">
        <button
          onClick={toggleMenu}
          className="inline-flex items-center ml-3 justify-center px-4 py-2 border border-transparent shadow-sm rounded-md  text-white  focus:outline-none focus:ring-2 " style={{ background: `${primaryColor}`}}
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
          <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ">
            <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
              <li onClick={() => scrollToTopSection(home)} className="block px-4 py-2 text-sm hover:bg-gray-100">
                Home
              </li>
              <li onClick={() => scrollToTopSection(about)} className="block px-4 py-2 text-sm hover:bg-gray-100" role="menuitem">
                About Us
              </li>
              <li onClick={() => scrollToTopSection(contact)} className="block px-4 py-2 text-sm hover:bg-gray-100" role="menuitem">
                Contact Us
              </li>
              <li onClick={() => scrollToTopSection(service)} className="block px-4 py-2 text-sm hover:bg-gray-100" role="menuitem">
                Services
              </li>
              
            </div>
          </div>
        )}
      </div>
    </div>
    <div
      className="items-center justify-between hidden w-full md:flex md:w-auto md:order-1"
      id="navbar-sticky"
    >
      <ul className="cursor-pointer flex flex-col p-4 md:p-0 mt-4 font-medium border border-gray-100 rounded-lg md:space-x-8 rtl:space-x-reverse md:flex-row md:mt-0 md:border-0">
        <li onClick={() => scrollToTopSection(home)}>
          Home
        </li>
        <li onClick={() => scrollToTopSection(about)}>
          About us
        </li>
        <li onClick={() => scrollToTopSection(contact)}>
          Contact Us
        </li>
        
        <li onClick={() => scrollToTopSection(service)}>
          Services
        </li>
      </ul>
    </div>
  </div>
</nav>

 
      <div ref={home}
  className="relative w-full h-96 bg-cover bg-center mt-16"
  style={{ backgroundImage: "url('https://contentsnare.com/wp-content/uploads/2023/09/accounting-technology.jpg')" }}
>
  <div className="flex flex-col justify-center items-start h-full px-4 md:px-16">
    <h1 className="text-4xl font-extrabold mt-6 text-white mb-4">
      Welcome
    </h1>
    
    <form className="w-full max-w-md flex space-x-3">
      <input
        type="email"
        className="rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-white dark:border-gray-600 dark:placeholder-gray-300"
        style={{ color: `${primaryColor}`,}}
        placeholder="Email address"
      />
      <button
        type="button"
        className="px-2 py-2 text-sm font-medium text-white  rounded-lg  focus:z-10 focus:ring-2 w-44  dark:text-blue dark:hover:text-red"
        style={{ background: `${primaryColor}`}}

      >
         <Link to='/SignUp'>Sign up</Link>
      </button>
    </form>
  </div>
</div>
<div ref={about} className='bg-slate-100 pb-6 pt-10 mt-0'>
  <Cardcomp />
</div>
<div className=" ">
<div className="relative w-full  bg-cover bg-center  pt-0 ">
<img class="h-13 w-auto " src="images/cop.png" alt="React Jobs" />
  </div>
      </div>
    
        <div  ref={service}>
     <AboutUs />
     </div>
   
     <div className=''>

     <footer className=" " style={{background: `${secondaryColor}`}}>
        <div className="max-w-screen-xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="  pt-4 format lg:format-lg format-red p-6 m-4 "style={{background: `${secondaryColor}`}}>
              <div className="flex justify-center items-center mb-4">
                <img className="h-13 w-auto" src="images/Frame 24.png" alt="React Jobs" />
              </div>
              <p className="text-white">{aboutUs}</p>
            </div>
            <div className="format lg:format-lg format-red p-6 m-4 " style={{background: `${secondaryColor}`}}>
              <div className="flex justify-center items-center mb-4">
                <img className="h-13 w-auto" src="images/Frame 25.png" alt="React Jobs" />
              </div>
              <div className="text-white  text-center  cursor-pointer">
              <li onClick={() => scrollToTopSection(home)} className="block py-2 px-3 text-white rounded md:bg-transparent hover:text-blue-700 md:p-0" aria-current="page">
              Home
            </li>
            <li onClick={() => scrollToTopSection(about)} className="block py-2 px-3 text-white rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-blue-700 md:p-0">
              About us
            </li>
           
            <li onClick={() => scrollToTopSection(service)} className="block py-2 px-3 text-white rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-blue-700 md:p-0">
              Services
            </li>
            <li onClick={() => scrollToTopSection(contact)} className="block py-2 px-3 text-white rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-blue-700 md:p-0" role="menuitem">
                Contact Us
              </li>
              </div>
            </div>
            <div  ref={contact} className="format lg:format-lg format-red p-6 m-4 " style={{background: `${secondaryColor}`}}>
              <div className="flex justify-center items-center mb-4">
                <img className="h-13 w-auto" src="images/fram.png" alt="React Jobs" />
              </div>
              <p className="text-white">
              {  `Address: ${physicalAddress}`  }
              </p>
              <p className=" mt-3 text-white">
              {  `PhoneNumber: ${supportPhoneNumber}`  }
              </p>
              <p className=" mt-3 text-white">
              {  `SupportMail: ${supportMail}`  }
              </p>
            </div>
            <div className="format lg:format-lg format-red p-6 m-4 " style={{background: `${secondaryColor}`}}>
              <div className="flex justify-center items-center mb-4">
                <img className="h-13 w-auto" src="images/g.png" alt="React Jobs" />
              </div>
              <ul className="flex justify-center mt-5 space-x-5">
                {facebookLink && facebookLink != 'null' && facebookLink != '' &&  <li>
                  <a href={facebookLink}  className="text-black hover:text-gray-900 dark:hover:text-white">
                    <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"></path>
                    </svg>
                  </a>
                </li>}
                {instagramLink && instagramLink != 'null' && instagramLink != '' && <li>
                  <a href={instagramLink} className="text-black hover:text-gray-900 dark:hover:text-white">
                    <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd"></path>
                    </svg>
                  </a>
                </li>}
                {twitterLink && twitterLink != 'null' && twitterLink != '' && <li>
                  <a href={twitterLink} className="text-black hover:text-gray-900 dark:hover:text-white">
                    <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path>
                    </svg>
                  </a>
                </li>}
              </ul>
            </div>
          </div>
        </div>
      </footer>
     </div>

    </>
  );
};

export default Templatethree;
