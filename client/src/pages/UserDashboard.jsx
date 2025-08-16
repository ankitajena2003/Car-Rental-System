import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    FaUser,
    FaCar,
    FaHistory,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaPhone,
    FaEnvelope,
    FaEdit,
    FaChartLine,
    FaClock,
    FaRupeeSign,
    FaCheckCircle,
    FaExclamationTriangle,
    FaTimesCircle,
    FaSearch,
    FaArrowRight,
    FaUserCircle,
    FaStar,
    FaTimes
} from 'react-icons/fa';
import Layout from '../components/Layout';
import { getUserBookings } from '../services/api';
import { toast } from '../utils/toast';
import { CarLoader, FloatingCars } from '../components/CarAnimation';

const UserDashboard = () => {
    const [user, setUser] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewData, setReviewData] = useState({
        rating: 0,
        comment: '',
        booking: null
    });
    const [stats, setStats] = useState({
        totalBookings: 0,
        pendingBookings: 0,
        approvedBookings: 0,
        totalSpent: 0
    });
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            setLoading(true);
            const response = await getUserBookings();
            const bookingData = Array.isArray(response.data) ? response.data : [];
            setBookings(bookingData);

            // Calculate stats
            const totalBookings = bookingData.length;
            const pendingBookings = bookingData.filter(b => b.status === 'pending').length;
            const approvedBookings = bookingData.filter(b => b.status === 'approved').length;
            const totalSpent = bookingData
                .filter(b => b.status === 'approved')
                .reduce((sum, booking) => {
                    const duration = Math.ceil((new Date(booking.returnDateTime) - new Date(booking.pickupDateTime)) / (1000 * 60 * 60 * 24));
                    return sum + (booking.car?.pricePerDay ? duration * booking.car.pricePerDay : 0);
                }, 0);

            setStats({
                totalBookings,
                pendingBookings,
                approvedBookings,
                totalSpent
            });
        } catch (error) {
            console.error('Error fetching user data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'approved':
                return <FaCheckCircle className="text-green-400" />;
            case 'pending':
                return <FaClock className="text-yellow-400" />;
            case 'declined':
                return <FaTimesCircle className="text-red-400" />;
            default:
                return <FaExclamationTriangle className="text-gray-400" />;
        }
    };

    const recentBookings = bookings.slice(0, 3);

    const handleLeaveReview = () => {
        if (bookings.length === 0) {
            toast.info('No bookings found', {
                description: 'You need to have bookings to leave a review'
            });
            return;
        }
        
        // Find completed bookings that can be reviewed
        const completedBookings = bookings.filter(booking => 
            booking.status === 'approved' && 
            new Date(booking.returnDateTime) < new Date()
        );
        
        if (completedBookings.length === 0) {
            toast.info('No completed bookings', {
                description: 'You can only review completed bookings'
            });
            return;
        }
        
        setShowReviewModal(true);
    };

    const handleSubmitReview = () => {
        if (reviewData.rating === 0) {
            toast.error('Please select a rating');
            return;
        }
        
        if (!reviewData.comment.trim()) {
            toast.error('Please write a comment');
            return;
        }

        // Simulate review submission (you can implement actual API call here)
        toast.success('Review submitted successfully!', {
            description: 'Thank you for your feedback'
        });
        
        setShowReviewModal(false);
        setReviewData({ rating: 0, comment: '', booking: null });
    };

    const StarRating = ({ rating, onRatingChange, interactive = true }) => {
        return (
            <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        disabled={!interactive}
                        onClick={() => interactive && onRatingChange && onRatingChange(star)}
                        className={`text-2xl transition-colors ${
                            star <= rating 
                                ? 'text-yellow-400' 
                                : 'text-gray-300'
                        } ${interactive ? 'hover:text-yellow-300 cursor-pointer' : 'cursor-default'}`}
                    >
                        ★
                    </button>
                ))}
            </div>
        );
    };

    if (loading) {
        return (
            <Layout>
                <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
                    <div className="text-center">
                        <CarLoader size="lg" className="text-primary-400 mb-6" />
                        <p className="text-white text-xl font-semibold">Loading Dashboard...</p>
                        <p className="text-gray-300 mt-2">Setting up your personal space</p>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
                {/* Floating Cars Animation */}
                <FloatingCars />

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
                        {/* Welcome Header */}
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
                                className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full mb-6"
                            >
                                <FaUserCircle className="text-white text-3xl" />
                            </motion.div>
                            <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">
                                Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">{user?.username || 'User'}!</span>
                            </h1>
                            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                                Your personal dashboard to manage bookings, profile, and explore new destinations
                            </p>
                        </motion.div>

                        {/* Quick Stats */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12"
                        >
                            {[
                                { title: 'Total Bookings', value: stats.totalBookings, icon: FaHistory, color: 'text-blue-400', bg: 'bg-blue-500/20' },
                                { title: 'Pending', value: stats.pendingBookings, icon: FaClock, color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
                                { title: 'Approved', value: stats.approvedBookings, icon: FaCheckCircle, color: 'text-green-400', bg: 'bg-green-500/20' },
                                { title: 'Total Spent', value: `₹${stats.totalSpent.toLocaleString()}`, icon: FaRupeeSign, color: 'text-purple-400', bg: 'bg-purple-500/20' }
                            ].map((stat, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.4 + index * 0.1 }}
                                    className={`${stat.bg} backdrop-blur-lg border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300`}
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div className={`w-12 h-12 ${stat.color} bg-white/10 rounded-lg flex items-center justify-center`}>
                                            <stat.icon className="w-6 h-6" />
                                        </div>
                                    </div>
                                    <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                                    <div className="text-gray-300 text-sm font-medium">{stat.title}</div>
                                </motion.div>
                            ))}
                        </motion.div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Profile Card */}
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 }}
                                className="lg:col-span-1"
                            >
                                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-white font-semibold text-lg">Profile Information</h3>
                                        <button 
                                            onClick={() => navigate('/profile-settings')}
                                            className="text-gray-400 hover:text-white transition-colors"
                                        >
                                            <FaEdit />
                                        </button>
                                    </div>
                                    
                                    <div className="text-center mb-6">
                                        <div className="w-20 h-20 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <span className="text-white font-bold text-2xl">
                                                {user?.username?.charAt(0).toUpperCase() || 'U'}
                                            </span>
                                        </div>
                                        <h4 className="text-white font-semibold text-lg">{user?.name || 'User Name'}</h4>
                                        <p className="text-gray-400">@{user?.username || 'username'}</p>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center text-gray-300">
                                            <FaEnvelope className="w-4 h-4 mr-3 text-blue-400" />
                                            <span className="text-sm">{user?.email || 'email@example.com'}</span>
                                        </div>
                                        <div className="flex items-center text-gray-300">
                                            <FaPhone className="w-4 h-4 mr-3 text-green-400" />
                                            <span className="text-sm">{user?.phone || 'Not provided'}</span>
                                        </div>
                                        <div className="flex items-center text-gray-300">
                                            <FaCalendarAlt className="w-4 h-4 mr-3 text-purple-400" />
                                            <span className="text-sm">Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}</span>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={() => navigate('/profile-settings')}
                                        className="w-full mt-6 bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-3 rounded-lg font-medium hover:from-primary-700 hover:to-secondary-700 transition-all duration-300"
                                    >
                                        Edit Profile
                                    </button>
                                </div>
                            </motion.div>

                            {/* Quick Actions & Recent Bookings */}
                            <motion.div
                                initial={{ opacity: 0, x: 30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.6 }}
                                className="lg:col-span-2 space-y-8"
                            >
                                {/* Quick Actions */}
                                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                                    <h3 className="text-white font-semibold text-lg mb-6">Quick Actions</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => navigate('/cars')}
                                            className="flex items-center space-x-3 p-4 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-300"
                                        >
                                            <FaSearch className="text-white text-xl" />
                                            <div className="text-left">
                                                <div className="text-white font-medium">Browse Cars</div>
                                                <div className="text-blue-200 text-sm">Find your perfect ride</div>
                                            </div>
                                        </motion.button>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => navigate('/my-bookings')}
                                            className="flex items-center space-x-3 p-4 bg-gradient-to-r from-green-600 to-green-700 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-300"
                                        >
                                            <FaHistory className="text-white text-xl" />
                                            <div className="text-left">
                                                <div className="text-white font-medium">My Bookings</div>
                                                <div className="text-green-200 text-sm">View booking history</div>
                                            </div>
                                        </motion.button>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => navigate('/profile-settings')}
                                            className="flex items-center space-x-3 p-4 bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-300"
                                        >
                                            <FaUser className="text-white text-xl" />
                                            <div className="text-left">
                                                <div className="text-white font-medium">Profile Settings</div>
                                                <div className="text-purple-200 text-sm">Update your details</div>
                                            </div>
                                        </motion.button>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={handleLeaveReview}
                                            className="flex items-center space-x-3 p-4 bg-gradient-to-r from-orange-600 to-orange-700 rounded-lg hover:from-orange-700 hover:to-orange-800 transition-all duration-300"
                                        >
                                            <FaStar className="text-white text-xl" />
                                            <div className="text-left">
                                                <div className="text-white font-medium">Leave Review</div>
                                                <div className="text-orange-200 text-sm">Rate your experience</div>
                                            </div>
                                        </motion.button>
                                    </div>
                                </div>

                                {/* Recent Bookings */}
                                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-white font-semibold text-lg">Recent Bookings</h3>
                                        <button 
                                            onClick={() => navigate('/my-bookings')}
                                            className="text-primary-400 hover:text-primary-300 flex items-center space-x-1 text-sm font-medium transition-colors"
                                        >
                                            <span>View All</span>
                                            <FaArrowRight />
                                        </button>
                                    </div>

                                    {recentBookings.length === 0 ? (
                                        <div className="text-center py-8">
                                            <FaCar className="text-gray-400 text-4xl mx-auto mb-4" />
                                            <p className="text-gray-400 mb-4">No bookings yet</p>
                                            <button 
                                                onClick={() => navigate('/cars')}
                                                className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-6 py-2 rounded-lg font-medium hover:from-primary-700 hover:to-secondary-700 transition-all duration-300"
                                            >
                                                Book Your First Car
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {recentBookings.map((booking, index) => (
                                                <motion.div
                                                    key={booking._id}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: 0.7 + index * 0.1 }}
                                                    className="flex items-center space-x-4 p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                                                >
                                                    {booking.car?.image && (
                                                        <img 
                                                            src={booking.car.image} 
                                                            alt={`${booking.car.make} ${booking.car.model}`}
                                                            className="w-16 h-16 object-cover rounded-lg"
                                                        />
                                                    )}
                                                    <div className="flex-1">
                                                        <h4 className="text-white font-medium">
                                                            {booking.car?.make} {booking.car?.model}
                                                        </h4>
                                                        <p className="text-gray-400 text-sm">
                                                            {new Date(booking.pickupDateTime).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        {getStatusIcon(booking.status)}
                                                        <span className="text-sm text-gray-300 capitalize">{booking.status}</span>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Review Modal */}
            {showReviewModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
                    >
                        <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white p-6 rounded-t-2xl">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold">Leave a Review</h2>
                                    <p className="text-orange-100 text-sm">Rate your RidePe experience</p>
                                </div>
                                <button
                                    onClick={() => setShowReviewModal(false)}
                                    className="text-white hover:text-gray-200 transition-colors"
                                >
                                    <FaTimes className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-gray-700 font-medium mb-3">
                                        How would you rate your experience?
                                    </label>
                                    <div className="flex justify-center">
                                        <StarRating 
                                            rating={reviewData.rating} 
                                            onRatingChange={(rating) => setReviewData(prev => ({ ...prev, rating }))}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-gray-700 font-medium mb-2">
                                        Tell us about your experience
                                    </label>
                                    <textarea
                                        value={reviewData.comment}
                                        onChange={(e) => setReviewData(prev => ({ ...prev, comment: e.target.value }))}
                                        rows="4"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        placeholder="Share your feedback about the service, vehicle, or overall experience..."
                                    />
                                </div>

                                <div className="flex space-x-4">
                                    <button
                                        onClick={() => setShowReviewModal(false)}
                                        className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSubmitReview}
                                        disabled={reviewData.rating === 0 || !reviewData.comment.trim()}
                                        className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-lg hover:from-orange-700 hover:to-orange-800 transition-all duration-300 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Submit Review
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </Layout>
    );
};

export default UserDashboard;
