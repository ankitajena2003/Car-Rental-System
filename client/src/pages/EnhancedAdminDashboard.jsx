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
    FaEnvelope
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
import AdminLayout from '../components/AdminLayout';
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

const EnhancedAdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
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
    
    const navigate = useNavigate();

    // Chart data
    const [chartData, setChartData] = useState({
        revenue: [],
        bookings: [],
        userGrowth: [],
        carUtilization: []
    });

    let COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

    useEffect(() => {
        // Role-based redirection with persistence
        const checkUserRole = () => {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user || !user.role) {
                // If no user info, redirect to login
                navigate('/login');
                return false;
            }
            if (user.role !== 'admin') {
                // If not admin, redirect to user dashboard
                navigate('/dashboard');
                return false;
            }
            return true;
        };

        // Set role preference in localStorage to persist redirection
        localStorage.setItem('preferredDashboard', 'admin');
        
        if (!checkUserRole()) return;
        
        fetchDashboardData();
        
        // Set up real-time updates every 15 seconds
        const interval = setInterval(fetchDashboardData, 15000);
        
        return () => clearInterval(interval);
    }, [navigate]);

    // Handle page visibility change for real-time updates
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                fetchDashboardData(); // Refresh when page becomes visible
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, []);

    const fetchDashboardData = async () => {
        try {
            setRefreshing(true);
            
            const [bookingsRes, usersRes, carsRes] = await Promise.all([
                getAllBookings(),
                getAllUsers(),
                getCars()
            ]);

            const bookings = bookingsRes.data;
            const usersData = usersRes.data;
            const carsData = carsRes.data;

            setAllBookings(bookings);
            setUsers(usersData);
            setCars(carsData);
            setRecentBookings(bookings.slice(0, 5));

            // Calculate stats
            const calculatedStats = calculateStats(bookings, usersData, carsData);
            setStats(calculatedStats);

            // Generate chart data
            generateChartData(bookings, usersData, carsData);

            // Generate notifications
            generateNotifications(bookings, carsData);

        } catch (error) {
            toast.error('Failed to fetch dashboard data');
            console.error('Dashboard fetch error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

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
            userGrowth: revenueData, // Simplified for now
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
                action: () => setActiveTab('bookings')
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
                action: () => setActiveTab('cars')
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
                action: () => setActiveTab('users')
            });
        }

        setNotifications(newNotifications);
    };

    const handleApproveBooking = async (bookingId) => {
        try {
            await approveBooking(bookingId);
            toast.success('Booking approved! Customer has been notified via email.');
            fetchDashboardData(); // Refresh data
        } catch (error) {
            toast.error('Failed to approve booking');
        }
    };

    const handleDeclineBooking = async (bookingId) => {
        try {
            await declineBooking(bookingId);
            toast.success('Booking declined! Customer has been notified.');
            fetchDashboardData(); // Refresh data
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

    const tabs = [
        { id: 'overview', label: 'Overview', icon: FaHome },
        { id: 'bookings', label: 'Bookings', icon: FaCalendarCheck },
        { id: 'users', label: 'Users', icon: FaUsers },
        { id: 'cars', label: 'Cars', icon: FaCar },
        { id: 'analytics', label: 'Analytics', icon: FaChartBar },
        { id: 'settings', label: 'Settings', icon: FaCogs }
    ];

    if (loading) {
        return (
            <AdminLayout>
                <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
                    <div className="text-center">
                        <CarLoader size="lg" className="text-primary-400 mb-6" />
                        <p className="text-white text-xl font-semibold">Loading Admin Dashboard...</p>
                        <p className="text-gray-300 mt-2">Fetching real-time data</p>
                    </div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
                {/* Header with Tabs */}
                <div className="bg-white/10 backdrop-blur-lg border-b border-white/20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between py-4">
                            <div className="flex items-center space-x-8">
                                <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
                                <div className="flex space-x-1">
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                                                activeTab === tab.id
                                                    ? 'bg-primary-600 text-white shadow-lg'
                                                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                                            }`}
                                        >
                                            <tab.icon className="w-4 h-4" />
                                            <span>{tab.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="flex items-center space-x-4">
                                {/* Notifications */}
                                <div className="relative">
                                    <button className="relative p-2 text-gray-300 hover:text-white transition-colors">
                                        <FaBell className="w-5 h-5" />
                                        {notifications.length > 0 && (
                                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                                {notifications.length}
                                            </span>
                                        )}
                                    </button>
                                    
                                    {notifications.length > 0 && (
                                        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-xl border z-50">
                                            <div className="p-4 border-b">
                                                <h3 className="font-semibold text-gray-800">Notifications</h3>
                                            </div>
                                            <div className="max-h-64 overflow-y-auto">
                                                {notifications.map((notification) => (
                                                    <div
                                                        key={notification.id}
                                                        onClick={notification.action}
                                                        className="p-4 hover:bg-gray-50 border-b cursor-pointer"
                                                    >
                                                        <div className="flex items-start space-x-3">
                                                            <div className={`w-2 h-2 rounded-full mt-2 ${
                                                                notification.type === 'success' ? 'bg-green-500' :
                                                                notification.type === 'warning' ? 'bg-yellow-500' :
                                                                'bg-red-500'
                                                            }`} />
                                                            <div className="flex-1">
                                                                <h4 className="font-medium text-gray-800">{notification.title}</h4>
                                                                <p className="text-sm text-gray-600">{notification.message}</p>
                                                                <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Refresh Button */}
                                <button
                                    onClick={fetchDashboardData}
                                    disabled={refreshing}
                                    className="flex items-center space-x-2 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                                >
                                    <FaSync className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                                    <span>Refresh</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tab Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {activeTab === 'overview' && (
                        <OverviewTab 
                            stats={stats} 
                            recentBookings={recentBookings} 
                            chartData={chartData}
                            onApprove={handleApproveBooking}
                            onDecline={handleDeclineBooking}
                        />
                    )}
                    
                    {activeTab === 'bookings' && (
                        <BookingsTab 
                            bookings={allBookings} 
                            onApprove={handleApproveBooking}
                            onDecline={handleDeclineBooking}
                            onExport={() => exportData('bookings')}
                        />
                    )}
                    
                    {activeTab === 'users' && (
                        <UsersTab 
                            users={users} 
                            onDelete={handleDeleteUser}
                            onExport={() => exportData('users')}
                        />
                    )}
                    
                    {activeTab === 'cars' && (
                        <CarsTab 
                            cars={cars} 
                            onDelete={handleDeleteCar}
                            onToggleAvailability={toggleCarAvailability}
                            onExport={() => exportData('cars')}
                        />
                    )}
                    
                    {activeTab === 'analytics' && (
                        <AnalyticsTab 
                            stats={stats} 
                            chartData={chartData}
                            onExport={() => exportData('analytics')}
                        />
                    )}
                    
                    {activeTab === 'settings' && (
                        <SettingsTab 
                            onExportBookings={() => exportData('bookings')}
                            onExportUsers={() => exportData('users')}
                            onExportCars={() => exportData('cars')}
                            onExportAnalytics={() => exportData('analytics')}
                        />
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};

// Overview Tab Component
const OverviewTab = ({ stats, recentBookings, chartData, onApprove, onDecline }) => (
    <div className="space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
                { label: 'Total Users', value: stats.totalUsers, icon: FaUsers, color: 'blue' },
                { label: 'Total Cars', value: stats.totalCars, icon: FaCar, color: 'green' },
                { label: 'Total Bookings', value: stats.totalBookings, icon: FaCalendarCheck, color: 'purple' },
                { label: 'Monthly Revenue', value: `₹${stats.monthlyRevenue?.toLocaleString() || 0}`, icon: FaDollarSign, color: 'yellow' }
            ].map((stat, index) => (
                <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`bg-gradient-to-r from-${stat.color}-500 to-${stat.color}-600 rounded-xl p-6 text-white shadow-xl`}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm opacity-80">{stat.label}</p>
                            <p className="text-2xl font-bold">{stat.value}</p>
                        </div>
                        <stat.icon className="w-8 h-8 opacity-80" />
                    </div>
                </motion.div>
            ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Revenue Chart */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Revenue Trend</h3>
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
                        <Line type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Booking Status Pie Chart */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Booking Status</h3>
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
            <h3 className="text-xl font-semibold text-white mb-4">Recent Bookings</h3>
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
                        {recentBookings.map((booking) => (
                            <tr key={booking._id} className="border-b border-white/10">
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
                                                className="p-1 bg-green-600 hover:bg-green-700 text-white rounded"
                                            >
                                                <FaCheck className="w-3 h-3" />
                                            </button>
                                            <button
                                                onClick={() => onDecline(booking._id)}
                                                className="p-1 bg-red-600 hover:bg-red-700 text-white rounded"
                                            >
                                                <FaTimes className="w-3 h-3" />
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
);

// Bookings Tab Component
const BookingsTab = ({ bookings, onApprove, onDecline, onExport }) => (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">All Bookings</h2>
            <button
                onClick={onExport}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
                <FaFileExcel className="w-4 h-4" />
                <span>Export Excel</span>
            </button>
        </div>
        
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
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
                        {bookings.map((booking) => (
                            <tr key={booking._id} className="border-b border-white/10">
                                <td className="py-3 text-white">{booking._id.toString().slice(-8).toUpperCase()}</td>
                                <td className="py-3 text-white">{booking.fullName}</td>
                                <td className="py-3 text-gray-300">{booking.car?.make} {booking.car?.model}</td>
                                <td className="py-3 text-gray-300">{new Date(booking.pickupDateTime).toLocaleDateString()}</td>
                                <td className="py-3 text-gray-300">{new Date(booking.returnDateTime).toLocaleDateString()}</td>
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
                                                className="p-2 bg-green-600 hover:bg-green-700 text-white rounded"
                                                title="Approve"
                                            >
                                                <FaCheck className="w-3 h-3" />
                                            </button>
                                            <button
                                                onClick={() => onDecline(booking._id)}
                                                className="p-2 bg-red-600 hover:bg-red-700 text-white rounded"
                                                title="Decline"
                                            >
                                                <FaTimes className="w-3 h-3" />
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
);

// Users Tab Component
const UsersTab = ({ users, onDelete, onExport }) => (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">All Users</h2>
            <button
                onClick={onExport}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
                <FaFileExcel className="w-4 h-4" />
                <span>Export Excel</span>
            </button>
        </div>
        
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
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
                        {users.map((user) => (
                            <tr key={user._id} className="border-b border-white/10">
                                <td className="py-3 text-white">{user._id.slice(-8).toUpperCase()}</td>
                                <td className="py-3 text-white">{user.name}</td>
                                <td className="py-3 text-gray-300">{user.username}</td>
                                <td className="py-3 text-gray-300">{user.email}</td>
                                <td className="py-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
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
                                            className="p-2 bg-red-600 hover:bg-red-700 text-white rounded"
                                            title="Delete User"
                                        >
                                            <FaTrash className="w-3 h-3" />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
);

// Cars Tab Component
const CarsTab = ({ cars, onDelete, onToggleAvailability, onExport }) => (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">All Cars</h2>
            <button
                onClick={onExport}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
                <FaFileExcel className="w-4 h-4" />
                <span>Export Excel</span>
            </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car) => (
                <motion.div
                    key={car._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6"
                >
                    <img 
                        src={car.image} 
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                    <div className="space-y-2">
                        <h3 className="text-xl font-semibold text-white">{car.make} {car.model}</h3>
                        <p className="text-gray-300">Year: {car.year}</p>
                        <p className="text-gray-300">Price: ₹{car.pricePerDay}/day</p>
                        <p className="text-gray-300">Fuel: {car.fuelType}</p>
                        <p className="text-gray-300">Seats: {car.seats}</p>
                        <div className="flex items-center justify-between pt-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                car.available ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                            }`}>
                                {car.available ? 'Available' : 'Unavailable'}
                            </span>
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => onToggleAvailability(car._id, car.available)}
                                    className={`p-2 ${car.available ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'} text-white rounded`}
                                    title={car.available ? 'Disable' : 'Enable'}
                                >
                                    {car.available ? <FaPause className="w-3 h-3" /> : <FaPlay className="w-3 h-3" />}
                                </button>
                                <button
                                    onClick={() => onDelete(car._id)}
                                    className="p-2 bg-red-600 hover:bg-red-700 text-white rounded"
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
    </div>
);

// Analytics Tab Component
const AnalyticsTab = ({ stats, chartData, onExport }) => (
    <div className="space-y-8">
        <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Analytics</h2>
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
                { label: 'Total Revenue', value: `₹${stats.totalRevenue?.toLocaleString() || 0}`, change: '+12%', icon: FaDollarSign },
                { label: 'Avg Booking Value', value: `₹${Math.round(stats.averageBookingValue || 0).toLocaleString()}`, change: '+8%', icon: FaChartLine },
                { label: 'Active Bookings', value: stats.activeBookings, change: '+15%', icon: FaCalendarCheck },
                { label: 'Available Cars', value: stats.availableCars, change: '-2%', icon: FaCar }
            ].map((metric, index) => (
                <div key={metric.label} className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-300 text-sm">{metric.label}</p>
                            <p className="text-2xl font-bold text-white">{metric.value}</p>
                            <p className={`text-sm ${metric.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                                {metric.change} vs last month
                            </p>
                        </div>
                        <metric.icon className="w-8 h-8 text-gray-400" />
                    </div>
                </div>
            ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Car Utilization */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Top Performing Cars</h3>
                <ResponsiveContainer width="100%" height={300}>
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
                <ResponsiveContainer width="100%" height={300}>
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
                        <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2} />
                        <Line yAxisId="right" type="monotone" dataKey="bookings" stroke="#10B981" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    </div>
);

// Settings Tab Component
const SettingsTab = ({ onExportBookings, onExportUsers, onExportCars, onExportAnalytics }) => (
    <div className="space-y-8">
        <h2 className="text-2xl font-bold text-white">Settings & Data Export</h2>

        {/* Data Export Section */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Data Export</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Bookings Data', onClick: onExportBookings, icon: FaCalendarCheck, description: 'Export all booking records' },
                    { label: 'Users Data', onClick: onExportUsers, icon: FaUsers, description: 'Export user information' },
                    { label: 'Cars Data', onClick: onExportCars, icon: FaCar, description: 'Export vehicle inventory' },
                    { label: 'Analytics Data', onClick: onExportAnalytics, icon: FaChartBar, description: 'Export analytics metrics' }
                ].map((item) => (
                    <button
                        key={item.label}
                        onClick={item.onClick}
                        className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white p-6 rounded-xl text-left transition-all duration-300 transform hover:scale-105"
                    >
                        <div className="flex items-center space-x-3 mb-3">
                            <item.icon className="w-6 h-6" />
                            <h4 className="font-semibold">{item.label}</h4>
                        </div>
                        <p className="text-sm text-green-100">{item.description}</p>
                        <div className="flex items-center space-x-2 mt-4">
                            <FaFileExcel className="w-4 h-4" />
                            <span className="text-sm">Excel Format</span>
                        </div>
                    </button>
                ))}
            </div>
        </div>

        {/* System Information */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-6">System Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <div className="flex justify-between">
                        <span className="text-gray-300">Version:</span>
                        <span className="text-white">v2.0.0</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-300">Last Updated:</span>
                        <span className="text-white">{new Date().toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-300">Server Status:</span>
                        <span className="text-green-400">Online</span>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="flex justify-between">
                        <span className="text-gray-300">Database:</span>
                        <span className="text-green-400">Connected</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-300">Environment:</span>
                        <span className="text-white">Production</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-300">Auto Refresh:</span>
                        <span className="text-green-400">30s</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

export default EnhancedAdminDashboard;
