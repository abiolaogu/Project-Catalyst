import { useState, createContext } from "react";
import {
  Home,
  MessageSquare,
  Users,
  Contact2,
  FileText,
  BarChart3,
  ShoppingBag,
  Settings,
  Menu,
  X,
} from "lucide-react";
import Open from "./utility/Open";
import Closed from "./utility/Closed";
import Tooltip from "./utility/Tooltip";
import Exapand from "./utility/Exapand";
import Minimize from "./utility/Minimize";
import { LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../../utils/api";
import helper from "../../../utils/helper";
const SidebarContext = createContext();

export default function Sidebar({ setActiveComponent }) {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/logout");
      localStorage.removeItem("token");
      navigate("/signin");
    } catch (error) {
      console.error("Logout failed:", error);
      // Still remove token and redirect even if API call fails
      localStorage.removeItem("token");
      navigate("/signin");
    }
  };
  const primaryColor = helper.getCookie("primaryColor");
  const resellerName = helper.getCookie("resellerName");
  return (
    <>
      {/* Sidebar */}
      <div
        className={`fixed lg:static h-screen bg-[#F6F8F9] border-r  p-2 rounded-sm shadow-lg transition-all duration-300 z-40
        ${expanded ? "w-64" : "w-16"} 
     `}
      >
        {/* Sidebar Header */}
        <div
          className="flex items-center justify-between  font-extrabold  text-xl  mb-8"
          style={{ color: `${primaryColor}` }}
        >
          <span
            className={`overflow-hidden transition-all ${
              expanded ? "w-32 opacity-100" : "w-0 opacity-0"
            }`}
          >
            {resellerName}
          </span>
          <button onClick={() => setExpanded((curr) => !curr)}>
            {expanded ? (
              <Open />
            ) : (
              <Closed className="" style={{ color: `${primaryColor}` }} />
            )}
          </button>
        </div>

        {/* Sidebar Menu */}
        <SidebarContext.Provider value={{ expanded }}>
          <hr className="w-full mb-5" />
          <div
            className={`text-sm text-gray-500 mb-4 transition-all ${
              expanded ? "opacity-100" : "opacity-0"
            }`}
          >
            MENU
          </div>
          <nav className="space-y-2">
            <SidebarLink
              icon={
                <Home
                  className="w-5 h-5 "
                  style={{ color: `${primaryColor}` }}
                />
              }
              label="Dashboard"
              expanded={expanded}
              onClick={() => {
                setActiveComponent("display");
              }}
            />
            <SidebarLink
              icon={
                <MessageSquare
                  className="w-5 h-5 "
                  style={{ color: `${primaryColor}` }}
                />
              }
              label="Compose SMS"
              expanded={expanded}
              onClick={() => {
                setActiveComponent("compose");
              }}
            />
            <SidebarLink
              icon={
                <Users
                  className="w-5 h-5 "
                  style={{ color: `${primaryColor}` }}
                />
              }
              label="Sender ID Management"
              expanded={expanded}
              onClick={() => {
                setActiveComponent("sender-id");
              }}
            />
            <SidebarLink
              icon={
                <Contact2
                  className="w-5 h-5 "
                  style={{ color: `${primaryColor}` }}
                />
              }
              label="Contact Management"
              expanded={expanded}
              onClick={() => {
                setActiveComponent("contacts");
              }}
            />
            <SidebarLink
              icon={
                <FileText
                  className="w-5 h-5 "
                  style={{ color: `${primaryColor}` }}
                />
              }
              label="Message Templates"
              expanded={expanded}
              onClick={() => {
                setActiveComponent("templates");
              }}
            />
            <SidebarLink
              icon={
                <BarChart3
                  className="w-5 h-5 "
                  style={{ color: `${primaryColor}` }}
                />
              }
              label="Report & Analytics"
              expanded={expanded}
              onClick={() => {
                setActiveComponent("analytics");
              }}
            />
            <SidebarLink
              icon={
                <ShoppingBag
                  className="w-5 h-5 "
                  style={{ color: `${primaryColor}` }}
                />
              }
              label="Purchase SMS Units"
              expanded={expanded}
              onClick={() => {
                setActiveComponent("purchase");
              }}
            />
          </nav>
          <hr className="w-full mb-9 mt-2 " />
          <SidebarLink
            icon={
              <Settings
                className="w-5 h-5 "
                style={{ color: `${primaryColor}` }}
              />
            }
            label="Settings"
            expanded={expanded}
            onClick={() => {
              setActiveComponent("settings");
            }}
          />
          <SidebarLink
            className="absolute bottom-4 left-4 right-4"
            icon={
              <LogOut
                className="w-5 h-5 "
                style={{ color: `${primaryColor}` }}
              />
            }
            label="LogOut"
            expanded={expanded}
            onClick={handleLogout}
          />
        </SidebarContext.Provider>
      </div>
    </>
  );
}

function SidebarLink({ icon, label, expanded, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center space-x-3 px-3 py-1.5 w-full text-left rounded-lg 
                 text-gray-700  hover:bg-white 
                 font-medium text-sm tracking-wide transition-all duration-200
hover:border-current group ${className} "
    >
      {expanded ? (
        <>
          <span className="flex justify-center w-8">{icon}</span>

          <span className="whitespace-nowrap transition-all opacity-100">
            {label}
          </span>
        </>
      ) : (
        <Tooltip content={label}>
          <span className="flex justify-center w-8">{icon}</span>
        </Tooltip>
      )}
    </button>
  );
}
