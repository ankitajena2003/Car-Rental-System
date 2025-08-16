import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { motion, useScroll, useTransform } from "framer-motion";
import { FloatingCars, CarRace, MovingCar } from '../components/CarAnimation';
import Slider from "react-slick";
import { 
  FaCarSide, 
  FaCar,
  FaWallet, 
  FaHeadset, 
  FaShieldAlt,
  FaStar,
  FaPlay,
  FaChevronRight,
  FaUsers,
  FaGlobeAsia,
  FaAward,
  FaQuoteLeft,
  FaArrowRight
} from "react-icons/fa";
import Car1 from "../assets/Car1b.jpg";
import Car2 from "../assets/Car2b.jpg";
import Car3 from "../assets/Car3b.jpg";
import Car4 from "../assets/Car4b.jpg";

const Home = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);

  const heroFeatures = [
    { icon: FaCarSide, title: "Premium Fleet", description: "Latest models with advanced features" },
    { icon: FaShieldAlt, title: "Trusted & Safe", description: "Verified vehicles and secure bookings" },
    { icon: FaHeadset, title: "24/7 Support", description: "Round-the-clock customer assistance" },
    { icon: FaWallet, title: "Best Prices", description: "Competitive rates with no hidden fees" }
  ];

  const stats = [
    { icon: FaUsers, number: "10,000+", label: "Happy Customers" },
    { icon: FaCarSide, number: "500+", label: "Vehicles Available" },
    { icon: FaGlobeAsia, number: "50+", label: "Cities Covered" },
    { icon: FaAward, number: "5+", label: "Years of Excellence" }
  ];

  const featuredCars = [
    {
      id: 1,
      image: Car1,
      name: "BMW 3 Series",
      price: "2900",
      rating: 4.8,
      location: "Delhi",
      features: ["Automatic", "5 Seats", "Petrol"]
    },
    {
      id: 2,
      image: Car2,
      name: "Mahindra Thar",
      price: "2000",
      rating: 4.6,
      location: "Mumbai",
      features: ["Manual", "4 Seats", "Diesel"]
    },
    {
      id: 3,
      image: Car3,
      name: "Toyota Camry",
      price: "3500",
      rating: 4.9,
      location: "Bangalore",
      features: ["Automatic", "5 Seats", "Hybrid"]
    }
  ];

  const testimonials = [
    {
      name: "Ananya Sharma",
      location: "Pune, India",
      rating: 5,
      comment: "Exceptional service! The booking process was seamless and the car was in perfect condition. Highly recommend RidePe!",
      avatar: "https://i.pravatar.cc/80?img=5"
    },
    {
      name: "Ravi Kumar",
      location: "Bhubaneswar, Odisha",
      rating: 5,
      comment: "Great value for money! Clean cars, professional service, and transparent pricing. Will definitely use again.",
      avatar: "https://i.pravatar.cc/80?img=11"
    },
    {
      name: "Priya Mehta",
      location: "Delhi, India",
      rating: 5,
      comment: "Outstanding experience from start to finish. The customer support team was incredibly helpful throughout my journey.",
      avatar: "https://i.pravatar.cc/80?img=32"
    }
  ];

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    fade: true
  };

  return (
    <Layout>
      <div className="overflow-hidden">
        {/* Hero Section */}
        <section className="relative min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 overflow-hidden">
          {/* Floating Cars Animation */}
          <FloatingCars />
          
          {/* Animated Background Elements */}
          <div className="absolute inset-0">
            <motion.div 
              className="absolute top-20 left-10 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl"
              animate={{ 
                scale: [1, 1.2, 1],
                x: [0, 100, 0],
                y: [0, -50, 0]
              }}
              transition={{ 
                duration: 20,
                repeat: Infinity,
                ease: "easeInOut" 
              }}
            />
            <motion.div 
              className="absolute bottom-20 right-10 w-64 h-64 bg-secondary-400/10 rounded-full blur-3xl"
              animate={{ 
                scale: [1.2, 1, 1.2],
                rotate: [0, 180, 360] 
              }}
              transition={{ 
                duration: 25,
                repeat: Infinity,
                ease: "linear" 
              }}
            />
            <motion.div 
              className="absolute top-1/2 left-1/3 w-48 h-48 bg-yellow-400/10 rounded-full blur-2xl"
              animate={{ 
                x: [-50, 50, -50],
                y: [-30, 30, -30],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 15,
                repeat: Infinity,
                ease: "easeInOut" 
              }}
            />
          </div>

          <div className="relative z-10 pt-20 pb-16">
            <div className="max-w-7xl mx-auto px-4">
              <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen py-12">
                {/* Hero Content */}
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                  className="space-y-8"
                >
                  <div className="space-y-6">
                    <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1, duration: 0.6 }}
                    className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-primary-500/20 to-secondary-500/20 border border-primary-500/30 rounded-full text-primary-300 text-sm font-medium mb-6"
                    >
                    <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                    🚗 Premium Car Rental Service
                    </motion.div>

                    <motion.h1 
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.8 }}
                    className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold text-white leading-tight"
                    >
                    Drive Your Dreams with
                      <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400 animate-gradient">
                      RidePe
                    </span>
                    </motion.h1>
                    
                    <motion.p 
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.8 }}
                      className="text-xl text-gray-300 leading-relaxed max-w-lg"
                    >
                      Experience the future of car rentals with our premium fleet, cutting-edge technology, 
                      and exceptional service. From luxury sedans to adventure SUVs - your perfect ride awaits.
                    </motion.p>

                    {/* Key Features */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5, duration: 0.8 }}
                      className="flex flex-wrap gap-6 text-gray-300"
                    >
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                          <span className="text-green-400 text-sm">✓</span>
                        </div>
                        <span className="text-sm font-medium">500+ Verified Cars</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center">
                          <span className="text-blue-400 text-sm">⚡</span>
                        </div>
                        <span className="text-sm font-medium">Instant Booking</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center">
                          <span className="text-purple-400 text-sm">★</span>
                        </div>
                        <span className="text-sm font-medium">4.8/5 Rating</span>
                      </div>
                    </motion.div>
                  </div>

                  {/* CTA Buttons */}
                  <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="flex flex-col sm:flex-row gap-4"
                  >
                    <motion.button
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => navigate('/cars')}
                      className="group relative bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-2xl overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                      <FaCar className="group-hover:rotate-12 transition-transform duration-300" />
                      <span>Explore Our Fleet</span>
                      <FaArrowRight className="group-hover:translate-x-1 transition-transform duration-300" />
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => navigate('/about')}
                      className="group relative bg-white/10 hover:bg-white/20 border-2 border-white/30 hover:border-white/50 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center justify-center space-x-2 backdrop-blur-lg overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-primary-400/0 via-primary-400/10 to-primary-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                      <FaArrowRight className="group-hover:scale-110 transition-transform duration-300" />
                      <span>Learn More</span>
                    </motion.button>
                  </motion.div>

                  {/* Trust Indicators */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7, duration: 0.8 }}
                    className="flex items-center justify-center space-x-8 text-gray-400 text-sm pt-6"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-primary-400">🛡️</span>
                      <span>Fully Insured</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-green-400">🔒</span>
                      <span>Secure Payment</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-blue-400">⚡</span>
                      <span>24/7 Support</span>
                    </div>
                  </motion.div>

                  {/* Hero Features */}
                  <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.8 }}
                    className="grid grid-cols-2 gap-4 pt-8"
                  >
                    {heroFeatures.map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1 + index * 0.1 }}
                        className="flex items-center space-x-3 p-4 bg-white/10 backdrop-blur-lg rounded-lg border border-white/20"
                      >
                        <div className="flex-shrink-0 w-10 h-10 bg-primary-500/20 rounded-lg flex items-center justify-center">
                          <feature.icon className="text-primary-400 text-lg" />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold text-sm">{feature.title}</h3>
                          <p className="text-gray-400 text-xs">{feature.description}</p>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>

                {/* Hero Visual */}
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="relative"
                >
                  <div className="relative bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20">
                    <div className="relative overflow-hidden rounded-2xl">
                      <Slider {...sliderSettings}>
                        {featuredCars.map((car, index) => (
                          <div key={index} className="outline-none">
                            <div className="relative">
                              <img 
                                src={car.image} 
                                alt={car.name}
                                className="w-full h-64 object-cover rounded-xl"
                              />
                              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                                <div className="flex items-center space-x-1">
                                  <FaStar className="text-yellow-500 w-4 h-4" />
                                  <span className="text-gray-800 font-semibold text-sm">{car.rating}</span>
                                </div>
                              </div>
                              <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-4">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <h3 className="font-bold text-gray-800">{car.name}</h3>
                                    <p className="text-gray-600 text-sm">{car.location}</p>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-2xl font-bold text-primary-600">₹{car.price}</span>
                                    <span className="text-gray-600 text-sm">/day</span>
                                  </div>
                                </div>
                                <div className="flex space-x-2">
                                  {car.features.map((feature, idx) => (
                                    <span key={idx} className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                                      {feature}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </Slider>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20 bg-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-50 to-secondary-50"></div>
          
          {/* Car Race Animation */}
          <div className="absolute bottom-0 left-0 w-full opacity-30">
            <CarRace />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-gray-900 mb-4">
                Trusted by Thousands
              </h2>
              <p className="text-xl text-gray-600">Join our growing community of satisfied customers</p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="text-center group"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl mb-4 group-hover:scale-110 transition-transform duration-300">
                    <stat.icon className="text-white text-2xl" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{stat.number}</div>
                  <div className="text-gray-600 font-medium">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section className="py-20 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <motion.div 
              className="absolute top-20 right-20 w-64 h-64 bg-primary-400 rounded-full blur-3xl"
              animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
                Why Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">RidePe?</span>
              </h2>
              <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                Experience the difference with our premium car rental services
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { 
                  icon: FaCarSide, 
                  title: "Premium Fleet", 
                  description: "Latest model vehicles with advanced safety features and comfort amenities for every journey.",
                  color: "text-blue-400"
                },
                { 
                  icon: FaWallet, 
                  title: "Best Prices", 
                  description: "Competitive rates with transparent pricing and no hidden fees. Get the best value for your money.",
                  color: "text-green-400"
                },
                { 
                  icon: FaHeadset, 
                  title: "24/7 Support", 
                  description: "Round-the-clock customer assistance to help you with any queries or emergency situations.",
                  color: "text-purple-400"
                },
                { 
                  icon: FaShieldAlt, 
                  title: "Safe & Secure", 
                  description: "Verified vehicles, secure payments, and comprehensive insurance coverage for peace of mind.",
                  color: "text-red-400"
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="group bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105"
                >
                  <div className={`inline-flex items-center justify-center w-12 h-12 ${feature.color} bg-white/10 rounded-xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="text-2xl" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-300 leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Cars Section */}
        <section className="py-20 bg-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-gray-900 mb-4">
                Featured <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600">Vehicles</span>
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Discover our most popular and highly-rated vehicles
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredCars.map((car, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 overflow-hidden border border-gray-100"
                >
                  <div className="relative overflow-hidden">
                    <img 
                      src={car.image} 
                      alt={car.name}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                      <div className="flex items-center space-x-1">
                        <FaStar className="text-yellow-500 w-4 h-4" />
                        <span className="text-gray-800 font-semibold text-sm">{car.rating}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{car.name}</h3>
                    <p className="text-gray-600 mb-4">{car.location}</p>
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex space-x-2">
                        {car.features.map((feature, idx) => (
                          <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-2xl font-bold text-primary-600">₹{car.price}</span>
                        <span className="text-gray-600">/day</span>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/cars')}
                        className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300"
                      >
                        Book Now
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mt-12"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/cars')}
                className="group bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 mx-auto"
              >
                <span>View All Cars</span>
                <FaChevronRight className="group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-gray-900 mb-4">
                What Our Customers Say
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Real experiences from real customers who trust RidePe
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
                >
                  <div className="flex items-center mb-4">
                    <img 
                      src={testimonial.avatar} 
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full mr-4"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                      <p className="text-gray-600 text-sm">{testimonial.location}</p>
                    </div>
                  </div>
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <FaStar key={i} className="text-yellow-500 w-4 h-4" />
                    ))}
                  </div>
                  <FaQuoteLeft className="text-primary-300 text-2xl mb-2" />
                  <p className="text-gray-700 italic leading-relaxed">{testimonial.comment}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-primary-600 to-secondary-600 relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-6">
                Ready to Start Your Journey?
              </h2>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Join thousands of satisfied customers and experience the future of car rentals with RidePe.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/cars')}
                  className="bg-white text-primary-600 px-8 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <FaCarSide />
                  <span>Browse Cars</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/register')}
                  className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-primary-600 transition-all duration-300"
                >
                  Get Started
                </motion.button>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Home;
