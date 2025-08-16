import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import { toast, carToast } from '../utils/toast';
import {
    FaCheckCircle,
    FaCarSide,
    FaPrint,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaPhone,
    FaEnvelope,
    FaDownload,
    FaCar,
    FaHome,
    FaEye
} from 'react-icons/fa';
import jsPDF from 'jspdf';

const BookingSuccess = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [carDetails, setCarDetails] = useState(null);
    const [bookingDetails, setBookingDetails] = useState(null);

    useEffect(() => {
        const carData = location?.state?.car;
        const bookingData = location?.state?.booking;

        if (carData) {
            setCarDetails(carData);
            localStorage.setItem('bookedCar', JSON.stringify(carData));

            // Show booking success toast with high priority
            toast.queue.high('success', 'Booking Confirmed!', {
                description: `Your ${carData.make} ${carData.model} has been successfully booked.`,
                duration: 8000,
            });

            // Schedule pickup reminder
            if (bookingData?.pickupDateTime) {
                const pickupTime = new Date(bookingData.pickupDateTime).toLocaleString();
                setTimeout(() => {
                    carToast.reminderPickup(`${carData.make} ${carData.model}`, pickupTime);
                }, 2000);
            }
        } else {
            const saved = localStorage.getItem('bookedCar');
            if (saved) setCarDetails(JSON.parse(saved));
        }

        if (bookingData) {
            setBookingDetails(bookingData);
            localStorage.setItem('bookingDetails', JSON.stringify(bookingData));
        } else {
            const savedBooking = localStorage.getItem('bookingDetails');
            if (savedBooking) setBookingDetails(JSON.parse(savedBooking));
        }

        // Clean up localStorage after 10 minutes
        const timeout = setTimeout(() => {
            localStorage.removeItem('bookedCar');
            localStorage.removeItem('bookingDetails');
        }, 10 * 60 * 1000);

        return () => clearTimeout(timeout);
    }, [location]);

    const handlePrint = () => {
        window.print();
    };

    const generatePDF = () => {
        const generatePromise = new Promise((resolve, reject) => {
            try {
                const pdf = new jsPDF();

                // Header
                pdf.setFontSize(20);
                pdf.setTextColor(40, 116, 166);
                pdf.text('RidePe - Booking Confirmation', 20, 30);

                // Booking details
                pdf.setFontSize(12);
                pdf.setTextColor(0, 0, 0);
                pdf.text('Booking Confirmed Successfully!', 20, 50);

                if (carDetails) {
                    pdf.text(`Car: ${carDetails.make} ${carDetails.model}`, 20, 70);
                    pdf.text(`Year: ${carDetails.year}`, 20, 85);
                    pdf.text(`Price per day: ₹${carDetails.pricePerDay}`, 20, 100);
                }

                if (bookingDetails) {
                    pdf.text(`Booking ID: ${bookingDetails._id || 'N/A'}`, 20, 120);
                    pdf.text(`Customer: ${bookingDetails.fullName || 'N/A'}`, 20, 135);
                    pdf.text(`Contact: ${bookingDetails.mobile || 'N/A'}`, 20, 150);
                    pdf.text(`Email: ${bookingDetails.email || 'N/A'}`, 20, 165);
                }

                // Footer
                pdf.text('Thank you for choosing RidePe!', 20, 200);
                pdf.text('Contact us: +91 98765 43210 | support@ridepe.com', 20, 215);

                pdf.save('booking-confirmation.pdf');
                resolve();
            } catch (error) {
                reject(error);
            }
        });

        toast.promise(generatePromise, {
            loading: 'Generating PDF...',
            success: 'PDF downloaded successfully!',
            error: 'Failed to generate PDF. Please try again.',
        });
    };

    if (!carDetails) {
        return (
            <Layout>
                <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
                    <div className="text-center text-white">
                        <h2 className="text-2xl font-bold mb-4">No booking details found</h2>
                        <button
                            onClick={() => navigate('/cars')}
                            className="bg-primary-600 hover:bg-primary-700 px-6 py-3 rounded-lg transition-colors"
                        >
                            Browse Cars
                        </button>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
                {/* Animated Background Elements */}
                <div className="absolute inset-0 overflow-hidden">
                    <motion.div
                        className="absolute top-20 left-10 w-64 h-64 bg-green-400/10 rounded-full blur-3xl"
                        animate={{
                            scale: [1, 1.2, 1],
                            rotate: [0, 360, 0]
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
                            x: [0, 30, 0],
                            y: [0, -20, 0]
                        }}
                        transition={{
                            duration: 25,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />
                </div>

                {/* Main Content */}
                <div className="relative z-10 pt-20 pb-16 px-4">
                    <div className="max-w-4xl mx-auto">
                        {/* Success Header */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8, type: "spring", stiffness: 200 }}
                            className="text-center mb-12"
                        >
                            <div className="inline-flex items-center justify-center w-24 h-24 bg-green-500 rounded-full mb-6">
                                <FaCheckCircle className="text-white text-4xl" />
                            </div>
                            <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">
                                Booking Confirmed!
                            </h1>
                            <p className="text-xl text-gray-300">
                                Your car rental has been successfully booked. Get ready for an amazing journey!
                            </p>
                        </motion.div>

                        <div className="grid lg:grid-cols-2 gap-8">
                            {/* Car Details */}
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8, delay: 0.3 }}
                                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6"
                            >
                                <div className="flex items-center mb-6">
                                    <FaCarSide className="text-primary-400 text-2xl mr-3" />
                                    <h2 className="text-2xl font-bold text-white">Your Vehicle</h2>
                                </div>

                                <div className="mb-6">
                                    <img
                                        src={carDetails.image}
                                        alt={`${carDetails.make} ${carDetails.model}`}
                                        className="w-full h-48 object-cover rounded-xl"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center py-2 border-b border-white/10">
                                        <span className="text-gray-300">Vehicle</span>
                                        <span className="text-white font-semibold">{carDetails.make} {carDetails.model}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b border-white/10">
                                        <span className="text-gray-300">Year</span>
                                        <span className="text-white font-semibold">{carDetails.year}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b border-white/10">
                                        <span className="text-gray-300">Fuel Type</span>
                                        <span className="text-white font-semibold">{carDetails.fuelType}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b border-white/10">
                                        <span className="text-gray-300">Seats</span>
                                        <span className="text-white font-semibold">{carDetails.seats}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-gray-300">Price per Day</span>
                                        <span className="text-green-400 font-bold text-lg">₹{carDetails.pricePerDay}</span>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Booking Information */}
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8, delay: 0.4 }}
                                className="space-y-6"
                            >
                                {/* Next Steps */}
                                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
                                    <h3 className="text-xl font-bold text-white mb-4">What's Next?</h3>
                                    <div className="space-y-4">
                                        <div className="flex items-start space-x-3">
                                            <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center text-white text-sm font-bold">1</div>
                                            <div>
                                                <p className="text-white font-medium">Confirmation Email</p>
                                                <p className="text-gray-300 text-sm">Check your email for detailed booking confirmation</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start space-x-3">
                                            <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center text-white text-sm font-bold">2</div>
                                            <div>
                                                <p className="text-white font-medium">Admin Approval</p>
                                                <p className="text-gray-300 text-sm">Our team will review and approve your booking</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start space-x-3">
                                            <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center text-white text-sm font-bold">3</div>
                                            <div>
                                                <p className="text-white font-medium">Pick up your car</p>
                                                <p className="text-gray-300 text-sm">Visit our location at the scheduled time</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Contact Information */}
                                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
                                    <h3 className="text-xl font-bold text-white mb-4">Need Help?</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-3">
                                            <FaPhone className="text-green-400 w-5 h-5" />
                                            <span className="text-white">+91 98765 43210</span>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <FaEnvelope className="text-blue-400 w-5 h-5" />
                                            <span className="text-white">support@ridepe.com</span>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <FaMapMarkerAlt className="text-red-400 w-5 h-5" />
                                            <span className="text-white">Mumbai, Maharashtra</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="space-y-4">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={generatePDF}
                                        className="w-full bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2"
                                    >
                                        <FaDownload className="w-5 h-5" />
                                        <span>Download PDF</span>
                                    </motion.button>

                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={handlePrint}
                                        className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2"
                                    >
                                        <FaPrint className="w-5 h-5" />
                                        <span>Print Confirmation</span>
                                    </motion.button>

                                    <div className="grid grid-cols-2 gap-4">
                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => {
                                                toast.action(
                                                    'View all your bookings?',
                                                    'Go to My Bookings',
                                                    () => navigate('/my-bookings'),
                                                    {
                                                        description: 'Track and manage your car rentals',
                                                    }
                                                );
                                            }}
                                            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2"
                                        >
                                            <FaEye className="w-4 h-4" />
                                            <span>My Bookings</span>
                                        </motion.button>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => {
                                                toast.action(
                                                    'Continue browsing?',
                                                    'Go Home',
                                                    () => navigate('/'),
                                                    {
                                                        description: 'Explore more cars and services',
                                                    }
                                                );
                                            }}
                                            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2"
                                        >
                                            <FaHome className="w-4 h-4" />
                                            <span>Home</span>
                                        </motion.button>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Thank You Message */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.6 }}
                            className="mt-12 text-center"
                        >
                            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8">
                                <h3 className="text-2xl font-bold text-white mb-4">Thank You for Choosing RidePe!</h3>
                                <p className="text-gray-300 leading-relaxed">
                                    We're excited to be part of your journey. Our team is committed to providing you with
                                    an exceptional car rental experience. Have a safe and enjoyable trip!
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default BookingSuccess;
