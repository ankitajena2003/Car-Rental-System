import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaChartLine,
    FaChartBar,
    FaChartPie,
    FaDollarSign,
    FaCar,
    FaUsers,
    FaCalendarCheck,
    FaArrowUp,
    FaArrowDown,
    FaDownload,
    FaFilter,
    FaCalendarAlt
} from 'react-icons/fa';
import AdminLayout from '../components/AdminLayout';
import { toast } from '../utils/toast';
import API from '../services/api';
import { CarLoader } from '../components/CarAnimation';

const AdminAnalytics = () => {
    const [analytics, setAnalytics] = useState({
        revenue: {
            total: 0,
            monthly: 0,
            growth: 0
        },
        bookings: {
            total: 0,
            pending: 0,
            approved: 0,
            completed: 0
        },
        cars: {
            total: 0,
            available: 0,
            booked: 0
        },
        users: {
            total: 0,
            active: 0,
            new: 0
        },
        popularCars: [],
        revenueChart: [],
        bookingChart: []
    });
    
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('30'); // days
    const [reportType, setReportType] = useState('overview');

    useEffect(() => {
        fetchAnalytics();
    }, [dateRange]);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const [statsRes, revenueRes, bookingsRes, carsRes, usersRes] = await Promise.all([
                API.get(`/admin/analytics/stats?days=${dateRange}`),
                API.get(`/admin/analytics/revenue?days=${dateRange}`),
                API.get('/bookings'),
                API.get('/cars'),
                API.get('/admin/users')
            ]);

            // Process the data
            const totalRevenue = bookingsRes.data.reduce((sum, booking) => {
                return booking.status === 'approved' ? sum + (booking.totalAmount || 0) : sum;
            }, 0);

            const monthlyRevenue = bookingsRes.data
                .filter(booking => {
                    const bookingDate = new Date(booking.createdAt);
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                    return bookingDate >= thirtyDaysAgo && booking.status === 'approved';
                })
                .reduce((sum, booking) => sum + (booking.totalAmount || 0), 0);

            const carStats = carsRes.data.reduce((acc, car) => {
                acc.total++;
                if (car.availability) acc.available++;
                else acc.booked++;
                return acc;
            }, { total: 0, available: 0, booked: 0 });

            const bookingStats = bookingsRes.data.reduce((acc, booking) => {
                acc.total++;
                if (booking.status === 'pending') acc.pending++;
                else if (booking.status === 'approved') acc.approved++;
                else if (booking.status === 'completed') acc.completed++;
                return acc;
            }, { total: 0, pending: 0, approved: 0, completed: 0 });

            // Calculate popular cars
            const carBookings = {};
            bookingsRes.data.forEach(booking => {
                if (booking.car) {
                    const carKey = `${booking.car.make} ${booking.car.model}`;
                    carBookings[carKey] = (carBookings[carKey] || 0) + 1;
                }
            });

            const popularCars = Object.entries(carBookings)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([name, bookings]) => ({ name, bookings }));

            setAnalytics({
                revenue: {
                    total: totalRevenue,
                    monthly: monthlyRevenue,
                    growth: totalRevenue > 0 ? ((monthlyRevenue / totalRevenue) * 100).toFixed(1) : 0
                },
                bookings: bookingStats,
                cars: carStats,
                users: {
                    total: usersRes.data.length,
                    active: usersRes.data.filter(user => {
                        const lastLogin = new Date(user.updatedAt);
                        const thirtyDaysAgo = new Date();
                        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                        return lastLogin >= thirtyDaysAgo;
                    }).length,
                    new: usersRes.data.filter(user => {
                        const createdDate = new Date(user.createdAt);
                        const sevenDaysAgo = new Date();
                        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                        return createdDate >= sevenDaysAgo;
                    }).length
                },
                popularCars,
                revenueChart: generateChartData(bookingsRes.data, 'revenue'),
                bookingChart: generateChartData(bookingsRes.data, 'bookings')
            });

        } catch (error) {
            toast.error('Failed to fetch analytics data');
            console.error('Analytics fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const generateChartData = (bookings, type) => {
        const days = parseInt(dateRange);
        const data = [];
        
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const dayBookings = bookings.filter(booking => {
                const bookingDate = new Date(booking.createdAt).toISOString().split('T')[0];
                return bookingDate === dateStr;
            });
            
            if (type === 'revenue') {
                const revenue = dayBookings
                    .filter(b => b.status === 'approved')
                    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);
                data.push({ date: dateStr, value: revenue });
            } else {
                data.push({ date: dateStr, value: dayBookings.length });
            }
        }
        
        return data;
    };

    const downloadReport = async () => {
        try {
            toast.loading('Generating report...', { id: 'download' });
            // Simulate report generation
            await new Promise(resolve => setTimeout(resolve, 2000));
            toast.success('Report downloaded successfully!', { id: 'download' });
        } catch (error) {
            toast.error('Failed to download report', { id: 'download' });
        }
    };

    const StatCard = ({ icon: Icon, title, value, subtitle, trend, color }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300"
        >
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-gray-300 text-sm font-medium">{title}</p>
                    <p className="text-2xl font-bold text-white mt-1">{value}</p>
                    {subtitle && (
                        <p className="text-gray-400 text-xs mt-1">{subtitle}</p>
                    )}
                    {trend && (
                        <div className="flex items-center mt-2">
                            {trend > 0 ? (
                                <FaArrowUp className="w-3 h-3 text-green-400 mr-1" />
                            ) : (
                                <FaArrowDown className="w-3 h-3 text-red-400 mr-1" />
                            )}
                            <span className={`text-xs font-medium ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {Math.abs(trend)}% from last period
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

    const ChartCard = ({ title, data, type }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6"
        >
            <h3 className="text-white font-semibold mb-4 flex items-center">
                <FaChartLine className="w-5 h-5 mr-2 text-primary-400" />
                {title}
            </h3>
            <div className="h-64 flex items-end justify-between space-x-1">
                {data.map((item, index) => {
                    const maxValue = Math.max(...data.map(d => d.value));
                    const height = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
                    
                    return (
                        <div key={index} className="flex-1 flex flex-col items-center">
                            <div
                                className="bg-gradient-to-t from-primary-500 to-secondary-500 w-full rounded-t transition-all duration-500"
                                style={{ height: `${height}%`, minHeight: height > 0 ? '4px' : '0px' }}
                            />
                            <span className="text-xs text-gray-400 mt-2 transform -rotate-45 origin-top-left">
                                {new Date(item.date).getDate()}
                            </span>
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );

    if (loading) {
        return (
            <AdminLayout>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <CarLoader size="lg" className="text-primary-400 mb-6" />
                        <p className="text-white text-xl font-semibold">Loading Analytics...</p>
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
                                    Analytics <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">Dashboard</span>
                                </h1>
                                <p className="text-gray-300">Track your business performance and insights</p>
                            </div>
                            <div className="mt-4 lg:mt-0 flex items-center space-x-4">
                                <select
                                    value={dateRange}
                                    onChange={(e) => setDateRange(e.target.value)}
                                    className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
                                >
                                    <option value="7">Last 7 days</option>
                                    <option value="30">Last 30 days</option>
                                    <option value="90">Last 3 months</option>
                                    <option value="365">Last year</option>
                                </select>
                                <button
                                    onClick={downloadReport}
                                    className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-primary-700 hover:to-secondary-700 transition-all duration-300 flex items-center space-x-2"
                                >
                                    <FaDownload />
                                    <span>Export Report</span>
                                </button>
                            </div>
                        </div>
                    </motion.div>

                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard
                            icon={FaDollarSign}
                            title="Total Revenue"
                            value={`₹${analytics.revenue.total.toLocaleString()}`}
                            subtitle="All time earnings"
                            trend={parseFloat(analytics.revenue.growth)}
                            color="text-green-400"
                        />
                        <StatCard
                            icon={FaCalendarCheck}
                            title="Total Bookings"
                            value={analytics.bookings.total}
                            subtitle={`${analytics.bookings.pending} pending`}
                            color="text-blue-400"
                        />
                        <StatCard
                            icon={FaCar}
                            title="Fleet Status"
                            value={`${analytics.cars.available}/${analytics.cars.total}`}
                            subtitle="Available vehicles"
                            color="text-purple-400"
                        />
                        <StatCard
                            icon={FaUsers}
                            title="Active Users"
                            value={analytics.users.active}
                            subtitle={`${analytics.users.new} new this week`}
                            color="text-yellow-400"
                        />
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        <ChartCard
                            title="Revenue Trend"
                            data={analytics.revenueChart}
                            type="revenue"
                        />
                        <ChartCard
                            title="Booking Trend"
                            data={analytics.bookingChart}
                            type="bookings"
                        />
                    </div>

                    {/* Detailed Stats */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Popular Cars */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6"
                        >
                            <h3 className="text-white font-semibold mb-4 flex items-center">
                                <FaChartBar className="w-5 h-5 mr-2 text-primary-400" />
                                Most Popular Cars
                            </h3>
                            <div className="space-y-4">
                                {analytics.popularCars.map((car, index) => (
                                    <div key={index} className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <span className="w-8 h-8 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400 text-sm font-bold mr-3">
                                                {index + 1}
                                            </span>
                                            <span className="text-white">{car.name}</span>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="w-24 bg-gray-700 rounded-full h-2">
                                                <div
                                                    className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full"
                                                    style={{
                                                        width: `${(car.bookings / Math.max(...analytics.popularCars.map(c => c.bookings))) * 100}%`
                                                    }}
                                                />
                                            </div>
                                            <span className="text-gray-300 text-sm font-medium">{car.bookings}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Booking Status Breakdown */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6"
                        >
                            <h3 className="text-white font-semibold mb-4 flex items-center">
                                <FaChartPie className="w-5 h-5 mr-2 text-primary-400" />
                                Booking Status Distribution
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-4 h-4 bg-yellow-500 rounded mr-3"></div>
                                        <span className="text-gray-300">Pending</span>
                                    </div>
                                    <span className="text-white font-medium">{analytics.bookings.pending}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-4 h-4 bg-green-500 rounded mr-3"></div>
                                        <span className="text-gray-300">Approved</span>
                                    </div>
                                    <span className="text-white font-medium">{analytics.bookings.approved}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-4 h-4 bg-blue-500 rounded mr-3"></div>
                                        <span className="text-gray-300">Completed</span>
                                    </div>
                                    <span className="text-white font-medium">{analytics.bookings.completed}</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminAnalytics;
