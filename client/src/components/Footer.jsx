import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaCarSide, FaGithub, FaLinkedin, FaInstagram, FaEnvelope, FaPhone, FaMapMarkerAlt, FaArrowUp } from "react-icons/fa";
import { toast } from '../utils/toast';
import { subscribeNewsletter } from '../services/api';

const Footer = () => {
  const [email, setEmail] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast.error("Please enter an email address.");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setSubscribing(true);
    const loadingToast = toast.loading('Subscribing to newsletter...');

    try {
      const response = await subscribeNewsletter({ email });
      toast.dismiss(loadingToast);
      
      toast.success("Successfully subscribed!", {
        description: response.data.message,
        duration: 5000,
      });
      
      setEmail("");
    } catch (error) {
      toast.dismiss(loadingToast);
      console.error('Newsletter subscription error:', error);
      
      const errorMessage = error.response?.data?.message || 'Failed to subscribe. Please try again.';
      toast.error("Subscription failed", {
        description: errorMessage,
        duration: 5000,
      });
    } finally {
      setSubscribing(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="w-full bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white relative overflow-hidden mt-auto">
        {/* Enhanced Decorative Background Elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-20 h-20 bg-primary-400 rounded-full blur-xl animate-float"></div>
          <div className="absolute bottom-20 right-20 w-32 h-32 bg-secondary-400 rounded-full blur-2xl animate-float-slow"></div>
          <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-primary-300 rounded-full blur-lg animate-float-fast"></div>
          <div className="absolute top-20 right-1/4 w-12 h-12 bg-yellow-400 rounded-full blur-lg animate-float"></div>
          <div className="absolute bottom-40 left-1/4 w-24 h-24 bg-green-400 rounded-full blur-xl animate-float-slow"></div>
        </div>

        {/* Animated Car Trail */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-500 animate-pulse"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <FaCarSide className="text-3xl text-primary-400" />
              <h3 className="text-2xl font-heading font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
                RidePe
              </h3>
            </div>
            <p className="text-gray-300 leading-relaxed">
              Drive the future with style and comfort. Experience premium car rentals with unmatched service quality.
            </p>
            <div className="flex space-x-4">
              <a href="https://github.com/eleenajena19" target="_blank" rel="noopener noreferrer" 
                 className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors duration-300">
                <FaGithub className="w-5 h-5" />
              </a>
              <a href="https://www.linkedin.com/in/eleenajena/" target="_blank" rel="noopener noreferrer"
                 className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors duration-300">
                <FaLinkedin className="w-5 h-5" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                 className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors duration-300">
                <FaInstagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { to: "/", label: "Home" },
                { to: "/cars", label: "Browse Cars" },
                { to: "/about", label: "About Us" },
                { to: "/contact", label: "Contact" }
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link 
                    to={to} 
                    className="text-gray-300 hover:text-primary-400 transition-colors duration-300 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Contact Info</h4>
            <div className="space-y-3 text-gray-300">
              <div className="flex items-center space-x-3">
                <FaPhone className="text-primary-400 w-4 h-4" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center space-x-3">
                <FaEnvelope className="text-primary-400 w-4 h-4" />
                <span>support@ridepe.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <FaMapMarkerAlt className="text-primary-400 w-4 h-4" />
                <span>Mumbai, Maharashtra, India</span>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Stay Updated</h4>
            <p className="text-gray-300 text-sm">Subscribe to get special offers and updates.</p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={subscribing}
                className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-glow-pink disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
              >
                {subscribing ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                    <span>Subscribing...</span>
                  </>
                ) : (
                  <span>Subscribe</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Featured Services */}
        <div className="mt-12 py-8 border-t border-white/10">
          <h4 className="text-center text-xl font-semibold text-white mb-6">Why Choose RidePe?</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-2">
              <div className="w-12 h-12 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto">
                <FaCarSide className="text-primary-400 w-6 h-6" />
              </div>
              <h5 className="font-semibold text-white">Premium Fleet</h5>
              <p className="text-gray-300 text-sm">Latest models with top safety features</p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                <FaPhone className="text-green-400 w-6 h-6" />
              </div>
              <h5 className="font-semibold text-white">24/7 Support</h5>
              <p className="text-gray-300 text-sm">Round-the-clock customer assistance</p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto">
                <FaMapMarkerAlt className="text-yellow-400 w-6 h-6" />
              </div>
              <h5 className="font-semibold text-white">Easy Pickup</h5>
              <p className="text-gray-300 text-sm">Multiple convenient locations</p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto">
                <FaEnvelope className="text-purple-400 w-6 h-6" />
              </div>
              <h5 className="font-semibold text-white">Best Rates</h5>
              <p className="text-gray-300 text-sm">Competitive pricing with no hidden fees</p>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-8 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="hover:text-primary-400 transition-colors hover:underline">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-primary-400 transition-colors hover:underline">Terms of Service</Link>
            <Link to="/contact" className="hover:text-primary-400 transition-colors hover:underline">Support</Link>
          </div>
        </div>
      </div>
    </footer>

    {/* Enhanced Scroll to Top Button */}
    {showScrollTop && (
      <button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 z-50 group bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 hover:shadow-glow-pink"
        aria-label="Scroll to top"
      >
        <FaArrowUp className="w-5 h-5 group-hover:animate-bounce" />
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary-400 to-secondary-400 opacity-0 group-hover:opacity-30 transition-opacity duration-300 blur-md"></div>
      </button>
    )}
    </>
  );
};

export default Footer;
