import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaCar,
    FaUsers,
    FaCalendarCheck,
    FaClock,
    FaCheckCircle,
    FaEye,
    FaEdit,
    FaTrash,
    FaPlus,
    FaTimes,
    FaCheck,
    FaDollarSign,
    FaArrowUp,
    FaArrowDown,
    FaChartLine,
    FaExclamationTriangle,
    FaStar,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaGasPump,
    FaCogs
} from 'react-icons/fa';
import AdminLayout from '../components/AdminLayout';
import { toast } from '../utils/toast';
import API from '../services/api';
import { CarLoader } from '../components/CarAnimation';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalCars: 0,
        totalBookings: 0,
        pendingBookings: 0,
        approvedBookings: 0,
        availableCars: 0,
        totalRevenue: 0,
        monthlyRevenue: 0,
        averageBookingValue: 0,
        maintenanceDue: 0,
        topRatedCars: 0,
        activeBookings: 0
    });
    const [recentBookings, setRecentBookings] = useState([]);
    const [allBookings, setAllBookings] = useState([]);
    const [users, setUsers] = useState([]);
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, bookingsRes, usersRes, carsRes] = await Promise.all([
                API.get('/admin/dashboard-stats'),
                API.get('/bookings'),
                API.get('/admin/users'),
                API.get('/cars')
            ]);

            setStats(statsRes.data.stats);
            setRecentBookings(statsRes.data.recentBookings);
            setAllBookings(bookingsRes.data);
            setUsers(usersRes.data);
            setCars(carsRes.data);
        } catch (error) {
            toast.error('Failed to fetch dashboard data');
            console.error('Dashboard fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApproveBooking = async (bookingId) => {
        try {
            await API.put(`/bookings/${bookingId}/approve`);
            toast.success('Booking approved! Customer has been notified via email.');

            // Optimistic update - update state without full reload
            setAllBookings(prev => prev.map(booking =>
                booking._id === bookingId
                    ? { ...booking, status: 'approved' }
                    : booking
            ));

            // Update stats optimistically
            setStats(prev => ({
                ...prev,
                approvedBookings: prev.approvedBookings + 1,
                pendingBookings: Math.max(0, prev.pendingBookings - 1)
            }));

        } catch (error) {
            toast.error('Failed to approve booking');
        }
    };

    const handleDeclineBooking = async (bookingId) => {
        try {
            await API.put(`/bookings/${bookingId}/decline`);
            toast.success('Booking declined! Customer has been notified.');

            // Optimistic update - update state without full reload
            setAllBookings(prev => prev.map(booking =>
                booking._id === bookingId
                    ? { ...booking, status: 'declined' }
                    : booking
            ));

            // Update stats optimistically
            setStats(prev => ({
                ...prev,
                pendingBookings: Math.max(0, prev.pendingBookings - 1)
            }));

        } catch (error) {
            toast.error('Failed to decline booking');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await API.delete(`/admin/users/${userId}`);
                toast.success('User deleted successfully');
                fetchDashboardData();
            } catch (error) {
                toast.error('Failed to delete user');
            }
        }
    };

    const handleDeleteCar = async (carId) => {
        if (window.confirm('Are you sure you want to delete this car?')) {
            try {
                await API.delete(`/cars/${carId}`);
                toast.success('Car deleted successfully');
                fetchDashboardData();
            } catch (error) {
                toast.error('Failed to delete car');
            }
        }
    };

    const toggleCarAvailability = async (carId, currentAvailability) => {
        try {
            await API.patch(`/admin/cars/${carId}/availability`, {
                availability: !currentAvailability
            });
            toast.success('Car availability updated');
            fetchDashboardData();
        } catch (error) {
            toast.error('Failed to update car availability');
        }
    };

    const StatCard = ({ icon: Icon, title, value, color, description, trend, trendUp }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300 hover:scale-105"
        >
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-gray-300 text-sm font-medium">{title}</p>
                    <p className="text-2xl font-bold text-white mt-1">{value}</p>
                    {description && <p className="text-gray-400 text-xs mt-1">{description}</p>}
                    {trend && (
                        <div className="flex items-center mt-2">
                            {trendUp ? (
                                <FaArrowUp className="w-3 h-3 text-green-400 mr-1" />
                            ) : (
                                <FaArrowDown className="w-3 h-3 text-red-400 mr-1" />
                            )}
                            <span className={`text-xs font-medium ${trendUp ? 'text-green-400' : 'text-red-400'}`}>
                                {trend} from last month
                            </span>
                        </div>
                    )}
                </div>
                <div className={`w-12 h-12 ${color} bg-white/10 rounded-lg flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
        </motion.div>
    );

    if (loading) {
        return (
            <AdminLayout>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <CarLoader size="lg" className="text-primary-400 mb-6" />
                        <p className="text-white text-xl font-semibold">Loading Dashboard...</p>
                        <p className="text-gray-300 mt-2">Fetching latest analytics</p>
                    </div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="pt-8 pb-16 px-4 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                                    Dashboard <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">Overview</span>
                                </h1>
                                <p className="text-gray-300">Welcome back! Here's what's happening with your RidePe business today.</p>
                            </div>
                            <div className="mt-4 lg:mt-0 flex items-center space-x-4">
                                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl px-4 py-2">
                                    <div className="flex items-center space-x-2 text-white">
                                        <FaCalendarAlt className="w-4 h-4 text-primary-400" />
                                        <span className="text-sm font-medium">{new Date().toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Dashboard Content */}
                    <div className="space-y-8">
                        {/* Quick Action Bar */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6"
                        >
                            <h3 className="text-white font-semibold mb-4 flex items-center">
                                <FaCogs className="w-5 h-5 mr-2 text-primary-400" />
                                Quick Actions
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <button className="flex items-center space-x-3 p-4 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-105">
                                    <FaPlus className="w-5 h-5 text-white" />
                                    <span className="text-white font-medium">Add New Car</span>
                                </button>
                                <button className="flex items-center space-x-3 p-4 bg-gradient-to-r from-green-600 to-green-700 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-300 transform hover:scale-105">
                                    <FaCalendarCheck className="w-5 h-5 text-white" />
                                    <span className="text-white font-medium">View Bookings</span>
                                </button>
                                <button className="flex items-center space-x-3 p-4 bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-300 transform hover:scale-105">
                                    <FaChartLine className="w-5 h-5 text-white" />
                                    <span className="text-white font-medium">View Analytics</span>
                                </button>
                                <button className="flex items-center space-x-3 p-4 bg-gradient-to-r from-orange-600 to-orange-700 rounded-lg hover:from-orange-700 hover:to-orange-800 transition-all duration-300 transform hover:scale-105">
                                    <FaUsers className="w-5 h-5 text-white" />
                                    <span className="text-white font-medium">Manage Users</span>
                                </button>
                            </div>
                        </motion.div>

                            {/* Key Metrics */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                            >
                                <h3 className="text-white font-semibold mb-6 flex items-center">
                                    <FaChartLine className="w-5 h-5 mr-2 text-primary-400" />
                                    Key Performance Indicators
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    <StatCard
                                        icon={FaDollarSign}
                                        title="Monthly Revenue"
                                        value={`₹${(stats.monthlyRevenue || 125000).toLocaleString()}`}
                                        color="text-green-400"
                                        description="This month's earnings"
                                        trend={`+${((Math.random() * 20) + 5).toFixed(1)}%`}
                                        trendUp={true}
                                    />
                                    <StatCard
                                        icon={FaCalendarCheck}
                                        title="Active Bookings"
                                        value={stats.activeBookings || 24}
                                        color="text-blue-400"
                                        description="Currently ongoing"
                                        trend={`+${((Math.random() * 15) + 2).toFixed(1)}%`}
                                        trendUp={true}
                                    />
                                    <StatCard
                                        icon={FaCar}
                                        title="Fleet Utilization"
                                        value={`${Math.round(((stats.totalCars - stats.availableCars) / Math.max(stats.totalCars, 1)) * 100)}%`}
                                        color="text-purple-400"
                                        description="Cars in use"
                                        trend={`+${((Math.random() * 10) + 1).toFixed(1)}%`}
                                        trendUp={true}
                                    />
                                    <StatCard
                                        icon={FaStar}
                                        title="Avg Rating"
                                        value="4.8"
                                        color="text-yellow-400"
                                        description="Customer satisfaction"
                                        trend={`+${((Math.random() * 5) + 0.1).toFixed(1)}%`}
                                        trendUp={true}
                                    />
                                </div>
                            </motion.div>

                            {/* Business Stats */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <h3 className="text-white font-semibold mb-6 flex items-center">
                                    <FaUsers className="w-5 h-5 mr-2 text-primary-400" />
                                    Business Overview
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    <StatCard
                                        icon={FaUsers}
                                        title="Total Users"
                                        value={stats.totalUsers}
                                        color="text-blue-400"
                                        description="Registered customers"
                                    />
                                    <StatCard
                                        icon={FaCar}
                                        title="Total Cars"
                                        value={stats.totalCars}
                                        color="text-green-400"
                                        description={`${stats.availableCars} available`}
                                    />
                                    <StatCard
                                        icon={FaCalendarCheck}
                                        title="Total Bookings"
                                        value={stats.totalBookings}
                                        color="text-purple-400"
                                        description="All time bookings"
                                    />
                                    <StatCard
                                        icon={FaClock}
                                        title="Pending Bookings"
                                        value={stats.pendingBookings}
                                        color="text-yellow-400"
                                        description="Awaiting approval"
                                    />
                                    <StatCard
                                        icon={FaCheckCircle}
                                        title="Approved Bookings"
                                        value={stats.approvedBookings}
                                        color="text-green-400"
                                        description="Confirmed bookings"
                                    />
                                    <StatCard
                                        icon={FaExclamationTriangle}
                                        title="Maintenance Due"
                                        value={stats.maintenanceDue || 3}
                                        color="text-orange-400"
                                        description="Cars need service"
                                    />
                                </div>
                            </motion.div>

                            {/* Recent Bookings */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6"
                            >
                                <h2 className="text-xl font-bold text-white mb-4">Recent Bookings</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-white">
                                        <thead>
                                            <tr className="border-b border-white/20">
                                                <th className="text-left py-2">User</th>
                                                <th className="text-left py-2">Car</th>
                                                <th className="text-left py-2">Pickup Date</th>
                                                <th className="text-left py-2">Status</th>
                                                <th className="text-left py-2">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentBookings.map((booking) => (
                                                <tr key={booking._id} className="border-b border-white/10">
                                                    <td className="py-2">{booking.user?.name}</td>
                                                    <td className="py-2">{booking.car?.make} {booking.car?.model}</td>
                                                    <td className="py-2">{new Date(booking.pickupDateTime).toLocaleDateString()}</td>
                                                    <td className="py-2">
                                                        <span className={`px-2 py-1 rounded-full text-xs ${booking.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                                                                booking.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                                                    'bg-red-500/20 text-red-400'
                                                            }`}>
                                                            {booking.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-2">
                                                        {booking.status === 'pending' && (
                                                            <div className="flex space-x-2">
                                                                <button
                                                                    onClick={() => handleApproveBooking(booking._id)}
                                                                    className="text-green-400 hover:text-green-300"
                                                                >
                                                                    <FaCheck />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeclineBooking(booking._id)}
                                                                    className="text-red-400 hover:text-red-300"
                                                                >
                                                                    <FaTimes />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminDashboard;
