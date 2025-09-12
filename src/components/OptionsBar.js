import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function OptionsBar() {
  const location = useLocation();

  const tabs = [
    { name: "Profile", path: "/profile" },
    { name: "My Lending", path: "/add" },
    { name: "Browse & Borrow", path: "/browse" },
  ];

  return (
    <div className="p-6">
      {/* Tab Bar */}
      <div className="flex space-x-4 bg-gray-100 rounded-lg p-1">
        {tabs.map((tab) => (
          <Link
            key={tab.name}
            to={tab.path}
            className={`flex-1 text-center py-2 px-4 rounded-md font-medium transition-colors
              ${
                location.pathname === tab.path
                  ? "bg-white text-black shadow-sm"
                  : "text-gray-600 hover:text-black"
              }`}
          >
            {tab.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default OptionsBar;
