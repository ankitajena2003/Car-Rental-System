import React from 'react';
import { motion } from 'framer-motion';
import { FaCar, FaCalendar, FaMapMarkerAlt, FaUser, FaPhone, FaEnvelope, FaRupeeSign } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const BookingReceipt = ({ booking, car }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateDuration = () => {
    const pickup = new Date(booking.pickupDateTime);
    const returnDate = new Date(booking.returnDateTime);
    const diffTime = Math.abs(returnDate - pickup);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const calculateTotal = () => {
    const days = calculateDuration();
    return car.pricePerDay * days;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg overflow-hidden"
      id="booking-receipt"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">RidePe</h1>
            <p className="text-primary-100">Drive the future with style and comfort</p>
          </div>
          <div className="text-right">
            <p className="text-primary-100">Receipt #</p>
            <p className="font-mono text-lg">{booking._id?.toString().slice(-8).toUpperCase()}</p>
          </div>
        </div>
      </div>

      {/* Booking Status */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-600 font-semibold text-lg">Booking Confirmed ✅</span>
        </div>
        <p className="text-center text-gray-600 mt-2">Your booking was successfully processed!</p>
      </div>

      {/* Car Details */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <FaCar className="mr-2 text-primary-600" />
          Vehicle Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Model:</span>
                <span className="font-medium">{car.make} {car.model}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Year:</span>
                <span className="font-medium">{car.year}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fuel Type:</span>
                <span className="font-medium">{car.fuelType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Seats:</span>
                <span className="font-medium">{car.seats}</span>
              </div>
            </div>
          </div>
          <div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Price per Day:</span>
                <span className="font-medium">₹{car.pricePerDay}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{calculateDuration()} days</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span className="text-gray-800">Total Amount:</span>
                <span className="text-primary-600">₹{calculateTotal()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Details */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <FaCalendar className="mr-2 text-primary-600" />
          Booking Information
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Pickup Date & Time:</span>
            <span className="font-medium">{formatDate(booking.pickupDateTime)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Return Date & Time:</span>
            <span className="font-medium">{formatDate(booking.returnDateTime)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Status:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              booking.status === 'approved' ? 'bg-green-100 text-green-800' :
              booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Customer Details */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <FaUser className="mr-2 text-primary-600" />
          Customer Information
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Full Name:</span>
            <span className="font-medium">{booking.fullName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Email:</span>
            <span className="font-medium">{booking.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Mobile:</span>
            <span className="font-medium">{booking.mobile}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Location:</span>
            <span className="font-medium">{booking.location}</span>
          </div>
        </div>
      </div>

      {/* Pickup Location */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <FaMapMarkerAlt className="mr-2 text-primary-600" />
          Pickup Location
        </h2>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="font-medium text-gray-800">Plot No-220, Rasulgarh, Bhubaneswar</p>
          <p className="text-gray-600">PIN: 751003, Odisha, India</p>
          <p className="text-sm text-primary-600 mt-2">🚗 Please pick up your car at the office during working hours.</p>
        </div>
      </div>

      {/* Required Documents */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Required Documents</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {["Aadhar Card", "Driving Licence", "4 Passport Size Photos"].map((doc, index) => (
            <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
              <span className="text-yellow-800 font-medium">{doc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="p-6 bg-gray-50">
        <div className="text-center">
          <h3 className="text-lg font-bold text-gray-800 mb-2">Thank You for Choosing RidePe!</h3>
          <p className="text-gray-600 mb-4">For any queries, contact us:</p>
          <div className="flex flex-wrap justify-center space-x-6 text-sm text-gray-600">
            <span className="flex items-center">
              <FaPhone className="mr-1" />
              +91 98765 43210
            </span>
            <span className="flex items-center">
              <FaEnvelope className="mr-1" />
              support@ridepe.com
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BookingReceipt;
