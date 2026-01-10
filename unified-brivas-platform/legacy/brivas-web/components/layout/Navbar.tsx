"use client";
import React from "react";
import { useEffect, useState } from "react";
import { Bell, Search, Menu, X } from "lucide-react";
import AddCardIcon from "@mui/icons-material/AddCard";
import Logo from "@/components/assests/Artboard 7 1.svg";
import Image from "next/image";
import { useNavigation } from "./NavigationContext";
import { useFormStore } from "@/store/resellerStore";
import { useRouter } from "next/navigation";
import { useBalanceStore } from "@/store/userStore";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  const { setIsSidebarOpen, isSidebarOpen } = useNavigation();
  const { logout } = useFormStore();
  const { userBalance, fetchBalance } = useBalanceStore();

  // Check for mobile screen size
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);
    
    return () => window.removeEventListener("resize", checkIsMobile);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchBalance();
        setError(null);
      } catch (err) {
        setError((err as Error).message);
      }
    };
    fetchData();
  }, [fetchBalance]);

  const handleLogout = () => {
    logout();
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleSearch = () => {
    setSearchOpen(!searchOpen);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 bg-white border-b z-30 transition-shadow duration-300 ${
        scrolled ? "shadow-md" : ""
      }`}
    >
      <div className="w-full mx-auto px-2 sm:px-4 h-[72px] flex justify-between items-center">
        <div className="flex items-center">
          <button
            onClick={toggleSidebar}
            className="p-2 hover:bg-gray-100 bg-gray-200 rounded-lg transition-colors"
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
          >
            {isMobile ? (
              isSidebarOpen ? <X size={20} /> : <Menu size={20} />
            ) : (
              <Image src={Logo} className="w-12 h-9" alt="logo" priority />
            )}
          </button>
          
          {/* Only show the title on larger screens or when search is closed on mobile */}
          {(!isMobile || !searchOpen) && (
            <span className="text-gray-900 text-lg font-medium ml-4 hidden sm:block">
              Dashboard
            </span>
          )}
        </div>

        <div className="flex items-center">
          {/* Expandable search on mobile */}
          {isMobile && searchOpen ? (
            <div className="absolute left-0 right-0 top-0 h-[72px] bg-white z-40 flex items-center px-2">
              <button 
                onClick={toggleSearch} 
                className="p-2 mr-2"
              >
                <X size={20} />
              </button>
              <input
                type="text"
                placeholder="Search"
                className="pl-3 pr-3 py-2 bg-purple-100 rounded-full text-gray-900 flex-grow placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
                autoFocus
              />
            </div>
          ) : (
            <>
              {/* Mobile buttons */}
              {isMobile ? (
                <div className="flex items-center space-x-2">
                   <button
                    onClick={handleLogout}
                    className="bg-purple-950 hover:bg-purple-900 rounded-2xl text-white px-5 py-2 text-xs transition-colors"
                  >
                    Log out
                  </button>

                  <button onClick={toggleSearch} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <Search className="w-5 h-5 text-gray-900" />
                  </button>
                  
                  <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <Bell className="w-5 h-5 text-gray-900" />
                  </button>
                  
                  <button>
                    <a href="/top-up">
                      <div className="flex items-center bg-gray-100 hover:bg-gray-200 rounded-full px-2 py-1.5 text-gray-900 transition-colors cursor-pointer">
                        <AddCardIcon sx={{ fontSize: 'small' }} />
                        <span className="text-xs ml-1">₦{userBalance}</span>
                      </div>
                    </a>
                  </button>
                </div>
              ) : (
                /* Desktop layout */
                <div className="flex items-center space-x-4">
                  <button>
                    <a href="/top-up">
                      <div className="flex items-center bg-gray-100 hover:bg-gray-200 rounded-full px-3 py-1.5 text-gray-900 gap-2 transition-colors cursor-pointer">
                        <AddCardIcon />
                        <span className="text-xs">₦{userBalance}.00</span>
                      </div>
                    </a>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="bg-purple-950 hover:bg-purple-900 rounded-2xl text-white px-5 py-2 text-xs transition-colors"
                  >
                    Log out
                  </button>

                  <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <Bell className="w-5 h-5 text-gray-900" />
                  </button>

                  <div className="relative hidden sm:block">
                    <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search"
                      className="pl-10 pr-4 py-2 bg-purple-100 rounded-full text-gray-900 w-48 lg:w-72 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}