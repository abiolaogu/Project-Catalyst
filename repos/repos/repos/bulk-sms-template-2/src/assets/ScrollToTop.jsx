// src/ScrollToTop.js
import React, { useState, useEffect } from 'react';
import helper from '../utils/helper';
const ScrollToTop = (props) => {
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    if (window.pageYOffset > 100) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    window.addEventListener('scroll', toggleVisibility);
    return () => {
      window.removeEventListener('scroll', toggleVisibility);
    };
  }, []);
  const primaryColor = helper.getCookie('primaryColor');

  return (
    <div className="fixed bottom-5 right-5">
      {isVisible && (
        <button
          onClick={scrollToTop}

          className="p-3  text-white   text-2xl  font-bold py-2  px-3 rounded-xl  border-2 border-yellow-bg-yellow-400  shadow-lg hover:bg-white hover:text-yellow-400 transition duration-300"

          style={{ backgroundColor: `${primaryColor}` }}

        >
          ↑
        </button>
      )}
    </div>
  );
};

export default ScrollToTop;
