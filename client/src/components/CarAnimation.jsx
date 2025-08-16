import React from 'react';
import { motion } from 'framer-motion';

// Floating Car Icons Component
export const FloatingCars = ({ className = "" }) => {
  const cars = [
    { emoji: '🚗', delay: 0, x: '10%', y: '20%' },
    { emoji: '🚙', delay: 1, x: '80%', y: '40%' },
    { emoji: '🚘', delay: 2, x: '25%', y: '70%' },
    { emoji: '🚖', delay: 3, x: '70%', y: '80%' },
    { emoji: '🚐', delay: 4, x: '45%', y: '15%' },
    { emoji: '🚕', delay: 5, x: '90%', y: '60%' },
  ];

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      {cars.map((car, index) => (
        <motion.div
          key={index}
          className="absolute text-4xl opacity-5"
          style={{ left: car.x, top: car.y }}
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, -5, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 6 + Math.random() * 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: car.delay,
          }}
        >
          {car.emoji}
        </motion.div>
      ))}
    </div>
  );
};

// Moving Car Component
export const MovingCar = ({ direction = 'right', className = "" }) => {
  return (
    <motion.div
      className={`text-6xl ${className}`}
      animate={{
        x: direction === 'right' ? ['0%', '100%'] : ['100%', '0%'],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      {direction === 'right' ? '🚗' : '🚙'}
    </motion.div>
  );
};

// Car Loading Spinner
export const CarLoader = ({ size = 'md', className = "" }) => {
  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl'
  };

  return (
    <motion.div
      className={`${sizeClasses[size]} ${className}`}
      animate={{
        x: [-20, 20, -20],
        rotate: [0, 360],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      🚗
    </motion.div>
  );
};

// Bouncing Cars
export const BouncingCars = ({ count = 3, className = "" }) => {
  const cars = ['🚗', '🚙', '🚘'];
  
  return (
    <div className={`flex space-x-4 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          className="text-3xl"
          animate={{
            y: [0, -30, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: index * 0.2,
          }}
        >
          {cars[index % cars.length]}
        </motion.div>
      ))}
    </div>
  );
};

// Car Racing Animation
export const CarRace = ({ className = "" }) => {
  return (
    <div className={`relative h-20 overflow-hidden ${className}`}>
      <motion.div
        className="absolute text-4xl"
        initial={{ x: '-100%' }}
        animate={{ x: '120%' }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "linear",
          delay: 0,
        }}
      >
        🚗
      </motion.div>
      <motion.div
        className="absolute text-4xl top-8"
        initial={{ x: '-100%' }}
        animate={{ x: '120%' }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          ease: "linear",
          delay: 1,
        }}
      >
        🚙
      </motion.div>
      <motion.div
        className="absolute text-4xl top-4"
        initial={{ x: '-100%' }}
        animate={{ x: '120%' }}
        transition={{
          duration: 3.5,
          repeat: Infinity,
          ease: "linear",
          delay: 0.5,
        }}
      >
        🚘
      </motion.div>
    </div>
  );
};

// Driving Path Animation
export const DrivingPath = ({ className = "" }) => {
  return (
    <motion.div
      className={`text-5xl ${className}`}
      animate={{
        x: [0, 100, 200, 100, 0],
        y: [0, -20, 0, 20, 0],
        rotate: [0, 10, 0, -10, 0],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      🚗
    </motion.div>
  );
};

export default {
  FloatingCars,
  MovingCar,
  CarLoader,
  BouncingCars,
  CarRace,
  DrivingPath,
};
