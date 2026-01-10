import React, { useState, useEffect } from 'react';
import { Home, X } from "lucide-react";
import { Link, useNavigate } from 'react-router-dom';
import Button from './components/utility/Button';
import { auth } from '../../utils/auth';
import { api } from '../../utils/api';
import Purchase from './components/Purchase';
import helper from '../../utils/helper';
import Compose from '../dashboard/components/Compose';
import Contacts from '../dashboard/components/Contacts';
import SenderID from './components/SenderID';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Display() {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [showPurchase, setShowPurchase] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [showContacts, setShowContacts] = useState(false);
  const [showSenderID, setShowSenderID] = useState(false);

  useEffect(() => {
    if (!auth.isAuthenticated()) {
      navigate('/signin');
      return;
    }

    const fetchBalance = async () => {
      try {
        // Use base URL from environment variable and avoid hardcoding
        const response = await api.get('/balance');
        if (!response.ok) {
          throw new Error('Failed to fetch balance');
        }
        const data = await response.json();
        setBalance(data.balance);
      } catch (error) {
        setError(error.message);
        toast.error(error.message); // Show error as toast
      } finally {
        setLoading(false);
      }
    };

    fetchBalance();
  }, [navigate]);

  const userData = auth.getUserData();
  const username = userData?.name || 'User';

  function FeatureCard({ href, image, title, onClick }) {
    return (
      <div 
        className="relative h-48 sm:h-64 md:h-80 lg:h-96 rounded-xl overflow-hidden group cursor-pointer"
        onClick={onClick}
      >
        <img
          src={image || ""}
          alt={title}
          className="absolute w-full h-full object-cover transition-transform group-hover:scale-105"
        />
        {/* Text overlay hidden on lg screens and above */}
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center lg:hidden">
          <span className="text-white text-xl sm:text-2xl md:text-3xl font-bold">
            {title}
          </span>
        </div>
      </div>
    );
  }

  const primaryColor = helper.getCookie('primaryColor');
  const resellerName = helper.getCookie('resellerName');
  
  const handleComposeClick = () => {
    setShowCompose(!showCompose);
  };
  const handleContactsClick = () => {
    setShowContacts(!showContacts);
  };
  const handleSenderIDClick = () => {
    setShowSenderID(!showSenderID);
  };

  return (
    <>
      <ToastContainer />
      <main className="flex-1 overflow-auto p-2 sm:p-6 md:p-8">
        <div className="p-2 sm:p-4 md:p-6">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
             Welcome back, We've missed you.
            </h1>
            <div className="flex items-center space-x-2">
              <img
                className="h-6 rounded-full w-6"
                src="images/Ellipse 20.png"
                alt="Message Icon"
              />
              <span className="font-bold">{resellerName}</span>
              <div className="" style={{ color: `${primaryColor}` }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-circle-check-big">
                  <path d="M21.801 10A10 10 0 1 1 17 3.335" />
                  <path d="m9 11 3 3L22 4" />
                </svg>
              </div>
            </div>
          </div>
          <div className="mt-4 sm:mt-6 md:mt-8">
            <div className="bg-white rounded-xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
              <div className="relative z-10">
                <h2 className="text-lg font-medium text-gray-700 mb-4">Balance</h2>
                {loading ? (
                  <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                    Loading...
                  </div>
                ) : error ? (
                  // Remove inline error display, toast will show error
                  <div className="text-red-600 text-lg mb-6"></div>
                ) : (
                  <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                    ₦{balance.toLocaleString()}
                  </div>
                )}
                <Button 
                  className="hover:bg-[#064E3B]/90 text-white" 
                  style={{ backgroundColor: `${primaryColor}` }}
                  onClick={() => setShowPurchase(!showPurchase)}
                >
                  {showPurchase ? "Cancel Purchase" : "Purchase SMS Unit"}
                </Button>
              </div>
              <div className="absolute right-0 top-0 w-1/2 h-full">
                <div
                  style={{ backgroundImage: "url('images/naira.png')" }}
                  className="w-full h-full bg-contain bg-right bg-no-repeat"
                />
              </div>
            </div>
          </div>
          
          {showPurchase ? (
            <Purchase />
          ) : (
            <>
              <div className="mt-4 sm:mt-6 md:mt-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <FeatureCard
                    image="images/Frame 145.png"  
                    title="Compose Message"
                    onClick={handleComposeClick}
                  />
                  <FeatureCard
                    image="images/Frame 146.png"
                    title="Contact Management"
                    onClick={handleContactsClick}
                  />
                  <FeatureCard
                    image="images/Frame 147.png"
                    title="Sender ID"
                    onClick={handleSenderIDClick}
                  />
                </div>
              </div>
              
              {showCompose && (
                <div className="mt-8 bg-white p-4 rounded-xl shadow-lg">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl mt-6 ml-6 font-semibold">Compose Message</h2>
                    <button 
                      onClick={() => setShowCompose(false)}
                      className="p-2 rounded-full hover:bg-gray-100"
                    >
                      <X size={24} />
                    </button>
                  </div>
                  <Compose />
                </div>
              )}
              
              {showContacts && (
                <div className="mt-8 bg-white rounded-xl shadow-lg">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl mt-6 ml-6 font-semibold">Contact Management</h2>
                    <button 
                      onClick={() => setShowContacts(false)}
                      className="p-2 rounded-full hover:bg-gray-100"
                    >
                      <X size={24} />
                    </button>
                  </div>
                  <Contacts/>
                </div>
              )}
              
              {showSenderID && (
                <div className="mt-8 bg-white rounded-xl shadow-lg">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl mt-6 ml-6 font-semibold">Sender ID</h2>
                    <button 
                      onClick={() => setShowSenderID(false)}
                      className="p-2 rounded-full hover:bg-gray-100"
                    >
                      <X size={24} />
                    </button>
                  </div>
                  <SenderID />
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default Display;