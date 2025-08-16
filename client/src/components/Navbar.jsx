import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaTimes, FaUser, FaSignOutAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import logo from "../assets/logo.jpeg";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    setUser(storedUser ? JSON.parse(storedUser) : null);
    setMenuOpen(false); // Close menu on route change
  }, [location]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  const NavLinks = () => (
    <>
      <Link 
        to="/" 
        className={`font-medium transition-all duration-300 relative group ${
          location.pathname === '/' 
            ? 'text-primary-400' 
            : 'text-white hover:text-primary-400'
        }`}
      >
        Home
        <span className={`absolute -bottom-1 left-0 h-0.5 bg-primary-400 transition-all duration-300 ${
          location.pathname === '/' 
            ? 'w-full' 
            : 'w-0 group-hover:w-full'
        }`}></span>
      </Link>
      <Link 
        to="/cars" 
        className={`font-medium transition-all duration-300 relative group ${
          location.pathname === '/cars' 
            ? 'text-primary-400' 
            : 'text-white hover:text-primary-400'
        }`}
      >
        Cars
        <span className={`absolute -bottom-1 left-0 h-0.5 bg-primary-400 transition-all duration-300 ${
          location.pathname === '/cars' 
            ? 'w-full' 
            : 'w-0 group-hover:w-full'
        }`}></span>
      </Link>
      <Link 
        to="/about" 
        className={`font-medium transition-all duration-300 relative group ${
          location.pathname === '/about' 
            ? 'text-primary-400' 
            : 'text-white hover:text-primary-400'
        }`}
      >
        About
        <span className={`absolute -bottom-1 left-0 h-0.5 bg-primary-400 transition-all duration-300 ${
          location.pathname === '/about' 
            ? 'w-full' 
            : 'w-0 group-hover:w-full'
        }`}></span>
      </Link>
      <Link 
        to="/contact" 
        className={`font-medium transition-all duration-300 relative group ${
          location.pathname === '/contact' 
            ? 'text-primary-400' 
            : 'text-white hover:text-primary-400'
        }`}
      >
        Contact
        <span className={`absolute -bottom-1 left-0 h-0.5 bg-primary-400 transition-all duration-300 ${
          location.pathname === '/contact' 
            ? 'w-full' 
            : 'w-0 group-hover:w-full'
        }`}></span>
      </Link>
      {user && (
        <Link 
          to="/dashboard" 
          className={`font-medium transition-all duration-300 relative group ${
            location.pathname === '/dashboard' 
              ? 'text-primary-400' 
              : 'text-white hover:text-primary-400'
          }`}
        >
          My Dashboard
          <span className={`absolute -bottom-1 left-0 h-0.5 bg-primary-400 transition-all duration-300 ${
            location.pathname === '/dashboard' 
              ? 'w-full' 
              : 'w-0 group-hover:w-full'
          }`}></span>
        </Link>
      )}
    </>
  );

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-black/90 backdrop-blur-lg shadow-lg' 
        : 'bg-black/60 backdrop-blur-md'
    }`}>
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center space-x-3 text-2xl font-heading font-bold text-white hover:text-primary-400 transition-all duration-300 group"
          >
            <div className="relative">
              <img 
                src={logo} 
                alt="RidePe Logo" 
                className="h-10 w-10 object-contain rounded-lg group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-secondary-500 rounded-full animate-pulse"></div>
            </div>
            <span className="bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
              Ride<span className="text-white">Pe</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8 items-center">
            <NavLinks />
            {!user ? (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="text-white hover:text-primary-400 font-medium transition-all duration-300 px-4 py-2 rounded-lg hover:bg-white/10"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-6 py-2 rounded-lg font-medium transition-all duration-300 shadow-glow-pink transform hover:-translate-y-0.5"
                >
                  Register
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-white">
                  <FaUser className="text-primary-400" />
                  <span className="font-medium">Hi, {user.username}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 transform hover:-translate-y-0.5"
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-white text-2xl p-2 rounded-lg hover:bg-white/10 transition-colors duration-300"
            >
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-white/10 animate-slide-up">
            <div className="flex flex-col space-y-4 px-6 pt-4">
              <NavLinks />
              {!user ? (
                <div className="flex flex-col space-y-3 pt-4 border-t border-white/10">
                  <Link 
                    to="/login" 
                    className="text-white hover:text-primary-400 transition-all duration-300 py-2"
                    onClick={() => setMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 text-center"
                    onClick={() => setMenuOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col space-y-3 pt-4 border-t border-white/10">
                  <div className="flex items-center space-x-2 text-white py-2">
                    <FaUser className="text-primary-400" />
                    <span className="font-medium">Hi, {user.username}</span>
                  </div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMenuOpen(false);
                    }}
                    className="flex items-center justify-center space-x-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300"
                  >
                    <FaSignOutAlt />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
