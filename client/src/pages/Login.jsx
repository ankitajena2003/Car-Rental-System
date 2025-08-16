import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login as loginAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast, apiToast } from '../utils/toast.jsx';
import Layout from '../components/Layout';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaCar, FaSignInAlt, FaShieldAlt, FaChartLine, FaHeadset, FaRocket, FaGem } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { FloatingCars, MovingCar, BouncingCars } from '../components/CarAnimation';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    if (!formData.password) newErrors.password = 'Password is required';
    
    return newErrors;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Use high priority toast for validation errors
      toast.queue.high('error', 'Please fix the form errors and try again');
      return;
    }
    
    setLoading(true);
    setErrors({});

    // Show loading toast for login process
    const loadingToastId = toast.loading('Signing you in...', {
      description: 'Verifying your credentials'
    });

    try {
      // Handle API directly without toast.promise interference
      const res = await loginAPI(formData);
      
      // Dismiss loading toast
      toast.dismiss(loadingToastId);
      
      const user = res.data?.user;
      const token = res.data?.token;

      if (!user || !token) {
        toast.error('Invalid response from server');
        throw new Error('Invalid response from server');
      }

      // Show success toast
      toast.success('Login successful!');

      login(user);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('role', user.role);

      // Use success toast for successful login
      toast.success(`Welcome back, ${user.username}!`, {
        description: 'You have been successfully signed in',
        duration: 5000
      });

      const role = user?.role?.toLowerCase();

      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Login Error:', err);
      
      // Dismiss loading toast on error
      toast.dismiss(loadingToastId);
      
      // Use apiToast for better error handling
      const errorMessage = err.response?.data?.message || err.message || 'Login failed';
      setErrors({ submit: errorMessage });
      
      // Handle different types of errors with appropriate toasts
      if (err.response?.status === 401) {
        toast.error('Invalid credentials', {
          description: 'Please check your username and password',
          duration: 6000
        });
      } else if (err.response?.status === 429) {
        toast.warning('Too many login attempts', {
          description: 'Please wait a moment before trying again',
          duration: 8000
        });
      } else {
        apiToast.error(err, 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        {/* Floating Cars Animation */}
        <FloatingCars />
        
        {/* Moving Car Animation */}
        <div className="absolute bottom-20 left-0 w-full opacity-20">
          <MovingCar direction="right" className="text-blue-400" />
        </div>

        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            className="absolute top-20 right-10 w-64 h-64 bg-primary-400/10 rounded-full blur-3xl"
            animate={{ 
              scale: [1, 1.3, 1],
              x: [0, 50, 0],
              y: [0, -30, 0]
            }}
            transition={{ 
              duration: 18,
              repeat: Infinity,
              ease: "easeInOut" 
            }}
          />
          <motion.div 
            className="absolute bottom-20 left-10 w-96 h-96 bg-secondary-400/10 rounded-full blur-3xl"
            animate={{ 
              scale: [1.2, 1, 1.2],
              rotate: [0, 180, 360] 
            }}
            transition={{ 
              duration: 22,
              repeat: Infinity,
              ease: "linear" 
            }}
          />
        </div>

        {/* Main Content Grid */}
        <div className="relative z-10 min-h-screen flex">
          {/* Left Side - Hero Content */}
          <div className="hidden lg:flex lg:flex-1 lg:items-center lg:justify-center lg:px-12">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-lg"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="mb-8"
              >
                <BouncingCars count={3} className="justify-start mb-6" />
              </motion.div>
              
              <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
                Drive Your Dreams with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">RidePe</span>
              </h1>
              
              <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                Experience premium car rentals with cutting-edge technology, unbeatable prices, and exceptional service.
              </p>

              {/* Feature Highlights */}
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex items-center space-x-4 text-gray-300"
                >
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                    <FaShieldAlt className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Secure & Trusted</h3>
                    <p className="text-sm text-gray-400">Advanced security and verified vehicles</p>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 }}
                  className="flex items-center space-x-4 text-gray-300"
                >
                  <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
                    <FaRocket className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Lightning Fast</h3>
                    <p className="text-sm text-gray-400">Book in seconds, drive in minutes</p>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.0 }}
                  className="flex items-center space-x-4 text-gray-300"
                >
                  <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
                    <FaGem className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Premium Fleet</h3>
                    <p className="text-sm text-gray-400">Luxury cars at affordable prices</p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Right Side - Login Form */}
          <div className="flex-1 flex items-center justify-center px-4 py-12 lg:px-12">
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="w-full max-w-md"
            >
              {/* Mobile Header */}
              <div className="text-center mb-8 lg:hidden">
                <motion.div 
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full mb-6"
                >
                  <FaCar className="text-white text-3xl" />
                </motion.div>
                <motion.h1 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-4xl font-heading font-bold text-white mb-2"
                >
                  Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">RidePe</span>
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="text-gray-300 text-lg"
                >
                  Sign in to continue your journey
                </motion.p>
              </div>

              {/* Desktop Header */}
              <div className="hidden lg:block text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Welcome Back!</h2>
                <p className="text-gray-300">Please sign in to your account</p>
              </div>

            {/* Login Form */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 shadow-2xl"
            >
              {errors.submit && (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-200 text-sm"
                >
                  {errors.submit}
                </motion.div>
              )}

              <form onSubmit={handleLogin} className="space-y-6">
                {/* Username Field */}
                <div className="space-y-2">
                  <label className="block text-white font-medium">Username</label>
                  <div className="relative">
                    <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Enter your username"
                      className={`w-full pl-12 pr-4 py-3 bg-white/10 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                        errors.username 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-white/20 focus:ring-primary-500 focus:border-transparent'
                      }`}
                    />
                  </div>
                  {errors.username && (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-red-400 text-sm"
                    >
                      {errors.username}
                    </motion.p>
                  )}
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label className="block text-white font-medium">Password</label>
                  <div className="relative">
                    <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      className={`w-full pl-12 pr-12 py-3 bg-white/10 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                        errors.password 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-white/20 focus:ring-primary-500 focus:border-transparent'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                    >
                      {showPassword ? <FaEyeSlash className="w-5 h-5" /> : <FaEye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-red-400 text-sm"
                    >
                      {errors.password}
                    </motion.p>
                  )}
                </div>

                {/* Forgot Password Link */}
                <div className="text-right">
                  <Link 
                    to="/forgot-password" 
                    className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors hover:underline"
                  >
                    Forgot your password?
                  </Link>
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full py-3 px-6 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center space-x-2 ${
                    loading 
                      ? 'bg-gray-600 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 hover:shadow-glow-pink transform hover:-translate-y-0.5'
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <FaSignInAlt className="w-5 h-5" />
                      <span>Sign In</span>
                    </>
                  )}
                </motion.button>
              </form>

              {/* Register Link */}
              <div className="mt-8 text-center">
                <p className="text-gray-300">
                  Don't have an account?{' '}
                  <Link 
                    to="/register" 
                    className="text-primary-400 hover:text-primary-300 font-medium transition-colors hover:underline"
                  >
                    Create one here
                  </Link>
                </p>
              </div>

              {/* Demo Accounts */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-6 p-4 bg-white/5 rounded-lg border border-white/10"
              >
                <h4 className="text-white font-medium mb-2 text-sm">Demo Accounts:</h4>
                <div className="text-xs text-gray-300 space-y-1">
                  <p><strong>Admin:</strong> admin / admin123</p>
                  <p><strong>User:</strong> user / user123</p>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Login;
