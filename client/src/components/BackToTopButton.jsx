import React, { useEffect, useState } from 'react';
import { IoIosArrowUp } from 'react-icons/io';
import { FaCarSide } from 'react-icons/fa';

const BackToTopButton = () => {
  const [visible, setVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    setIsAnimating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Reset animation after scroll finishes
    setTimeout(() => {
      setIsAnimating(false);
    }, 1500);
  };

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 transition-all duration-500 ${
        visible ? 'opacity-100 transform translate-y-0' : 'opacity-0 pointer-events-none transform translate-y-10'
      }`}
    >
      <div className="relative group">
        {/* Enhanced Tooltip */}
        <div className="absolute bottom-full right-1/2 translate-x-1/2 mb-3 px-3 py-2 rounded-lg text-sm text-white bg-gray-900/90 backdrop-blur-md border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap shadow-lg">
          <span className="font-medium">Back to Top</span>
          <div className="absolute top-full right-1/2 translate-x-1/2 border-4 border-transparent border-t-gray-900/90"></div>
        </div>

        {/* Main Button */}
        <button
          onClick={scrollToTop}
          className={`relative p-4 rounded-full bg-gradient-to-br from-primary-500 via-secondary-500 to-primary-600 text-white shadow-xl hover:shadow-glow-pink transition-all duration-300 hover:scale-110 group ${
            isAnimating ? 'animate-pulse' : 'animate-float'
          }`}
        >
          {/* Car Icon with Animation */}
          <div className={`text-2xl transition-transform duration-300 ${isAnimating ? 'animate-bounce' : ''}`}>
            <FaCarSide className="drop-shadow-sm" />
          </div>

          {/* Animated Speed Lines */}
          <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-8 h-0.5 bg-white/40 rounded-full animate-pulseTrail"></div>
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-0.5 bg-white/30 rounded-full animate-pulseTrail delay-100"></div>
          <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-4 h-0.5 bg-white/20 rounded-full animate-pulseTrail delay-200"></div>

          {/* Glow Effect */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 opacity-0 group-hover:opacity-50 transition-opacity duration-300 blur-md"></div>
          
          {/* Progress Ring */}
          <div className="absolute inset-0 rounded-full border-2 border-white/20 group-hover:border-white/40 transition-colors duration-300"></div>
        </button>

        {/* Additional Floating Elements */}
        <div className="absolute -top-2 -right-2 w-3 h-3 bg-yellow-400 rounded-full opacity-60 animate-ping"></div>
        <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-blue-400 rounded-full opacity-40 animate-pulse delay-500"></div>
      </div>
    </div>
  );
};

export default BackToTopButton;
