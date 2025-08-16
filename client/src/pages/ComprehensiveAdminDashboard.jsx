/**
 * Comprehensive Admin Dashboard
 * 
 * This dashboard uses the following ADMIN-SPECIFIC API endpoints:
 * - Bookings: GET /api/bookings (requires admin auth) - getAllBookings()
 * - Users: GET /api/admin/users (admin only) - getAllUsers()
 * - Cars: GET /api/cars (public endpoint) - getCars()
 * - User Actions: DELETE /api/admin/users/:id - deleteUser()
 * - Booking Actions: PUT /api/bookings/:id/approve|decline - approveBooking()/declineBooking()
 * - Car Management: PATCH /api/admin/cars/:id/availability - updateCarAvailability()
 * - Stats: GET /api/admin/dashboard-stats - getAdminStats()
 * 
 * All admin endpoints require proper authentication and admin role.
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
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
    FaCogs,
    FaBell,
    FaDownload,
    FaFileExcel,
    FaSync,
    FaTimesCircle,
    FaHome,
    FaChartBar,
    FaUserShield,
    FaPause,
    FaPlay,
    FaEnvelope,
    FaSignOutAlt
} from 'react-icons/fa';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { toast } from '../utils/toast';
import { 
    getAllBookings, 
    getAllUsers, 
    getCars, 
    approveBooking, 
    declineBooking, 
    deleteUser as deleteUserAPI, 
    deleteCar,
    updateCarAvailability,
    getAdminStats,
    submitContactForm
} from '../services/api';
import { CarLoader } from '../components/CarAnimation';
import * as XLSX from 'xlsx';
import AdminLayout from '../components/AdminLayout';
import AdminCars from './AdminCars';
import AdminSettings from './AdminSettings';

const ComprehensiveAdminDashboard = () => {
    const [activeSection, setActiveSection] = useState('overview');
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
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isAddCarModalOpen, setIsAddCarModalOpen] = useState(false);
    
    
    const navigate = useNavigate();

    // Chart data
    const [chartData, setChartData] = useState({
        revenue: [],
        bookings: [],
        userGrowth: [],
        carUtilization: []
    });

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

    useEffect(() => {
        // Role-based redirection with persistence
        const checkUserRole = () => {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user || !user.role) {
                navigate('/login');
                return false;
            }
            if (user.role !== 'admin') {
                navigate('/dashboard');
                return false;
            }
            return true;
        };

        // Set role preference in localStorage to persist redirection
        localStorage.setItem('preferredDashboard', 'admin');
        
        if (!checkUserRole()) return;
        
        fetchDashboardData();
    }, [navigate]);

    // Background refresh function that doesn't trigger loading states
    const backgroundRefresh = () => {
        fetchDashboardData(false); // Call with showLoading=false
    };

    // Set up auto-refresh interval that respects modal state
    useEffect(() => {
        const interval = setInterval(() => {
            if (!isAddCarModalOpen) {
                backgroundRefresh();
            }
        }, 10000);
        
        return () => clearInterval(interval);
    }, [isAddCarModalOpen]);

    // Handle page visibility change for real-time updates
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (!document.hidden && !isAddCarModalOpen) {
                backgroundRefresh();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [isAddCarModalOpen]);

    const fetchDashboardData = async (showLoading = true) => {
        try {
            if (showLoading) {
                setRefreshing(true);
            }
            
            // Log admin API calls in development
            if (import.meta.env.DEV) {
                console.log('🔄 Fetching admin dashboard data...');
                console.log('📊 API Endpoints:');
                console.log('  - Bookings: /api/bookings (admin)');
                console.log('  - Users: /api/admin/users');
                console.log('  - Cars: /api/cars');
            }
            
            const [bookingsRes, usersRes, carsRes] = await Promise.all([
                getAllBookings(),    // Admin: /api/bookings
                getAllUsers(),       // Admin: /api/admin/users  
                getCars()           // Public: /api/cars
            ]);

            const bookings = bookingsRes.data;
            const usersData = usersRes.data;
            const carsData = carsRes.data;

            // Log successful data fetch in development
            if (import.meta.env.DEV) {
                console.log('✅ Admin data fetched successfully:');
                console.log(`  - Bookings: ${bookings?.length || 0} items`);
                console.log(`  - Users: ${usersData?.length || 0} items`);
                console.log(`  - Cars: ${carsData?.length || 0} items`);
            }

            setAllBookings(bookings);
            setUsers(usersData);
            setCars(carsData);
            setRecentBookings(bookings.slice(0, 10));

            // Calculate stats
            const calculatedStats = calculateStats(bookings, usersData, carsData);
            setStats(calculatedStats);

            // Generate chart data
            generateChartData(bookings, usersData, carsData);

            // Generate notifications
            generateNotifications(bookings, carsData);

        } catch (error) {
            console.error('❌ Admin dashboard fetch error:', error);
            
            // Provide specific error messages for admin API issues
            if (error.response?.status === 401) {
                toast.error('Admin authentication required. Please log in as admin.');
            } else if (error.response?.status === 403) {
                toast.error('Admin access denied. You need admin privileges.');
            } else if (error.response?.status === 404) {
                toast.error('Admin API endpoints not found. Please check server configuration.');
            } else if (error.code === 'ERR_NETWORK') {
                toast.error('Cannot connect to server. Please ensure the backend is running on localhost:5000');
            } else {
                toast.error('Failed to fetch admin dashboard data');
            }
        } finally {
            setLoading(false);
            if (showLoading) {
                setRefreshing(false);
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('preferredDashboard');
        navigate('/login');
    }

    const calculateStats = (bookings, users, cars) => {
        const totalBookings = bookings.length;
        const pendingBookings = bookings.filter(b => b.status === 'pending').length;
        const approvedBookings = bookings.filter(b => b.status === 'approved').length;
        const availableCars = cars.filter(c => c.available).length;
        
        // Calculate revenue
        const totalRevenue = bookings
            .filter(b => b.status === 'approved')
            .reduce((sum, booking) => {
                const duration = Math.ceil((new Date(booking.returnDateTime) - new Date(booking.pickupDateTime)) / (1000 * 60 * 60 * 24));
                return sum + (booking.car?.pricePerDay || 0) * duration;
            }, 0);

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        const monthlyRevenue = bookings
            .filter(b => {
                const bookingDate = new Date(b.createdAt);
                return b.status === 'approved' && 
                       bookingDate.getMonth() === currentMonth && 
                       bookingDate.getFullYear() === currentYear;
            })
            .reduce((sum, booking) => {
                const duration = Math.ceil((new Date(booking.returnDateTime) - new Date(booking.pickupDateTime)) / (1000 * 60 * 60 * 24));
                return sum + (booking.car?.pricePerDay || 0) * duration;
            }, 0);

        return {
            totalUsers: users.length,
            totalCars: cars.length,
            totalBookings,
            pendingBookings,
            approvedBookings,
            availableCars,
            totalRevenue,
            monthlyRevenue,
            averageBookingValue: totalRevenue / (approvedBookings || 1),
            maintenanceDue: cars.filter(c => !c.available).length,
            topRatedCars: cars.filter(c => c.rating >= 4.5).length,
            activeBookings: bookings.filter(b => b.status === 'approved' && new Date(b.returnDateTime) > new Date()).length
        };
    };

    const generateChartData = (bookings, users, cars) => {
        // Revenue chart data (last 7 days)
        const last7Days = Array.from({length: 7}, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - i);
            return date.toISOString().split('T')[0];
        }).reverse();

        const revenueData = last7Days.map(date => {
            const dayBookings = bookings.filter(b => 
                b.status === 'approved' && 
                b.createdAt.split('T')[0] === date
            );
            const dayRevenue = dayBookings.reduce((sum, booking) => {
                const duration = Math.ceil((new Date(booking.returnDateTime) - new Date(booking.pickupDateTime)) / (1000 * 60 * 60 * 24));
                return sum + (booking.car?.pricePerDay || 0) * duration;
            }, 0);
            
            return {
                date: date.split('-').slice(1).join('/'),
                revenue: dayRevenue,
                bookings: dayBookings.length
            };
        });

        // Booking status data
        const bookingStatusData = [
            { name: 'Pending', value: bookings.filter(b => b.status === 'pending').length },
            { name: 'Approved', value: bookings.filter(b => b.status === 'approved').length },
            { name: 'Declined', value: bookings.filter(b => b.status === 'declined').length }
        ];

        // Car utilization data
        const carUtilizationData = cars.map(car => {
            const carBookings = bookings.filter(b => b.car?._id === car._id && b.status === 'approved');
            return {
                name: `${car.make} ${car.model}`,
                bookings: carBookings.length,
                revenue: carBookings.reduce((sum, booking) => {
                    const duration = Math.ceil((new Date(booking.returnDateTime) - new Date(booking.pickupDateTime)) / (1000 * 60 * 60 * 24));
                    return sum + car.pricePerDay * duration;
                }, 0)
            };
        }).sort((a, b) => b.bookings - a.bookings).slice(0, 5);

        setChartData({
            revenue: revenueData,
            bookings: bookingStatusData,
            userGrowth: revenueData,
            carUtilization: carUtilizationData
        });
    };

    const generateNotifications = (bookings, cars) => {
        const newNotifications = [];
        
        // New pending bookings
        const pendingCount = bookings.filter(b => b.status === 'pending').length;
        if (pendingCount > 0) {
            newNotifications.push({
                id: 'pending-bookings',
                type: 'warning',
                title: 'Pending Bookings',
                message: `${pendingCount} booking${pendingCount > 1 ? 's' : ''} awaiting approval`,
                time: 'Now',
                action: () => setActiveSection('bookings')
            });
        }

        // Cars needing maintenance
        const maintenanceCars = cars.filter(c => !c.available).length;
        if (maintenanceCars > 0) {
            newNotifications.push({
                id: 'maintenance-cars',
                type: 'error',
                title: 'Maintenance Required',
                message: `${maintenanceCars} car${maintenanceCars > 1 ? 's' : ''} unavailable`,
                time: '5 min ago',
                action: () => setActiveSection('cars')
            });
        }

        // Recent registrations
        const recentUsers = users.filter(u => {
            const userDate = new Date(u.createdAt);
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            return userDate > yesterday;
        }).length;

        if (recentUsers > 0) {
            newNotifications.push({
                id: 'new-users',
                type: 'success',
                title: 'New Registrations',
                message: `${recentUsers} new user${recentUsers > 1 ? 's' : ''} registered today`,
                time: '1 hour ago',
                action: () => setActiveSection('users')
            });
        }

        setNotifications(newNotifications);
    };



    const handleApproveBooking = async (bookingId) => {
        try {
            await approveBooking(bookingId);
            toast.success('Booking approved! Customer has been notified via email.');
            fetchDashboardData();
        } catch (error) {
            toast.error('Failed to approve booking');
        }
    };

    const handleDeclineBooking = async (bookingId) => {
        try {
            await declineBooking(bookingId);
            toast.success('Booking declined! Customer has been notified.');
            fetchDashboardData();
        } catch (error) {
            toast.error('Failed to decline booking');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await deleteUserAPI(userId);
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
                await deleteCar(carId);
                toast.success('Car deleted successfully');
                fetchDashboardData();
            } catch (error) {
                toast.error('Failed to delete car');
            }
        }
    };

    const toggleCarAvailability = async (carId, currentAvailability) => {
        try {
            await updateCarAvailability(carId, { available: !currentAvailability });
            toast.success(`Car ${!currentAvailability ? 'enabled' : 'disabled'} successfully`);
            fetchDashboardData();
        } catch (error) {
            toast.error('Failed to update car availability');
        }
    };

    const exportData = async (type) => {
        try {
            let data, filename;
            
            switch (type) {
                case 'bookings':
                    data = allBookings.map(booking => ({
                        'Booking ID': booking._id.toString().slice(-8).toUpperCase(),
                        'Customer': booking.fullName,
                        'Email': booking.email,
                        'Car': `${booking.car?.make} ${booking.car?.model}`,
                        'Pickup Date': new Date(booking.pickupDateTime).toLocaleDateString(),
                        'Return Date': new Date(booking.returnDateTime).toLocaleDateString(),
                        'Status': booking.status,
                        'Location': booking.location,
                        'Created': new Date(booking.createdAt).toLocaleDateString()
                    }));
                    filename = 'RidePe_Bookings_Export';
                    break;
                    
                case 'users':
                    data = users.map(user => ({
                        'User ID': user._id.slice(-8).toUpperCase(),
                        'Name': user.name,
                        'Username': user.username,
                        'Email': user.email,
                        'Role': user.role,
                        'Joined': new Date(user.createdAt).toLocaleDateString()
                    }));
                    filename = 'RidePe_Users_Export';
                    break;
                    
                case 'cars':
                    data = cars.map(car => ({
                        'Car ID': car._id.slice(-8).toUpperCase(),
                        'Make': car.make,
                        'Model': car.model,
                        'Year': car.year,
                        'Price Per Day': car.pricePerDay,
                        'Fuel Type': car.fuelType,
                        'Seats': car.seats,
                        'Available': car.available ? 'Yes' : 'No'
                    }));
                    filename = 'RidePe_Cars_Export';
                    break;
                    
                case 'analytics':
                    data = [
                        { Metric: 'Total Users', Value: stats.totalUsers },
                        { Metric: 'Total Cars', Value: stats.totalCars },
                        { Metric: 'Total Bookings', Value: stats.totalBookings },
                        { Metric: 'Pending Bookings', Value: stats.pendingBookings },
                        { Metric: 'Approved Bookings', Value: stats.approvedBookings },
                        { Metric: 'Available Cars', Value: stats.availableCars },
                        { Metric: 'Total Revenue', Value: `₹${stats.totalRevenue.toLocaleString()}` },
                        { Metric: 'Monthly Revenue', Value: `₹${stats.monthlyRevenue.toLocaleString()}` },
                        { Metric: 'Average Booking Value', Value: `₹${stats.averageBookingValue.toLocaleString()}` },
                        { Metric: 'Active Bookings', Value: stats.activeBookings }
                    ];
                    filename = 'RidePe_Analytics_Export';
                    break;
                    
                default:
                    throw new Error('Invalid export type');
            }

            // Create workbook and worksheet
            const ws = XLSX.utils.json_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Data');

            // Generate buffer
            const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            
            // Create blob and download
            const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} data exported successfully!`);
            
            // Send email notification with export summary
            await sendExportEmail(type, data.length, filename);
            
        } catch (error) {
            toast.error(`Failed to export ${type} data`);
            console.error('Export error:', error);
        }
    };

    const sendExportEmail = async (type, recordCount, filename) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const emailData = {
                name: user.name || 'Admin',
                email: user.email || 'admin@ridepe.com',
                subject: `RidePe ${type.charAt(0).toUpperCase() + type.slice(1)} Data Export`,
                message: `
                    Hello ${user.name || 'Admin'},

                    Your RidePe ${type} data export has been completed successfully.

                    Export Details:
                    - Type: ${type.charAt(0).toUpperCase() + type.slice(1)} Data
                    - Records: ${recordCount}
                    - File: ${filename}_${new Date().toISOString().split('T')[0]}.xlsx
                    - Generated: ${new Date().toLocaleString()}

                    This is an automated notification from the RidePe Admin Dashboard.

                    Best regards,
                    RidePe System
                `.trim()
            };

            await submitContactForm(emailData);
            toast.success('Export notification sent via email!');
        } catch (error) {
            console.error('Email notification failed:', error);
            toast.info('Export completed (email notification failed)');
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
                    <div className="text-center">
                        <CarLoader size="lg" className="text-primary-400 mb-6" />
                        <p className="text-white text-xl font-semibold">Loading Comprehensive Admin Dashboard...</p>
                        <p className="text-gray-300 mt-2">Fetching real-time data from database</p>
                    </div>
                </div>
            </AdminLayout>
        );
    }

    const handleAddCarModal = (isOpen) => {
        setIsAddCarModalOpen(isOpen)
    }

    console.log("%%%%%%%%%%%%%%%%", isAddCarModalOpen   )

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
            {/* Fixed Sidebar Navigation */}
                <div className="fixed left-0 top-0 h-full w-64 bg-white/10 backdrop-blur-lg border-r border-white/20 z-40">
                    <div className="p-6">
                        <h1 className="text-2xl font-bold text-white mb-8">RidePe Admin Dashboard</h1>
                        <div className="space-y-2">
                            {[
                                { id: 'overview', label: 'Overview', icon: FaHome },
                                { id: 'bookings', label: 'Bookings', icon: FaCalendarCheck },
                                { id: 'users', label: 'Users', icon: FaUsers },
                                { id: 'cars', label: 'Cars', icon: FaCar },
                                { id: 'analytics', label: 'Analytics', icon: FaChartBar },
                                { id: 'settings', label: 'Settings', icon: FaCogs }
                            ].map((section) => (
                                <button
                                    key={section.id}
                                    onClick={() => setActiveSection(section.id)}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-all duration-300 text-left ${
                                        activeSection === section.id
                                            ? 'bg-primary-600 text-white shadow-lg'
                                            : 'text-gray-300 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    <section.icon className="w-5 h-5" />
                                    <span>{section.label}</span>
                                </button>
                            ))}
                        </div>
                        
                        {/* Notifications in Sidebar */}
                        {notifications.length > 0 && (
                            <div className="mt-8">
                                <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
                                    <FaBell className="mr-2 w-4 h-4" />
                                    Live Notifications
                                    <span className="ml-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                                        {notifications.length}
                                    </span>
                                </h3>
                                <div className="space-y-2 max-h-40 overflow-y-auto">
                                    {notifications.slice(0, 3).map((notification) => (
                                        <div
                                            key={notification.id}
                                            onClick={notification.action}
                                            className={`p-3 rounded-lg border-l-4 cursor-pointer transition-colors text-xs ${
                                                notification.type === 'success' 
                                                    ? 'bg-green-500/10 border-green-500 hover:bg-green-500/20' 
                                                    : notification.type === 'warning'
                                                    ? 'bg-yellow-500/10 border-yellow-500 hover:bg-yellow-500/20'
                                                    : 'bg-red-500/10 border-red-500 hover:bg-red-500/20'
                                            }`}
                                        >
                                            <h4 className="font-medium text-white text-xs">{notification.title}</h4>
                                            <p className="text-gray-300 text-xs">{notification.message}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {/* Status and Refresh in Sidebar */}
                        <div className="absolute bottom-6 left-6 right-6 space-y-3">
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 rounded-full bg-green-400" />
                                    <span className="text-xs text-gray-300">
                                        Live
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={() => fetchDashboardData(true)}
                                disabled={refreshing}
                                className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                                <FaSync className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                                <span>Refresh</span>
                            </button>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                                <FaSignOutAlt className="w-4 h-4" />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </div>

            {/* Main Content - now with left margin for sidebar */}
            <div className="ml-64 px-4 sm:px-6 lg:px-8 py-8">
                    {/* Overview Section */}
                    {activeSection === 'overview' && (
                        <ComprehensiveOverview 
                            stats={stats}
                            recentBookings={recentBookings}
                            chartData={chartData}
                            onApprove={handleApproveBooking}
                            onDecline={handleDeclineBooking}
                            allBookings={allBookings}
                            users={users}
                            cars={cars}
                        />
                    )}
                    
                    {/* Bookings Section */}
                    {activeSection === 'bookings' && (
                        <BookingsSection 
                            bookings={allBookings || []}
                            onApprove={handleApproveBooking}
                            onDecline={handleDeclineBooking}
                            onExport={() => exportData('bookings')}
                        />
                    )}
                    
                    {/* Users Section */}
                    {activeSection === 'users' && (
                        <UsersSection 
                            users={users || []}
                            onDelete={handleDeleteUser}
                            onExport={() => exportData('users')}
                        />
                    )}
                    
                    {/* Cars Section */}
                    {activeSection === 'cars' && (
                        <AdminCars
                            onAddCarModalStateChange={handleAddCarModal}
                        />
                    )}
                    
                    {/* Analytics Section */}
                    {activeSection === 'analytics' && (
                        <AnalyticsSection 
                            stats={stats}
                            chartData={chartData}
                            onExport={() => exportData('analytics')}
                            allBookings={allBookings}
                            users={users}
                            cars={cars}
                        />
                    )}
                    
                    {/* Settings Section - Always rendered but hidden when not active */}
                    <div className={activeSection === 'settings' ? 'block' : 'hidden'}>
                        <AdminSettings />
                    </div>
            </div>
        </div>
    );
};

// Comprehensive Overview Component
const ComprehensiveOverview = ({ stats, recentBookings, chartData, onApprove, onDecline, allBookings, users, cars }) => {
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
    
    return (
    <div className="space-y-8">
        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
                { 
                    label: 'Total Users', 
                    value: stats.totalUsers, 
                    icon: FaUsers, 
                    color: 'blue',
                    change: '+12%',
                    description: 'Registered users'
                },
                { 
                    label: 'Total Cars', 
                    value: stats.totalCars, 
                    icon: FaCar, 
                    color: 'green',
                    change: '+5%',
                    description: 'Fleet vehicles'
                },
                { 
                    label: 'Total Bookings', 
                    value: stats.totalBookings, 
                    icon: FaCalendarCheck, 
                    color: 'purple',
                    change: '+18%',
                    description: 'All bookings'
                },
                { 
                    label: 'Monthly Revenue', 
                    value: `₹${stats.monthlyRevenue?.toLocaleString() || 0}`, 
                    icon: FaDollarSign, 
                    color: 'yellow',
                    change: '+25%',
                    description: 'This month'
                }
            ].map((stat, index) => (
                <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`bg-gradient-to-r from-${stat.color}-500 to-${stat.color}-600 rounded-xl p-6 text-white shadow-xl relative overflow-hidden`}
                >
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-white/10 rounded-full" />
                    <div className="relative">
                        <div className="flex items-center justify-between mb-2">
                            <stat.icon className="w-8 h-8 opacity-80" />
                            <span className="text-sm font-medium opacity-80">{stat.change}</span>
                        </div>
                        <p className="text-sm opacity-80">{stat.label}</p>
                        <p className="text-3xl font-bold mb-1">{stat.value}</p>
                        <p className="text-xs opacity-70">{stat.description}</p>
                    </div>
                </motion.div>
            ))}
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
                { label: 'Pending Bookings', value: stats.pendingBookings, icon: FaClock, color: 'orange' },
                { label: 'Available Cars', value: stats.availableCars, icon: FaCheckCircle, color: 'green' },
                { label: 'Active Bookings', value: stats.activeBookings, icon: FaCalendarAlt, color: 'blue' },
                { label: 'Avg Booking Value', value: `₹${Math.round(stats.averageBookingValue || 0).toLocaleString()}`, icon: FaChartLine, color: 'purple' }
            ].map((stat, index) => (
                <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-300">{stat.label}</p>
                            <p className="text-xl font-bold text-white">{stat.value}</p>
                        </div>
                        <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
                    </div>
                </motion.div>
            ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Revenue Chart */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Revenue Trend (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData.revenue}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="date" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip 
                            contentStyle={{ 
                                backgroundColor: '#1F2937', 
                                border: 'none', 
                                borderRadius: '8px',
                                color: '#FFFFFF'
                            }} 
                        />
                        <Legend />
                        <Line type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={3} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Booking Status Pie Chart */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Booking Status Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={chartData.bookings}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            label
                        >
                            {chartData.bookings.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">Recent Bookings</h3>
                <span className="text-sm text-gray-300">Last 10 bookings</span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-white/20">
                            <th className="pb-3 text-gray-300">Customer</th>
                            <th className="pb-3 text-gray-300">Car</th>
                            <th className="pb-3 text-gray-300">Date</th>
                            <th className="pb-3 text-gray-300">Status</th>
                            <th className="pb-3 text-gray-300">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recentBookings.map((booking, index) => (
                            <motion.tr 
                                key={booking._id} 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="border-b border-white/10"
                            >
                                <td className="py-3 text-white">{booking.fullName}</td>
                                <td className="py-3 text-gray-300">{booking.car?.make} {booking.car?.model}</td>
                                <td className="py-3 text-gray-300">{new Date(booking.createdAt).toLocaleDateString()}</td>
                                <td className="py-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        booking.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                                        booking.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                        'bg-red-500/20 text-red-400'
                                    }`}>
                                        {booking.status}
                                    </span>
                                </td>
                                <td className="py-3">
                                    {booking.status === 'pending' && (
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => onApprove(booking._id)}
                                                className="p-1 bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                                                title="Approve"
                                            >
                                                <FaCheck className="w-3 h-3" />
                                            </button>
                                            <button
                                                onClick={() => onDecline(booking._id)}
                                                className="p-1 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
                                                title="Decline"
                                            >
                                                <FaTimes className="w-3 h-3" />
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    );
};

// Bookings Section Component
const BookingsSection = ({ bookings, onApprove, onDecline, onExport }) => (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-3xl font-bold text-white">Bookings Management</h2>
                <p className="text-gray-300 mt-1">Manage all customer bookings and reservations</p>
            </div>
            <button
                onClick={onExport}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
                <FaFileExcel className="w-4 h-4" />
                <span>Export Excel</span>
            </button>
        </div>
        
        {/* Booking Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[
                { label: 'Total Bookings', value: bookings.length, color: 'blue' },
                { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, color: 'yellow' },
                { label: 'Approved', value: bookings.filter(b => b.status === 'approved').length, color: 'green' },
                { label: 'Declined', value: bookings.filter(b => b.status === 'declined').length, color: 'red' }
            ].map((stat) => (
                <div key={stat.label} className={`bg-${stat.color}-500/20 border border-${stat.color}-500/30 rounded-lg p-4`}>
                    <p className="text-sm text-gray-300">{stat.label}</p>
                    <p className={`text-2xl font-bold text-${stat.color}-400`}>{stat.value}</p>
                </div>
            ))}
        </div>
        
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
            {bookings.length === 0 ? (
                <div className="text-center py-12">
                    <FaCalendarCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Bookings Found</h3>
                    <p className="text-gray-300">There are no bookings to display at the moment.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/20">
                                <th className="pb-3 text-gray-300">ID</th>
                                <th className="pb-3 text-gray-300">Customer</th>
                                <th className="pb-3 text-gray-300">Car</th>
                                <th className="pb-3 text-gray-300">Pickup</th>
                                <th className="pb-3 text-gray-300">Return</th>
                                <th className="pb-3 text-gray-300">Status</th>
                                <th className="pb-3 text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map((booking, index) => (
                            <motion.tr 
                                key={booking._id} 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="border-b border-white/10 hover:bg-white/5"
                            >
                                <td className="py-3 text-white font-mono text-sm">{booking._id.toString().slice(-8).toUpperCase()}</td>
                                <td className="py-3 text-white">{booking.fullName}</td>
                                <td className="py-3 text-gray-300">{booking.car?.make} {booking.car?.model}</td>
                                <td className="py-3 text-gray-300">{new Date(booking.pickupDateTime).toLocaleDateString()}</td>
                                <td className="py-3 text-gray-300">{new Date(booking.returnDateTime).toLocaleDateString()}</td>
                                <td className="py-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        booking.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                                        booking.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                        'bg-red-500/20 text-red-400'
                                    }`}>
                                        {booking.status}
                                    </span>
                                </td>
                                <td className="py-3">
                                    {booking.status === 'pending' && (
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => onApprove(booking._id)}
                                                className="p-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                                                title="Approve"
                                            >
                                                <FaCheck className="w-3 h-3" />
                                            </button>
                                            <button
                                                onClick={() => onDecline(booking._id)}
                                                className="p-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
                                                title="Decline"
                                            >
                                                <FaTimes className="w-3 h-3" />
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    </div>
);

// Users Section Component  
const UsersSection = ({ users, onDelete, onExport }) => (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-3xl font-bold text-white">Users Management</h2>
                <p className="text-gray-300 mt-1">Manage registered users and their accounts</p>
            </div>
            <button
                onClick={onExport}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
                <FaFileExcel className="w-4 h-4" />
                <span>Export Excel</span>
            </button>
        </div>
        
        {/* User Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[
                { label: 'Total Users', value: users.length, color: 'blue' },
                { label: 'Admins', value: users.filter(u => u.role === 'admin').length, color: 'purple' },
                { label: 'Regular Users', value: users.filter(u => u.role === 'user').length, color: 'green' }
            ].map((stat) => (
                <div key={stat.label} className={`bg-${stat.color}-500/20 border border-${stat.color}-500/30 rounded-lg p-4`}>
                    <p className="text-sm text-gray-300">{stat.label}</p>
                    <p className={`text-2xl font-bold text-${stat.color}-400`}>{stat.value}</p>
                </div>
            ))}
        </div>
        
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
            {users.length === 0 ? (
                <div className="text-center py-12">
                    <FaUsers className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Users Found</h3>
                    <p className="text-gray-300">There are no users to display at the moment.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/20">
                                <th className="pb-3 text-gray-300">ID</th>
                                <th className="pb-3 text-gray-300">Name</th>
                                <th className="pb-3 text-gray-300">Username</th>
                                <th className="pb-3 text-gray-300">Email</th>
                                <th className="pb-3 text-gray-300">Role</th>
                                <th className="pb-3 text-gray-300">Joined</th>
                                <th className="pb-3 text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user, index) => (
                            <motion.tr 
                                key={user._id} 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="border-b border-white/10 hover:bg-white/5"
                            >
                                <td className="py-3 text-white font-mono text-sm">{user._id.slice(-8).toUpperCase()}</td>
                                <td className="py-3 text-white">{user.name}</td>
                                <td className="py-3 text-gray-300">{user.username}</td>
                                <td className="py-3 text-gray-300">{user.email}</td>
                                <td className="py-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' :
                                        'bg-blue-500/20 text-blue-400'
                                    }`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="py-3 text-gray-300">{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td className="py-3">
                                    {user.role !== 'admin' && (
                                        <button
                                            onClick={() => onDelete(user._id)}
                                            className="p-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
                                            title="Delete User"
                                        >
                                            <FaTrash className="w-3 h-3" />
                                        </button>
                                    )}
                                </td>
                            </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    </div>
);

// Cars Section Component
const CarsSection = ({ cars, onDelete, onToggleAvailability, onExport }) => (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-3xl font-bold text-white">Fleet Management</h2>
                <p className="text-gray-300 mt-1">Manage your vehicle fleet and availability</p>
            </div>
            <button
                onClick={onExport}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
                <FaFileExcel className="w-4 h-4" />
                <span>Export Excel</span>
            </button>
            <button
                onClick={() => setShowAddModal(true)}
                className="mt-4 lg:mt-0 bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-primary-700 hover:to-secondary-700 transition-all duration-300 flex items-center space-x-2"
            >
                <FaPlus />
                <span>Add New Car</span>
            </button>
        </div>
        
        {/* Car Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[
                { label: 'Total Cars', value: cars.length, color: 'blue' },
                { label: 'Available', value: cars.filter(c => c.available).length, color: 'green' },
                { label: 'In Maintenance', value: cars.filter(c => !c.available).length, color: 'red' }
            ].map((stat) => (
                <div key={stat.label} className={`bg-${stat.color}-500/20 border border-${stat.color}-500/30 rounded-lg p-4`}>
                    <p className="text-sm text-gray-300">{stat.label}</p>
                    <p className={`text-2xl font-bold text-${stat.color}-400`}>{stat.value}</p>
                </div>
            ))}
        </div>
        
        {cars.length === 0 ? (
            <div className="text-center py-12">
                <FaCar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Cars Found</h3>
                <p className="text-gray-300">There are no cars in the fleet at the moment.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cars.map((car, index) => (
                <motion.div
                    key={car._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-colors"
                >
                    <img 
                        src={car.image} 
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                    <div className="space-y-2">
                        <h3 className="text-xl font-semibold text-white">{car.make} {car.model}</h3>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <p className="text-gray-300">Year: {car.year}</p>
                            <p className="text-gray-300">Seats: {car.seats}</p>
                            <p className="text-gray-300">Fuel: {car.fuelType}</p>
                            <p className="text-gray-300">₹{car.pricePerDay}/day</p>
                        </div>
                        <div className="flex items-center justify-between pt-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                car.available ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                            }`}>
                                {car.available ? 'Available' : 'Unavailable'}
                            </span>
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => onToggleAvailability(car._id, car.available)}
                                    className={`p-2 ${car.available ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'} text-white rounded transition-colors`}
                                    title={car.available ? 'Disable' : 'Enable'}
                                >
                                    {car.available ? <FaPause className="w-3 h-3" /> : <FaPlay className="w-3 h-3" />}
                                </button>
                                <button
                                    onClick={() => onDelete(car._id)}
                                    className="p-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
                                    title="Delete"
                                >
                                    <FaTrash className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
                ))}
            </div>
        )}
    </div>
);

// Analytics Section Component
const AnalyticsSection = ({ stats, chartData, onExport, allBookings, users, cars }) => (
    <div className="space-y-8">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-3xl font-bold text-white">Analytics & Insights</h2>
                <p className="text-gray-300 mt-1">Business performance metrics and data insights</p>
            </div>
            <button
                onClick={onExport}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
                <FaFileExcel className="w-4 h-4" />
                <span>Export Analytics</span>
            </button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
                { 
                    label: 'Total Revenue', 
                    value: `₹${stats.totalRevenue?.toLocaleString() || 0}`, 
                    change: '+12%', 
                    icon: FaDollarSign,
                    color: 'green'
                },
                { 
                    label: 'Avg Booking Value', 
                    value: `₹${Math.round(stats.averageBookingValue || 0).toLocaleString()}`, 
                    change: '+8%', 
                    icon: FaChartLine,
                    color: 'blue'
                },
                { 
                    label: 'Active Bookings', 
                    value: stats.activeBookings, 
                    change: '+15%', 
                    icon: FaCalendarCheck,
                    color: 'purple'
                },
                { 
                    label: 'Available Cars', 
                    value: stats.availableCars, 
                    change: '-2%', 
                    icon: FaCar,
                    color: 'orange'
                }
            ].map((metric, index) => (
                <motion.div 
                    key={metric.label} 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`bg-gradient-to-r from-${metric.color}-500 to-${metric.color}-600 rounded-xl p-6 text-white`}
                >
                    <div className="flex items-center justify-between mb-2">
                        <metric.icon className="w-8 h-8 opacity-80" />
                        <span className={`text-sm font-medium ${metric.change.startsWith('+') ? 'text-green-200' : 'text-red-200'}`}>
                            {metric.change}
                        </span>
                    </div>
                    <p className="text-sm opacity-80">{metric.label}</p>
                    <p className="text-2xl font-bold">{metric.value}</p>
                    <p className="text-xs opacity-70">vs last month</p>
                </motion.div>
            ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Car Utilization */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Top Performing Cars</h3>
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chartData.carUtilization}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="name" stroke="#9CA3AF" angle={-45} textAnchor="end" height={100} />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip 
                            contentStyle={{ 
                                backgroundColor: '#1F2937', 
                                border: 'none', 
                                borderRadius: '8px',
                                color: '#FFFFFF'
                            }} 
                        />
                        <Bar dataKey="bookings" fill="#3B82F6" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Revenue Trend */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Revenue & Bookings Trend</h3>
                <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={chartData.revenue}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="date" stroke="#9CA3AF" />
                        <YAxis yAxisId="left" stroke="#9CA3AF" />
                        <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" />
                        <Tooltip 
                            contentStyle={{ 
                                backgroundColor: '#1F2937', 
                                border: 'none', 
                                borderRadius: '8px',
                                color: '#FFFFFF'
                            }} 
                        />
                        <Legend />
                        <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={3} />
                        <Line yAxisId="right" type="monotone" dataKey="bookings" stroke="#10B981" strokeWidth={3} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Additional Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h4 className="text-lg font-semibold text-white mb-4">Revenue Sources</h4>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-gray-300">Car Rentals</span>
                        <span className="text-white font-semibold">85%</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-gray-300">Premium Services</span>
                        <span className="text-white font-semibold">15%</span>
                    </div>
                </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h4 className="text-lg font-semibold text-white mb-4">Popular Car Types</h4>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-gray-300">SUV</span>
                        <span className="text-white font-semibold">45%</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-gray-300">Sedan</span>
                        <span className="text-white font-semibold">35%</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-gray-300">Hatchback</span>
                        <span className="text-white font-semibold">20%</span>
                    </div>
                </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h4 className="text-lg font-semibold text-white mb-4">Growth Metrics</h4>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-gray-300">Monthly Growth</span>
                        <span className="text-green-400 font-semibold">+23%</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-gray-300">User Retention</span>
                        <span className="text-green-400 font-semibold">78%</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

// Settings Section Component
const SettingsSection = ({ onExportBookings, onExportUsers, onExportCars, onExportAnalytics, stats }) => (
    <div className="space-y-8">
        <div>
            <h2 className="text-3xl font-bold text-white">Settings & Administration</h2>
            <p className="text-gray-300 mt-1">System settings and data management</p>
        </div>

        {/* Data Export Section */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Data Export with Email Notifications</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { 
                        label: 'Bookings Data', 
                        onClick: onExportBookings, 
                        icon: FaCalendarCheck, 
                        description: 'Export all booking records with email notification',
                        count: stats.totalBookings
                    },
                    { 
                        label: 'Users Data', 
                        onClick: onExportUsers, 
                        icon: FaUsers, 
                        description: 'Export user information with email notification',
                        count: stats.totalUsers
                    },
                    { 
                        label: 'Cars Data', 
                        onClick: onExportCars, 
                        icon: FaCar, 
                        description: 'Export vehicle inventory with email notification',
                        count: stats.totalCars
                    },
                    { 
                        label: 'Analytics Data', 
                        onClick: onExportAnalytics, 
                        icon: FaChartBar, 
                        description: 'Export analytics metrics with email notification',
                        count: 'Reports'
                    }
                ].map((item, index) => (
                    <motion.button
                        key={item.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={item.onClick}
                        className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white p-6 rounded-xl text-left transition-all duration-300 transform hover:scale-105"
                    >
                        <div className="flex items-center space-x-3 mb-3">
                            <item.icon className="w-6 h-6" />
                            <h4 className="font-semibold">{item.label}</h4>
                        </div>
                        <p className="text-sm text-green-100 mb-2">{item.description}</p>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <FaFileExcel className="w-4 h-4" />
                                <span className="text-sm">Excel Format</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <FaEnvelope className="w-4 h-4" />
                                <span className="text-sm">Email</span>
                            </div>
                        </div>
                        <div className="mt-2 text-xs opacity-75">
                            Records: {item.count}
                        </div>
                    </motion.button>
                ))}
            </div>
        </div>

        {/* System Information */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-6">System Information</h3>
                <div className="space-y-4">
                    <div className="flex justify-between">
                        <span className="text-gray-300">Application:</span>
                        <span className="text-white">RidePe v2.0.0</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-300">Last Updated:</span>
                        <span className="text-white">{new Date().toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-300">Server Status:</span>
                        <span className="text-green-400 flex items-center">
                            <div className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                            Online
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-300">Database:</span>
                        <span className="text-green-400 flex items-center">
                            <div className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                            Connected
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-300">Auto Refresh:</span>
                        <span className="text-white">10 seconds</span>
                    </div>
                </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-6">Quick Actions</h3>
                <div className="space-y-3">
                    <button className="w-full flex items-center space-x-3 p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                        <FaSync className="w-4 h-4" />
                        <span>Refresh All Data</span>
                    </button>
                    <button className="w-full flex items-center space-x-3 p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
                        <FaDownload className="w-4 h-4" />
                        <span>Backup Database</span>
                    </button>
                    <button className="w-full flex items-center space-x-3 p-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors">
                        <FaCogs className="w-4 h-4" />
                        <span>System Maintenance</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
);

export default ComprehensiveAdminDashboard;
