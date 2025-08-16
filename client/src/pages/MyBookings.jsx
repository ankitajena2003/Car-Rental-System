import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getUserBookings, cancelBooking, generateReceipt, getReceiptData, emailReceipt } from '../services/api';
import { toast, apiToast, carToast } from '../utils/toast';
import { 
    FaCalendarAlt, 
    FaCar, 
    FaUser, 
    FaPhone, 
    FaMapMarkerAlt, 
    FaClock, 
    FaRupeeSign,
    FaTimes,
    FaEye,
    FaDownload,
    FaFilter,
    FaSearch,
    FaCheckCircle,
    FaExclamationTriangle,
    FaTimesCircle,
    FaHistory,
    FaSort
} from 'react-icons/fa';
import Layout from '../components/Layout';
import { CarLoader } from '../components/CarAnimation';
import BookingDetailsModal from '../components/BookingDetailsModal';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelingId, setCancelingId] = useState(null);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [selectedReceipt, setSelectedReceipt] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const token = localStorage.getItem('token');

    const fetchBookings = async () => {
        if (!token) {
            setError('User not logged in or token missing.');
            setLoading(false);
            apiToast.unauthorized();
            return;
        }

        const loadingToast = toast.loading('Loading your bookings...');

        try {
            const res = await getUserBookings();
            const bookingData = Array.isArray(res.data) ? res.data : [];
            setBookings(bookingData);
            setFilteredBookings(bookingData);

            toast.dismiss(loadingToast);

            if (bookingData.length === 0) {
                toast.info('No bookings found', {
                    description: 'Start exploring our cars to make your first booking!',
                    action: {
                        label: 'Browse Cars',
                        onClick: () => window.location.href = '/cars',
                    },
                });
            } else {
                toast.success(`Found ${bookingData.length} booking${bookingData.length > 1 ? 's' : ''}`, {
                    description: 'Your booking history is up to date',
                });
            }
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Failed to fetch bookings.';
            setError(errorMessage);
            toast.dismiss(loadingToast);
            apiToast.error(err, 'Failed to load your bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // Filter and sort bookings
    useEffect(() => {
        let filtered = [...bookings];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(booking => 
                booking.car?.make?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                booking.car?.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                booking.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                booking.location?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(booking => booking.status === statusFilter);
        }

        // Sort
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'newest':
                    return new Date(b.createdAt) - new Date(a.createdAt);
                case 'oldest':
                    return new Date(a.createdAt) - new Date(b.createdAt);
                case 'pickup':
                    return new Date(a.pickupDateTime) - new Date(b.pickupDateTime);
                case 'status':
                    return a.status.localeCompare(b.status);
                default:
                    return 0;
            }
        });

        setFilteredBookings(filtered);
    }, [bookings, searchTerm, statusFilter, sortBy]);

    const handleCancelBooking = async (bookingId) => {
        const booking = bookings.find(b => b._id === bookingId);
        const carName = booking?.car ? `${booking.car.make} ${booking.car.model}` : 'vehicle';

        // Create a confirmation toast with action buttons
        toast.custom(
            (t) => (
                <div className="bg-white rounded-lg shadow-lg p-4 max-w-md">
                    <div className="flex items-center mb-3">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-gray-900">
                                Cancel Booking Confirmation
                            </h3>
                            <div className="mt-1 text-sm text-gray-500">
                                Are you sure you want to cancel your booking for {carName}?
                            </div>
                        </div>
                    </div>
                    <div className="flex space-x-3">
                        <button
                            onClick={async () => {
                                toast.dismiss(t);
                                setCancelingId(bookingId);

                                const cancelPromise = cancelBooking(bookingId);

                                toast.promise(cancelPromise, {
                                    loading: 'Cancelling your booking...',
                                    success: 'Booking cancelled successfully!',
                                    error: 'Failed to cancel booking. Please try again.',
                                });

                                try {
                                    await cancelPromise;
                                    const updatedBookings = bookings.filter((b) => b._id !== bookingId);
                                    setBookings(updatedBookings);
                                    setFilteredBookings(updatedBookings);
                                    carToast.bookingCancelled();
                                } catch (err) {
                                    apiToast.error(err, 'Error cancelling booking');
                                } finally {
                                    setCancelingId(null);
                                }
                            }}
                            className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                            Yes, Cancel
                        </button>
                        <button
                            onClick={() => {
                                toast.dismiss(t);
                                toast.info('Booking kept', {
                                    description: 'Your booking remains active',
                                });
                            }}
                            className="inline-flex justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Keep Booking
                        </button>
                    </div>
                </div>
            ),
            {
                duration: 10000,
                position: 'top-center',
            }
        );
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'approved':
                return <FaCheckCircle className="text-green-500" />;
            case 'pending':
                return <FaClock className="text-yellow-500" />;
            case 'declined':
                return <FaTimesCircle className="text-red-500" />;
            default:
                return <FaExclamationTriangle className="text-gray-500" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved':
                return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'pending':
                return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
            case 'declined':
                return 'bg-red-500/20 text-red-400 border-red-500/30';
            default:
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
        }
    };

    const calculateDuration = (pickup, returnDate) => {
        const pickupDate = new Date(pickup);
        const returnDateTime = new Date(returnDate);
        const duration = Math.ceil((returnDateTime - pickupDate) / (1000 * 60 * 60 * 24));
        return duration;
    };

    const calculateTotal = (booking) => {
        const duration = calculateDuration(booking.pickupDateTime, booking.returnDateTime);
        return booking.car?.pricePerDay ? duration * booking.car.pricePerDay : 0;
    };

    const handleViewDetails = async (booking) => {
        const loadingToast = toast.loading('Loading booking details...');
        
        try {
            const response = await getReceiptData(booking._id);
            const receipt = response.data.receipt;
            toast.dismiss(loadingToast);
            
            // Update state to show modal
            setSelectedReceipt(receipt);
            setIsModalOpen(true);
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Error fetching booking details:', error);
            toast.error('Failed to load booking details', {
                description: 'Please try again later'
            });
        }
    };

    const handleDownloadReceipt = async (booking) => {
        const loadingToast = toast.loading('Generating PDF receipt...');
        
        try {
            const response = await generateReceipt(booking._id);
            const bookingId = booking._id.toString().slice(-8).toUpperCase();
            
            // Create blob from PDF response
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            
            // Create download link
            const link = document.createElement('a');
            link.href = url;
            link.download = `RidePe_Receipt_${bookingId}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            toast.dismiss(loadingToast);
            toast.success('PDF Receipt Downloaded!', {
                description: `Professional PDF receipt for booking ${bookingId} has been downloaded`,
                duration: 4000,
            });
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Error downloading PDF receipt:', error);
            toast.error('Failed to download PDF receipt', {
                description: 'Please try again later'
            });
        }
    };

    const handleEmailReceipt = async (bookingId) => {
        const loadingToast = toast.loading('Sending PDF receipt to your email...');
        
        try {
            const response = await emailReceipt(bookingId);
            toast.dismiss(loadingToast);
            
            toast.success('PDF Receipt Emailed!', {
                description: `Professional PDF receipt sent to ${response.data.sentTo}`,
                duration: 5000,
            });
        } catch (error) {
            toast.dismiss(loadingToast);
            console.error('Error emailing receipt:', error);
            toast.error('Failed to email PDF receipt', {
                description: 'Please try again later'
            });
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
                    <div className="text-center">
                        <CarLoader size="lg" className="text-primary-400 mb-6" />
                        <p className="text-white text-xl font-semibold">Loading Your Bookings...</p>
                        <p className="text-gray-300 mt-2">Fetching your travel history</p>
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
                        className="absolute top-20 left-10 w-64 h-64 bg-primary-400/10 rounded-full blur-3xl"
                        animate={{ 
                            scale: [1, 1.2, 1],
                            x: [0, 30, 0],
                            y: [0, -20, 0]
                        }}
                        transition={{ 
                            duration: 20,
                            repeat: Infinity,
                            ease: "easeInOut" 
                        }}
                    />
                    <motion.div 
                        className="absolute bottom-20 right-10 w-96 h-96 bg-secondary-400/10 rounded-full blur-3xl"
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
                </div>

                <div className="relative z-10 pt-20 pb-16 px-4">
                    <div className="max-w-7xl mx-auto">
                        {/* Header */}
                        <motion.div 
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                            className="text-center mb-16"
                        >
                            <motion.div 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                                className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full mb-6"
                            >
                                <FaHistory className="text-white text-2xl" />
                            </motion.div>
                            <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">
                                My <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">Bookings</span>
                            </h1>
                            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                                Track and manage all your car rental bookings in one place
                            </p>
                        </motion.div>

                        {error ? (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-red-500/20 border border-red-500/30 rounded-xl p-8 text-center"
                            >
                                <FaExclamationTriangle className="text-red-400 text-4xl mx-auto mb-4" />
                                <h3 className="text-red-400 text-xl font-semibold mb-2">Error Loading Bookings</h3>
                                <p className="text-red-300">{error}</p>
                            </motion.div>
                        ) : (
                            <>
                                {/* Filters and Search */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 mb-8"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="relative">
                                            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                placeholder="Search bookings..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                                            />
                                        </div>
                                        <div className="relative">
                                            <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                            <select
                                                value={statusFilter}
                                                onChange={(e) => setStatusFilter(e.target.value)}
                                                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-primary-500 [&>option]:bg-gray-800 [&>option]:text-white [&>option]:py-2"
                                            >
                                                <option value="all" className="bg-gray-800 text-white py-2">All Status</option>
                                                <option value="pending" className="bg-gray-800 text-white py-2">Pending</option>
                                                <option value="approved" className="bg-gray-800 text-white py-2">Approved</option>
                                                <option value="declined" className="bg-gray-800 text-white py-2">Declined</option>
                                            </select>
                                        </div>
                                        <div className="relative">
                                            <FaSort className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                            <select
                                                value={sortBy}
                                                onChange={(e) => setSortBy(e.target.value)}
                                                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-primary-500 [&>option]:bg-gray-800 [&>option]:text-white [&>option]:py-2"
                                            >
                                                <option value="newest" className="bg-gray-800 text-white py-2">Newest First</option>
                                                <option value="oldest" className="bg-gray-800 text-white py-2">Oldest First</option>
                                                <option value="pickup" className="bg-gray-800 text-white py-2">By Pickup Date</option>
                                                <option value="status" className="bg-gray-800 text-white py-2">By Status</option>
                                            </select>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Bookings Summary */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 }}
                                    className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
                                >
                                    {[
                                        { title: 'Total Bookings', count: bookings.length, color: 'text-blue-400', bg: 'bg-blue-500/20' },
                                        { title: 'Pending', count: bookings.filter(b => b.status === 'pending').length, color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
                                        { title: 'Approved', count: bookings.filter(b => b.status === 'approved').length, color: 'text-green-400', bg: 'bg-green-500/20' },
                                        { title: 'Declined', count: bookings.filter(b => b.status === 'declined').length, color: 'text-red-400', bg: 'bg-red-500/20' }
                                    ].map((stat, index) => (
                                        <div key={index} className={`${stat.bg} backdrop-blur-lg border border-white/20 rounded-xl p-6 text-center`}>
                                            <div className={`text-3xl font-bold ${stat.color}`}>{stat.count}</div>
                                            <div className="text-gray-300 text-sm font-medium">{stat.title}</div>
                                        </div>
                                    ))}
                                </motion.div>

                                {/* Bookings List */}
                                {filteredBookings.length === 0 ? (
                                    <motion.div 
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-12 text-center"
                                    >
                                        <FaCar className="text-gray-400 text-6xl mx-auto mb-6" />
                                        <h3 className="text-white text-2xl font-semibold mb-4">
                                            {searchTerm || statusFilter !== 'all' ? 'No bookings match your criteria' : 'No bookings yet'}
                                        </h3>
                                        <p className="text-gray-300 mb-6">
                                            {searchTerm || statusFilter !== 'all' 
                                                ? 'Try adjusting your search or filters' 
                                                : 'Start your journey by booking your first car rental!'
                                            }
                                        </p>
                                        {(!searchTerm && statusFilter === 'all') && (
                                            <button
                                                onClick={() => window.location.href = '/cars'}
                                                className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-primary-700 hover:to-secondary-700 transition-all duration-300"
                                            >
                                                Browse Cars
                                            </button>
                                        )}
                                    </motion.div>
                                ) : (
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                        {filteredBookings.map((booking, index) => (
                                            <motion.div
                                                key={booking._id}
                                                initial={{ opacity: 0, y: 30 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl overflow-hidden hover:bg-white/15 transition-all duration-300"
                                            >
                                                {/* Car Image */}
                                                {booking.car?.image && (
                                                    <div className="relative h-48 overflow-hidden">
                                                        <img
                                                            src={booking.car.image}
                                                            alt={`${booking.car.make} ${booking.car.model}`}
                                                            className="w-full h-full object-cover"
                                                        />
                                                        <div className="absolute top-4 right-4">
                                                            <span className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(booking.status)}`}>
                                                                {getStatusIcon(booking.status)}
                                                                <span>{booking.status.toUpperCase()}</span>
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="p-6">
                                                    {/* Car Details */}
                                                    <div className="mb-4">
                                                        <h3 className="text-white text-xl font-bold mb-2">
                                                            {booking.car?.make} {booking.car?.model}
                                                        </h3>
                                                        <div className="text-gray-300 text-sm">
                                                            Booking ID: {booking._id.toString().slice(-8).toUpperCase()}
                                                        </div>
                                                    </div>

                                                    {/* Booking Details */}
                                                    <div className="space-y-3 mb-6">
                                                        <div className="flex items-center text-gray-300">
                                                            <FaUser className="w-4 h-4 mr-3 text-blue-400" />
                                                            <span className="font-medium mr-2">Customer:</span>
                                                            <span>{booking.fullName}</span>
                                                        </div>
                                                        <div className="flex items-center text-gray-300">
                                                            <FaPhone className="w-4 h-4 mr-3 text-green-400" />
                                                            <span className="font-medium mr-2">Mobile:</span>
                                                            <span>{booking.mobile}</span>
                                                        </div>
                                                        <div className="flex items-center text-gray-300">
                                                            <FaMapMarkerAlt className="w-4 h-4 mr-3 text-red-400" />
                                                            <span className="font-medium mr-2">Location:</span>
                                                            <span>{booking.location}</span>
                                                        </div>
                                                    </div>

                                                    {/* Date and Duration */}
                                                    <div className="bg-white/5 rounded-lg p-4 mb-6">
                                                        <div className="grid grid-cols-1 gap-3">
                                                            <div className="flex items-center justify-between text-sm">
                                                                <span className="text-gray-400">Pickup:</span>
                                                                <span className="text-white font-medium">
                                                                    {new Date(booking.pickupDateTime).toLocaleDateString()} at {new Date(booking.pickupDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center justify-between text-sm">
                                                                <span className="text-gray-400">Return:</span>
                                                                <span className="text-white font-medium">
                                                                    {new Date(booking.returnDateTime).toLocaleDateString()} at {new Date(booking.returnDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center justify-between text-sm border-t border-white/10 pt-3">
                                                                <span className="text-gray-400">Duration:</span>
                                                                <span className="text-primary-400 font-bold">
                                                                    {calculateDuration(booking.pickupDateTime, booking.returnDateTime)} day(s)
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Pricing */}
                                                    {booking.car?.pricePerDay && (
                                                        <div className="bg-gradient-to-r from-primary-500/20 to-secondary-500/20 rounded-lg p-4 mb-6">
                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center text-gray-300">
                                                                    <FaRupeeSign className="w-4 h-4 mr-2 text-yellow-400" />
                                                                    <span>Total Amount:</span>
                                                                </div>
                                                                <div className="text-right">
                                                                    <div className="text-2xl font-bold text-white">
                                                                        ₹{calculateTotal(booking).toLocaleString()}
                                                                    </div>
                                                                    <div className="text-gray-400 text-sm">
                                                                        ₹{booking.car.pricePerDay}/day
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Actions */}
                                                    <div className="flex space-x-3">
                                                        <button 
                                                            onClick={() => handleViewDetails(booking)}
                                                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                                                        >
                                                            <FaEye />
                                                            <span>View Details</span>
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDownloadReceipt(booking)}
                                                            className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center"
                                                            title="Download PDF Receipt"
                                                        >
                                                            <FaDownload />
                                                        </button>
                                                        {booking.status === 'pending' && (
                                                            <button
                                                                onClick={() => handleCancelBooking(booking._id)}
                                                                disabled={cancelingId === booking._id}
                                                                className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center disabled:opacity-50"
                                                            >
                                                                {cancelingId === booking._id ? (
                                                                    <motion.div
                                                                        animate={{ rotate: 360 }}
                                                                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                                    >
                                                                        <FaClock />
                                                                    </motion.div>
                                                                ) : (
                                                                    <FaTimes />
                                                                )}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
            <BookingDetailsModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                receipt={selectedReceipt}
                onEmailReceipt={handleEmailReceipt}
            />
        </Layout>
    );
};

export default MyBookings;
