import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaTachometerAlt, 
  FaCalendarAlt, 
  FaCar, 
  FaUsers, 
  FaChartBar,
  FaCog,
  FaSignOutAlt,
  FaUserShield,
  FaBars,
  FaTimes,
  FaHome
} from 'react-icons/fa';
import { toast } from '../utils/toast';

const AdminNavbar = () => {
  const [user, setUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [notifications] = useState(3); // Mock notification count
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    setUser(storedUser ? JSON.parse(storedUser) : null);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    toast.success('Logged out successfully!');
    navigate('/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: FaTachometerAlt,
      description: 'Overview & Analytics'
    },
    {
      name: 'Bookings',
      path: '/admin/bookings',
      icon: FaCalendarAlt,
      description: 'Manage Reservations'
    },
    {
      name: 'Cars',
      path: '/admin/cars',
      icon: FaCar,
      description: 'Fleet Management'
    },
    {
      name: 'Users',
      path: '/admin/users',
      icon: FaUsers,
      description: 'Customer Management'
    },
    {
      name: 'Analytics',
      path: '/admin/analytics',
      icon: FaChartBar,
      description: 'Reports & Insights'
    },
    {
      name: 'Settings',
      path: '/admin/settings',
      icon: FaCog,
      description: 'System Settings'
    }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Desktop Admin Navbar */}
      <nav className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:z-50 bg-gray-900/95 backdrop-blur-lg border-r border-gray-700/50">
        {/* Logo & Branding */}
        <div className="flex items-center justify-center p-6 border-b border-gray-700/50">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center space-x-3"
          >
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
              <FaUserShield className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg">RidePe</h1>
              <p className="text-gray-400 text-xs">Admin Panel</p>
            </div>
          </motion.div>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={item.path}
                  className={`group flex items-center px-4 py-3 rounded-lg transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-lg'
                      : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 mr-3 ${isActive(item.path) ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{item.name}</div>
                    <div className="text-xs opacity-75">{item.description}</div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* User Profile & Actions */}
        <div className="border-t border-gray-700/50 p-4 space-y-3">
          {/* Quick Stats */}
          <div className="bg-gray-800/50 rounded-lg p-3 text-center">
            <div className="flex items-center justify-center space-x-4">
              <div className="relative">
                <div className="w-8 h-8 bg-primary-400/20 rounded-full flex items-center justify-center">
                  <span className="text-primary-400 text-sm">🔔</span>
                </div>
                {notifications > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {notifications}
                  </span>
                )}
              </div>
              <div className="text-left">
                <p className="text-white text-sm font-medium">Notifications</p>
                <p className="text-gray-400 text-xs">{notifications} pending</p>
              </div>
            </div>
          </div>

          {/* User Info */}
          <div className="flex items-center space-x-3 p-3 bg-gray-800/50 rounded-lg">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {user?.username?.charAt(0).toUpperCase() || 'A'}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-white text-sm font-medium">
                {user?.username || 'Admin'}
              </p>
              <p className="text-gray-400 text-xs">Administrator</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2">
            <Link
              to="/"
              className="flex items-center space-x-3 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-lg transition-all duration-300"
            >
              <FaHome className="w-4 h-4" />
              <span className="text-sm">View Site</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-all duration-300"
            >
              <FaSignOutAlt className="w-4 h-4" />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Admin Navbar */}
      <div className="lg:hidden">
        {/* Mobile Header */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-lg border-b border-gray-700/50">
          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                  <FaUserShield className="text-white text-sm" />
                </div>
                <div>
                  <h1 className="text-white font-bold">RidePe Admin</h1>
                </div>
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-white p-2 rounded-lg hover:bg-gray-800/50 transition-colors"
              >
                {isOpen ? <FaTimes /> : <FaBars />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-gray-700/50 bg-gray-900"
            >
              <div className="px-4 py-4 space-y-2 max-h-96 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all ${
                        isActive(item.path)
                          ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white'
                          : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <div>
                        <div className="text-sm font-medium">{item.name}</div>
                        <div className="text-xs opacity-75">{item.description}</div>
                      </div>
                    </Link>
                  );
                })}

                {/* Mobile Actions */}
                <div className="border-t border-gray-700/50 pt-4 mt-4 space-y-2">
                  <Link
                    to="/"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-3 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-lg transition-all"
                  >
                    <FaHome className="w-4 h-4" />
                    <span className="text-sm">View Site</span>
                  </Link>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center space-x-3 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-all"
                  >
                    <FaSignOutAlt className="w-4 h-4" />
                    <span className="text-sm">Logout</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </nav>

        {/* Mobile Spacer */}
        <div className="h-16"></div>
      </div>
    </>
  );
};

export default AdminNavbar;
