// src/components/Navbar.js
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";

export default function Navbar() {
  const navigate = useNavigate();
  const user = auth.currentUser;
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo / Brand */}
          <Link to="/" className="text-2xl font-bold text-indigo-600">
            SynergySphere
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex space-x-6 items-center">
            <Link to="/" className="text-gray-700 hover:text-indigo-500 font-medium transition">
              Dashboard
            </Link>
            <Link to="/add" className="text-gray-700 hover:text-indigo-500 font-medium transition">
              Add Item
            </Link>
            <Link to="/browse" className="text-gray-700 hover:text-indigo-500 font-medium transition">
              Browse & Borrow
            </Link>
            <Link to="/history" className="text-gray-700 hover:text-indigo-500 font-medium transition">
              Borrowings
            </Link>
            <Link to="/profile" className="text-gray-700 hover:text-indigo-500 font-medium transition">
              Profile
            </Link>
          </div>

          {/* Right side - Auth */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-gray-600">{user.email}</span>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full shadow-sm transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-indigo-500 font-medium transition"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-full shadow-sm transition"
                >
                  Signup
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="text-gray-700 hover:text-indigo-500 font-bold text-2xl focus:outline-none"
            >
              {mobileOpen ? "✖" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden mt-2 space-y-2 pb-4">
            <Link to="/" className="block text-gray-700 hover:text-indigo-500 font-medium transition">
              Dashboard
            </Link>
            <Link to="/add" className="block text-gray-700 hover:text-indigo-500 font-medium transition">
              Add Item
            </Link>
            <Link to="/browse" className="block text-gray-700 hover:text-indigo-500 font-medium transition">
              Browse & Borrow
            </Link>
            <Link to="/history" className="block text-gray-700 hover:text-indigo-500 font-medium transition">
              Borrowings
            </Link>
            <Link to="/profile" className="block text-gray-700 hover:text-indigo-500 font-medium transition">
              Profile
            </Link>

            {user ? (
              <button
                onClick={handleLogout}
                className="w-full bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full shadow-sm transition mt-2"
              >
                Logout
              </button>
            ) : (
              <div className="flex flex-col space-y-2 mt-2">
                <Link
                  to="/login"
                  className="block text-gray-700 hover:text-indigo-500 font-medium transition"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="block bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-full shadow-sm transition text-center"
                >
                  Signup
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
