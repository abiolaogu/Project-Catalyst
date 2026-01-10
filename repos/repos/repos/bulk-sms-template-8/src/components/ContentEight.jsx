import React from 'react';
import { Link } from "react-router-dom";
import helper from '../utils/helper';

const HeroSection = () => {
  const primaryColor = helper.getCookie('primaryColor');
  const resellerName = helper.getCookie('resellerName');

  return (
    <>
      <div
        className="relative w-full h-screen bg-cover bg-center flex items-center justify-center"
        style={{ backgroundImage: "url('images/white.png')" }}
      >
        <div className="text-center">
          <div className="flex items-center justify-center">
            <h1 className="text-4xl font-extrabold mb-4">
              Welcome to
            </h1>
            <h1 className="text-4xl font-extrabold pl-3 mb-4" style={{ color: `${primaryColor}` }}>
              {resellerName}
            </h1>
          </div>
          <p className="font-bold w-8/12 mx-auto text-center mb-6">
            {` Thank you for choosing ${resellerName} as your go-to Bulk SMS provider! We are thrilled to have you on board and are excited to help you connect with your customers in a fast, efficient, and impactful way.`}
          </p>
          <form className="flex justify-center">
            <Link to='/Signup'>
              <button
                type="button"
                className="text-sm py-2 font-medium rounded-md text-white hover:text-white focus:z-10 focus:ring-2 w-44"
                style={{ background: `${primaryColor}` }}
              >
                Get Started
              </button>
            </Link>
          </form>
        </div>
      </div>

      <section className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="format lg:format-lg format-red p-4 border-2 shadow-2xl text-center rounded-lg bg-white m-4">
            <div className="flex justify-start mb-4">
              <img
                className="h-auto w-auto"
                src="images/ph.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">Professional & Concise</h1>
            <p className="mt-2 text-gray-400">
              Fast, reliable, affordable Bulk SMS with APIs and analytics for businesses.
            </p>
          </div>
          <div className="format lg:format-lg format-red p-4 border-2 shadow-2xl text-center rounded-lg bg-white m-4">
            <div className="flex justify-start mb-4">
              <img
                className="h-auto w-auto"
                src="images/ph.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">Engaging & Customer-Focused</h1>
            <p className="mt-2 text-gray-400">
              Easy-to-use SMS platform for instant, secure messaging and global engagement.
            </p>
          </div>
          <div className="format lg:format-lg format-red p-4 border-2 shadow-2xl text-center rounded-lg bg-white m-4">
            <div className="flex justify-start mb-4">
              <img
                className="h-auto w-auto"
                src="images/ph.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">Tech-Savvy & API-Focused</h1>
            <p className="mt-2 text-gray-400">
              API-driven SMS with instant delivery, scalability, and analytics for tech-focused businesses.
            </p>
          </div>
          <div className="format lg:format-lg format-red p-4 border-2 shadow-2xl text-center rounded-lg bg-white m-4">
            <div className="flex justify-start mb-4">
              <img
                className="h-auto w-auto"
                src="images/ph.png"
                alt="React Jobs"
              />
            </div>
            <h1 className="mt-2 text-2xl">Warm & Trustworthy</h1>
            <p className="mt-2 text-gray-400">
              Reliable, user-friendly SMS for instant messaging, global reach, and affordability.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export default HeroSection;