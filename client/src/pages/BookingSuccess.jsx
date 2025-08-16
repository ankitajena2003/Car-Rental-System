import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import BookingReceipt from '../components/BookingReceipt';
import { toast, carToast } from '../utils/toast';
import { downloadReceiptPDF, generateReceiptFromElement } from '../utils/pdfGenerator';
import API from '../services/api';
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
    FaEye,
    FaTimes,
    FaReceipt
} from 'react-icons/fa';

const BookingSuccess = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [carDetails, setCarDetails] = useState(null);
    const [bookingDetails, setBookingDetails] = useState(null);
    const [showReceipt, setShowReceipt] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    useEffect(() => {
        const carData = location?.state?.car;
        const bookingData = location?.state?.booking;

        if (carData) {
            setCarDetails(carData);
            localStorage.setItem('bookedCar', JSON.stringify(carData));

            // Show booking success toast with high priority
            toast.success('Booking Confirmed!', {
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
            
            // Send email confirmation
            sendBookingConfirmationEmail(bookingData, carData);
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

    const sendBookingConfirmationEmail = async (booking, car) => {
        try {
            // This would be implemented on the backend
            // For now, we'll simulate sending an email
            setTimeout(() => {
                setEmailSent(true);
                toast.success('Confirmation email sent!', {
                    description: 'Check your inbox for booking receipt and details.',
                });
            }, 2000);
        } catch (error) {
            console.error('Failed to send email:', error);
            toast.error('Failed to send confirmation email');
        }
    };

    const handleDownloadPDF = async () => {
        if (!bookingDetails || !carDetails) {
            toast.error('Missing booking details');
            return;
        }

        const success = await downloadReceiptPDF(bookingDetails, carDetails);
        if (success) {
            toast.success('Receipt downloaded successfully!');
        } else {
            toast.error('Failed to download receipt');
        }
    };

    const handlePrintReceipt = () => {
        if (showReceipt) {
            window.print();
        } else {
            setShowReceipt(true);
            setTimeout(() => window.print(), 500);
        }
    };

    const handleViewReceipt = () => {
        setShowReceipt(true);
    };

    const handleCloseReceipt = () => {
        setShowReceipt(false);
    };

    const handleGoHome = () => {
        toast.info('Redirecting to home...', {
            description: 'Thank you for choosing RidePe!'
        });
        setTimeout(() => navigate('/'), 1000);
    };

    const handleGoToBookings = () => {
        toast.info('Viewing your bookings...');
        setTimeout(() => navigate('/my-bookings'), 1000);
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
                            ease: "easeInOut"
                        }}
                    />
                    <motion.div
                        className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl"
                        animate={{
                            scale: [1.2, 1, 1.2],
                            x: [0, 50, 0],
                            y: [0, -30, 0]
                        }}
                        transition={{
                            duration: 25,
                            repeat: Infinity,
                            ease: "linear"
                        }}
                    />
                </div>

                <div className="relative z-10 pt-20 pb-16 px-4">
                    <div className="max-w-4xl mx-auto">
                        {!showReceipt ? (
                            // Success Page View
                            <>
                                {/* Success Header */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8 }}
                                    className="text-center mb-12"
                                >
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                                        className="inline-flex items-center justify-center w-20 h-20 bg-green-500 rounded-full mb-6"
                                    >
                                        <FaCheckCircle className="text-white text-4xl" />
                                    </motion.div>
                                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                                        Booking <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">Confirmed!</span>
                                    </h1>
                                    <p className="text-xl text-gray-300">
                                        Your {carDetails.make} {carDetails.model} has been successfully booked
                                    </p>
                                </motion.div>

                                {/* Booking Summary Card */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3, duration: 0.8 }}
                                    className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 mb-8"
                                >
                                    <div className="grid md:grid-cols-2 gap-8">
                                        {/* Car Details */}
                                        <div>
                                            <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                                                <FaCar className="mr-2 text-primary-400" />
                                                Vehicle Details
                                            </h2>
                                            <div className="space-y-3">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-300">Model:</span>
                                                    <span className="text-white font-medium">{carDetails.make} {carDetails.model}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-300">Year:</span>
                                                    <span className="text-white font-medium">{carDetails.year}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-300">Fuel Type:</span>
                                                    <span className="text-white font-medium">{carDetails.fuelType}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-300">Seats:</span>
                                                    <span className="text-white font-medium">{carDetails.seats}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-300">Price per Day:</span>
                                                    <span className="text-white font-medium">₹{carDetails.pricePerDay}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Pickup Location */}
                                        <div>
                                            <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                                                <FaMapMarkerAlt className="mr-2 text-red-400" />
                                                Pickup Location
                                            </h2>
                                            <div className="bg-white/5 rounded-lg p-4 space-y-2">
                                                <p className="text-white font-medium">Plot No-220, Rasulgarh, Bhubaneswar</p>
                                                <p className="text-gray-300">PIN: 751003, Odisha, India</p>
                                                <p className="text-sm text-primary-400 mt-3">
                                                    🚗 Please pick up your car at the office during working hours.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Required Documents */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4, duration: 0.8 }}
                                    className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-6 mb-8"
                                >
                                    <h2 className="text-xl font-bold text-white mb-4">Required Documents</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {["Aadhar Card", "Driving Licence", "4 Passport Size Photos"].map((doc, index) => (
                                            <div key={index} className="bg-white/10 rounded-lg p-3 text-center">
                                                <span className="text-white font-medium">{doc}</span>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>

                                {/* Action Buttons */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5, duration: 0.8 }}
                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
                                >
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleViewReceipt}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center justify-center space-x-2"
                                    >
                                        <FaEye />
                                        <span>View Receipt</span>
                                    </motion.button>

                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleDownloadPDF}
                                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center justify-center space-x-2"
                                    >
                                        <FaDownload />
                                        <span>Download PDF</span>
                                    </motion.button>

                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handlePrintReceipt}
                                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center justify-center space-x-2"
                                    >
                                        <FaPrint />
                                        <span>Print Receipt</span>
                                    </motion.button>

                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleGoToBookings}
                                        className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center justify-center space-x-2"
                                    >
                                        <FaReceipt />
                                        <span>My Bookings</span>
                                    </motion.button>
                                </motion.div>

                                {/* Contact Information */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.6, duration: 0.8 }}
                                    className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 text-center"
                                >
                                    <h3 className="text-2xl font-bold text-white mb-4">Thank You for Choosing RidePe!</h3>
                                    <p className="text-gray-300 mb-6">For any queries or assistance, feel free to contact us:</p>
                                    <div className="flex flex-wrap justify-center space-x-8 text-white">
                                        <div className="flex items-center space-x-2">
                                            <FaPhone className="text-green-400" />
                                            <span>+91 98765 43210</span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <FaEnvelope className="text-blue-400" />
                                            <span>support@ridepe.com</span>
                                        </div>
                                    </div>
                                    {emailSent && (
                                        <div className="mt-4 bg-green-500/20 border border-green-500/30 rounded-lg p-3">
                                            <p className="text-green-400 font-medium">✅ Confirmation email sent to your inbox!</p>
                                        </div>
                                    )}
                                </motion.div>

                                {/* Navigation Button */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.7, duration: 0.8 }}
                                    className="text-center mt-8"
                                >
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleGoHome}
                                        className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center space-x-2 mx-auto"
                                    >
                                        <FaHome />
                                        <span>Go to Home</span>
                                    </motion.button>
                                </motion.div>
                            </>
                        ) : (
                            // Receipt View
                            <div className="relative">
                                {/* Close Button */}
                                <motion.button
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    onClick={handleCloseReceipt}
                                    className="fixed top-24 right-8 z-50 bg-red-600 hover:bg-red-700 text-white p-3 rounded-full shadow-lg transition-all duration-300"
                                >
                                    <FaTimes />
                                </motion.button>

                                {/* Receipt Component */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5 }}
                                >
                                    <BookingReceipt booking={bookingDetails} car={carDetails} />
                                </motion.div>

                                {/* Receipt Actions */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3, duration: 0.5 }}
                                    className="mt-8 flex flex-wrap justify-center gap-4"
                                >
                                    <button
                                        onClick={handleDownloadPDF}
                                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center space-x-2"
                                    >
                                        <FaDownload />
                                        <span>Download PDF</span>
                                    </button>
                                    <button
                                        onClick={handlePrintReceipt}
                                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center space-x-2"
                                    >
                                        <FaPrint />
                                        <span>Print Receipt</span>
                                    </button>
                                </motion.div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default BookingSuccess;
