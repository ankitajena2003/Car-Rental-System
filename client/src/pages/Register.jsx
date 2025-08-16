import React, { useState, useEffect } from 'react';
import { register as registerAPI } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { toast, apiToast } from '../utils/toast.jsx';
import Layout from '../components/Layout';
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaUserPlus, FaCar, FaShieldAlt, FaRocket, FaCheckCircle } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
    
    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    if (formData.username.length < 3) newErrors.username = 'Username must be at least 3 characters';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!emailRegex.test(formData.email)) newErrors.email = 'Please enter a valid email';
    
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Use high priority toast for validation errors
      toast.error('Please fix the form errors before proceeding', {
        description: 'Check all required fields and try again'
      });
      return;
    }
    
    setLoading(true);
    setErrors({});

    // Show loading toast for registration process
    const loadingToastId = toast.loading('Creating your account...', {
      description: 'Setting up your RidePe profile'
    });

    try {
      const { confirmPassword, ...submitData } = formData;
      
      // Handle API directly without toast.promise interference
      const response = await registerAPI(submitData);
      
      // Dismiss loading toast
      toast.dismiss(loadingToastId);
      
      // Show success toast
      toast.success('Account created successfully!');
      
      // Use multiAction toast for post-registration actions
      toast.multiAction(
        'Welcome to RidePe! Your account has been created successfully.',
        [
          {
            label: 'Sign In Now',
            onClick: () => navigate('/login'),
            variant: 'primary'
          },
          {
            label: 'Learn More',
            onClick: () => window.open('/about', '_blank'),
            variant: 'secondary'
          }
        ],
        {
          duration: 10000,
          description: 'You can now sign in with your new credentials'
        }
      );

      // Navigate to login after a short delay to allow user to see the success message
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      console.error('Register Error:', err);
      
      // Dismiss loading toast on error
      toast.dismiss(loadingToastId);
      
      const errorMessage = err.response?.data?.message || 'Registration failed';
      setErrors({ submit: errorMessage });
      
      // Handle different types of registration errors
      if (err.response?.status === 409) {
        toast.error('Account already exists', {
          description: 'This username or email is already registered',
          duration: 8000,
          action: {
            label: 'Try Login',
            onClick: () => navigate('/login')
          }
        });
      } else if (err.response?.status === 400) {
        toast.error('Invalid registration data', {
          description: 'Please check your information and try again',
          duration: 6000
        });
      } else if (err.response?.status === 429) {
        toast.warning('Too many registration attempts', {
          description: 'Please wait a moment before trying again',
          duration: 8000
        });
      } else {
        apiToast.error(err, 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            className="absolute top-20 left-10 w-64 h-64 bg-primary-400/10 rounded-full blur-3xl"
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360] 
            }}
            transition={{ 
              duration: 20,
              repeat: Infinity,
              ease: "linear" 
            }}
          />
          <motion.div 
            className="absolute bottom-20 right-10 w-96 h-96 bg-secondary-400/10 rounded-full blur-3xl"
            animate={{ 
              scale: [1.2, 1, 1.2],
              rotate: [360, 180, 0] 
            }}
            transition={{ 
              duration: 25,
              repeat: Infinity,
              ease: "linear" 
            }}
          />
          <motion.div 
            className="absolute top-1/2 left-1/2 w-48 h-48 bg-yellow-400/10 rounded-full blur-2xl"
            animate={{ 
              x: [-100, 100, -100],
              y: [-50, 50, -50] 
            }}
            transition={{ 
              duration: 15,
              repeat: Infinity,
              ease: "easeInOut" 
            }}
          />
        </div>

        {/* Main Content */}
        <div className="relative z-10 min-h-screen px-4 py-12">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen">
              {/* Left Side - Information */}
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="hidden lg:block space-y-8"
              >
                {/* Header */}
                <div>
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full mb-6"
                  >
                    <FaCar className="text-white text-3xl" />
                  </motion.div>
                  <h1 className="text-5xl font-heading font-bold text-white mb-4">
                    Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">RidePe</span>
                  </h1>
                  <p className="text-xl text-gray-300 leading-relaxed">
                    Join thousands of satisfied customers and experience the future of car rentals. 
                    Premium vehicles, seamless booking, and exceptional service.
                  </p>
                </div>

                {/* Features */}
                <div className="space-y-6">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-center space-x-4"
                  >
                    <div className="flex-shrink-0 w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                      <FaShieldAlt className="text-green-400 text-xl" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">Secure & Trusted</h3>
                      <p className="text-gray-400">Your data is protected with bank-level security</p>
                    </div>
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex items-center space-x-4"
                  >
                    <div className="flex-shrink-0 w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
                      <FaRocket className="text-blue-400 text-xl" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">Quick & Easy</h3>
                      <p className="text-gray-400">Book your ride in just a few clicks</p>
                    </div>
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="flex items-center space-x-4"
                  >
                    <div className="flex-shrink-0 w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
                      <FaCheckCircle className="text-purple-400 text-xl" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">Premium Fleet</h3>
                      <p className="text-gray-400">Access to latest and well-maintained vehicles</p>
                    </div>
                  </motion.div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/20">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">10K+</div>
                    <div className="text-gray-400 text-sm">Happy Customers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">500+</div>
                    <div className="text-gray-400 text-sm">Premium Cars</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">50+</div>
                    <div className="text-gray-400 text-sm">Cities</div>
                  </div>
                </div>
              </motion.div>

              {/* Right Side - Registration Form */}
              <motion.div 
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="w-full max-w-md mx-auto lg:max-w-none"
              >
                {/* Mobile Header */}
                <div className="text-center mb-8 lg:hidden">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full mb-4"
                  >
                    <FaCar className="text-white text-2xl" />
                  </motion.div>
                  <h1 className="text-3xl font-heading font-bold text-white mb-2">
                    Join <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">RidePe</span>
                  </h1>
                  <p className="text-gray-300">Create your account and start your journey with us</p>
                </div>

                {/* Registration Form */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 shadow-2xl"
                >
                  {/* Form Header */}
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">Create Your Account</h2>
                    <p className="text-gray-400">Fill in your details to get started</p>
                  </div>
              {errors.submit && (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-200 text-sm"
                >
                  {errors.submit}
                </motion.div>
              )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                {/* Full Name Field */}
                <div className="space-y-2">
                  <label className="block text-white font-medium">Full Name</label>
                  <div className="relative">
                    <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className={`w-full pl-12 pr-4 py-3 bg-white/5 hover:bg-white/10 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:bg-white/15 transition-all duration-300 ${
                        errors.name 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-white/20 hover:border-white/30 focus:ring-primary-500 focus:border-transparent'
                      }`}
                    />
                  </div>
                  {errors.name && (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-red-400 text-sm"
                    >
                      {errors.name}
                    </motion.p>
                  )}
                </div>

                {/* Username Field */}
                <div className="space-y-2">
                  <label className="block text-white font-medium">Username</label>
                  <div className="relative">
                    <FaUserPlus className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Choose a username"
                      className={`w-full pl-12 pr-4 py-3 bg-white/5 hover:bg-white/10 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:bg-white/15 transition-all duration-300 ${
                        errors.username 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-white/20 hover:border-white/30 focus:ring-primary-500 focus:border-transparent'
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

                {/* Email Field */}
                <div className="space-y-2">
                  <label className="block text-white font-medium">Email Address</label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      className={`w-full pl-12 pr-4 py-3 bg-white/5 hover:bg-white/10 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:bg-white/15 transition-all duration-300 ${
                        errors.email 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-white/20 hover:border-white/30 focus:ring-primary-500 focus:border-transparent'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-red-400 text-sm"
                    >
                      {errors.email}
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
                      placeholder="Create a password"
                      className={`w-full pl-12 pr-12 py-3 bg-white/5 hover:bg-white/10 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:bg-white/15 transition-all duration-300 ${
                        errors.password 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-white/20 hover:border-white/30 focus:ring-primary-500 focus:border-transparent'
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

                {/* Confirm Password Field */}
                <div className="space-y-2">
                  <label className="block text-white font-medium">Confirm Password</label>
                  <div className="relative">
                    <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      className={`w-full pl-12 pr-12 py-3 bg-white/5 hover:bg-white/10 border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:bg-white/15 transition-all duration-300 ${
                        errors.confirmPassword 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-white/20 hover:border-white/30 focus:ring-primary-500 focus:border-transparent'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                    >
                      {showConfirmPassword ? <FaEyeSlash className="w-5 h-5" /> : <FaEye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-red-400 text-sm"
                    >
                      {errors.confirmPassword}
                    </motion.p>
                  )}
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full py-3 px-6 rounded-xl font-semibold text-white transition-all duration-300 ${
                    loading 
                      ? 'bg-gray-600 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 hover:shadow-glow-pink transform hover:-translate-y-0.5'
                  }`}
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Creating Account...</span>
                    </div>
                  ) : (
                    'Create Account'
                  )}
                </motion.button>
              </form>

                  {/* Login Link */}
                  <div className="mt-6 text-center">
                    <p className="text-gray-300">
                      Already have an account?{' '}
                      <Link 
                        to="/login" 
                        className="text-primary-400 hover:text-primary-300 font-medium transition-colors hover:underline"
                      >
                        Sign in here
                      </Link>
                    </p>
                  </div>

                  {/* Trust Indicators */}
                  <div className="mt-8 pt-6 border-t border-white/20">
                    <div className="flex items-center justify-center space-x-6 text-gray-400 text-sm">
                      <div className="flex items-center space-x-2">
                        <FaShieldAlt className="text-green-400" />
                        <span>Secure</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FaCheckCircle className="text-blue-400" />
                        <span>Verified</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FaRocket className="text-purple-400" />
                        <span>Fast Setup</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Register;
