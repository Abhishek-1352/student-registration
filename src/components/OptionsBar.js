// src/components/OptionsBar.js
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaUser, FaPlusCircle, FaBookOpen } from "react-icons/fa";

function OptionsBar() {
  const location = useLocation();

  const tabs = [
    { name: "Profile", path: "/profile", icon: <FaUser /> },
    { name: "My Lending", path: "/add", icon: <FaPlusCircle /> },
    { name: "Browse & Borrow", path: "/browse", icon: <FaBookOpen /> },
  ];

  return (
    <div className="p-4 bg-gradient-to-r from-purple-100 via-pink-50 to-indigo-100 shadow-md rounded-xl mx-6 -mt-4 z-10 relative">
      <div className="flex justify-around">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.name}
              to={tab.path}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300
                ${isActive
                  ? "bg-white text-indigo-700 shadow-lg scale-105"
                  : "text-gray-600 hover:text-indigo-600 hover:scale-105 hover:shadow-md"} 
              `}
            >
              {tab.icon} {tab.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default OptionsBar;
