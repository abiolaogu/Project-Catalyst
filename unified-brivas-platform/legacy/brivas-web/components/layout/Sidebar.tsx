"use client";
import React, { useState, useEffect } from "react";
import { Home, Shield, MessageSquare, Server, ChevronDown, Menu, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNavigation } from "./NavigationContext";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import Link from "next/link";

interface NavSubItem {
  label: string;
  path: string;
}

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  subItems?: NavSubItem[];
}

export default function Sidebar() {
  const isActive = (path: string) => activeNav.startsWith(path);
  const isActiveExact = (path: string) => activeNav === path;
  const router = useRouter();
  const {
    isSidebarOpen,
    setIsSidebarOpen,
    activeNav,
    setActiveNav,
    expandedItems,
    setExpandedItems,
  } = useNavigation();
  
  // Track if we're on mobile
  const [isMobile, setIsMobile] = useState(false);

  // Handle screen resize
  useEffect(() => {
    const checkIsMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      // Auto-close sidebar on mobile when component mounts or when switching to mobile
      if (mobile && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    
    // Check on mount
    checkIsMobile();
    
    // Add event listener
    window.addEventListener('resize', checkIsMobile);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkIsMobile);
  }, [setIsSidebarOpen, isSidebarOpen]);

  // Auto-close sidebar on mobile when user logs in
  const { authData } = useUserStore();
  useEffect(() => {
    if (authData && isMobile && isSidebarOpen) {
      setIsSidebarOpen(false);
    }
  }, [authData, isMobile, isSidebarOpen, setIsSidebarOpen]);

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      icon: <Home width={20} height={20} />,
      path: "/",
    },
    {
      label: "Verification",
      icon: <Shield width={20} height={20} />,
      path: "/verification",
      subItems: [
        { label: "SMS OTP", path: "/verification/sms-otp" },
        { label: "Flash Call", path: "/verification/flash-call" },
        { label: "Voice OTP", path: "/verification/voice-otp" },
      ],
    },
    {
      label: "Bulk SMS",
      icon: <MessageSquare width={20} height={20} />,
      path: "/bulksms",
      subItems: [
        { label: "Reseller Setup", path: "/bulksms/reseller-setup" },
        { label: "User management", path: "/bulksms/user-management" },
        { label: "Sender ID", path: "/bulksms/sender-id" },
      ],
    },
    {
      label: "Self Hosted",
      icon: <Server width={20} height={20} />,
      path: "/selfhosted",
      subItems: [
        { label: "SMS MT", path: "/selfhosted/sms-mt" },
        { label: "USSD Pull", path: "/selfhosted/ussd-pull" },
      ],
    },
  ];
  
  const toggleExpanded = (path: string): void => {
    setExpandedItems((prev: string[]) =>
      prev.includes(path)
        ? prev.filter((p: string) => p !== path)
        : [...prev, path]
    );
  };

  const handleNavigation = (path: string) => {
    setActiveNav(path);
    // Close sidebar on mobile after navigation
    if (isMobile) {
      setIsSidebarOpen(false);
    }
    router.push(path);
  };

  return (
    <>
      {/* Overlay for mobile when sidebar is open */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      <div
        className={`
          z-30
          h-full
          bg-white 
          shadow-lg 
          fixed 
          top-[72px] 
          left-0
          transition-all 
          duration-300
          flex
          flex-col
          ${isMobile ? (isSidebarOpen ? "translate-x-0" : "-translate-x-full") : (isSidebarOpen ? "w-64" : "w-16")}
          ${isMobile ? "w-3/4 max-w-xs" : ""}
        `}
      >
        <ScrollArea className="rounded-md h-full">
          <nav className="flex-grow p-3 mr-2 space-y-5 mt-7 overflow-y-auto">
            {navItems.map((item) => (
              <div key={item.path}>
                <button
                  onClick={() => {
                    if (item.subItems) {
                      toggleExpanded(item.path);
                    } else {
                      handleNavigation(item.path);
                    }
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors h-12 gap-2 duration-200 
                  ${
                    isActive(item.path)
                      ? "bg-purple-50 text-purple-700"
                      : "text-gray-900 hover:bg-gray-100"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={
                        isActive(item.path)
                          ? "bg-purple-950 text-white p-1 border rounded-lg"
                          : "bg-gray-200 rounded-lg p-2 text-gray-600"
                      }
                    >
                      {item.icon}
                    </div>
                    {(isSidebarOpen || isMobile) && (
                      <span className="text-sm">{item.label}</span>
                    )}
                  </div>
                  {(isSidebarOpen || isMobile) && item.subItems && (
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        expandedItems.includes(item.path) ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </button>

                {(isSidebarOpen || isMobile) &&
                  item.subItems &&
                  expandedItems.includes(item.path) && (
                    <div className="ml-4 mt-2 space-y-1">
                      {item.subItems.map((subItem) => (
                        <button
                          key={subItem.path}
                          onClick={() => handleNavigation(subItem.path)}
                          className={`w-full flex items-center p-2 pl-4 ml-3 text-xs border-black border-l-2 transition-colors duration-200 
                          ${
                            isActiveExact(subItem.path)
                              ? "bg-purple-50 text-purple-700"
                              : "text-gray-900 hover:bg-gray-100"
                          }`}
                        >
                          {subItem.label}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
          </nav>
        </ScrollArea>

        {(isSidebarOpen || isMobile) && (
          <div className="flex-shrink-0 px-2 py-4 space-y-4 border-t border-gray-200 mb-12">
            <Link href="/account">
              <div className="flex justify-items-end space-x-4 p-2 bg-purple-50 rounded-lg cursor-pointer">
                <div className="w-10 h-10 bg-gray-500 rounded-full" />
                <button>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">
                      {authData?.first_name}
                    </div>
                  </div>
                </button>
              </div>
            </Link>

            <div className="bg-gradient-to-r from-[#FD96FF] via-[#83399F] to-[#40196D] p-4 rounded-lg text-white">
              <p className="text-xs text-center">
                Refer a friend and earn credits on Brivas
              </p>
              <button className="mt-3 w-full bg-white text-purple-700 py-2 rounded-3xl text-sm">
                Copy link
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}