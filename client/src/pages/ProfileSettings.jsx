import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaEdit,
    FaSave,
    FaTimes,
    FaEye,
    FaEyeSlash,
    FaLock,
    FaSignOutAlt,
    FaUserEdit,
    FaKey,
    FaArrowLeft,
    FaShieldAlt,
    FaCheck,
    FaUserCircle,
    FaStar
} from 'react-icons/fa';
import Layout from '../components/Layout';
import { getUserProfile, updateUserProfile, changePassword } from '../services/api';
import { toast } from '../utils/toast';
import { CarLoader } from '../components/CarAnimation';

const ProfileSettings = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile');
    const [isEditing, setIsEditing] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const navigate = useNavigate();

    // Profile form state
    const [profileForm, setProfileForm] = useState({
        name: '',
        username: '',
        email: '',
        phone: '',
        address: ''
    });

    // Password form state
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // UI state
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [savingProfile, setSavingProfile] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const response = await getUserProfile();
            const userData = response.data;
            setUser(userData);
            setProfileForm({
                name: userData.name || '',
                username: userData.username || '',
                email: userData.email || '',
                phone: userData.phone || '',
                address: userData.address || ''
            });
        } catch (error) {
            console.error('Error fetching user profile:', error);
            toast.error('Failed to load profile', {
                description: 'Please try refreshing the page'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleProfileInputChange = (e) => {
        const { name, value } = e.target;
        setProfileForm(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordInputChange = (e) => {
        const { name, value } = e.target;
        setPasswordForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveProfile = async () => {
        setSavingProfile(true);
        
        try {
            const response = await updateUserProfile(profileForm);
            const updatedUser = response.data.user;
            
            setUser(updatedUser);
            
            // Update localStorage
            const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
            const updatedStoredUser = { ...storedUser, ...updatedUser };
            localStorage.setItem('user', JSON.stringify(updatedStoredUser));
            
            setIsEditing(false);
            toast.success('Profile updated successfully!', {
                description: 'Your profile information has been saved'
            });
        } catch (error) {
            console.error('Error updating profile:', error);
            toast.error('Failed to update profile', {
                description: error.response?.data?.message || 'Please try again'
            });
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async () => {
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            toast.error('Passwords do not match', {
                description: 'Please ensure both new password fields match'
            });
            return;
        }

        if (passwordForm.newPassword.length < 6) {
            toast.error('Password too short', {
                description: 'Password must be at least 6 characters long'
            });
            return;
        }

        setChangingPassword(true);

        try {
            await changePassword({
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword
            });

            setPasswordForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });

            toast.success('Password changed successfully!', {
                description: 'Your account is now more secure'
            });
        } catch (error) {
            console.error('Error changing password:', error);
            toast.error('Failed to change password', {
                description: error.response?.data?.message || 'Please try again'
            });
        } finally {
            setChangingPassword(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        toast.success('Logged out successfully!');
        navigate('/login');
    };

    const togglePreview = () => {
        setShowPreview(!showPreview);
    };

    const getInitials = (name) => {
        return name
            ? name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2)
            : 'U';
    };

    if (loading) {
        return (
            <Layout>
                <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
                    <div className="text-center">
                        <CarLoader size="lg" className="text-primary-400 mb-6" />
                        <p className="text-white text-xl font-semibold">Loading Profile Settings...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
                {/* Background Effects */}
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
                    <div className="max-w-4xl mx-auto">
                        {/* Header */}
                        <motion.div 
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                            className="text-center mb-8"
                        >
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="inline-flex items-center space-x-2 text-white/70 hover:text-white transition-colors mb-6"
                            >
                                <FaArrowLeft />
                                <span>Back to Dashboard</span>
                            </button>
                            
                            <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">
                                Profile <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">Settings</span>
                            </h1>
                            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                                Manage your account settings and preferences
                            </p>
                        </motion.div>

                        {/* Tabs */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 mb-8"
                        >
                            <div className="flex space-x-1 bg-white/5 rounded-lg p-1">
                                <button
                                    onClick={() => setActiveTab('profile')}
                                    className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all duration-300 ${
                                        activeTab === 'profile'
                                            ? 'bg-primary-600 text-white shadow-lg'
                                            : 'text-gray-300 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    <FaUserEdit />
                                    <span>Edit Profile</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('password')}
                                    className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all duration-300 ${
                                        activeTab === 'password'
                                            ? 'bg-primary-600 text-white shadow-lg'
                                            : 'text-gray-300 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    <FaKey />
                                    <span>Change Password</span>
                                </button>
                                <button
                                    onClick={togglePreview}
                                    className="flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all duration-300 text-gray-300 hover:text-white hover:bg-white/10"
                                >
                                    <FaEye />
                                    <span>Preview</span>
                                </button>
                            </div>
                        </motion.div>

                        {/* Content */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Main Content */}
                            <div className="lg:col-span-2">
                                {activeTab === 'profile' && (
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-8"
                                    >
                                        <div className="flex items-center justify-between mb-6">
                                            <h2 className="text-2xl font-bold text-white">Profile Information</h2>
                                            <button
                                                onClick={() => setIsEditing(!isEditing)}
                                                className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
                                            >
                                                {isEditing ? <FaTimes /> : <FaEdit />}
                                                <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                                            </button>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="block text-gray-300 font-medium mb-2">
                                                        <FaUser className="inline w-4 h-4 mr-2" />
                                                        Full Name
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        value={profileForm.name}
                                                        onChange={handleProfileInputChange}
                                                        disabled={!isEditing}
                                                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 disabled:opacity-50"
                                                        placeholder="Enter your full name"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-gray-300 font-medium mb-2">
                                                        <FaUser className="inline w-4 h-4 mr-2" />
                                                        Username
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="username"
                                                        value={profileForm.username}
                                                        onChange={handleProfileInputChange}
                                                        disabled={!isEditing}
                                                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 disabled:opacity-50"
                                                        placeholder="Enter your username"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-gray-300 font-medium mb-2">
                                                        <FaEnvelope className="inline w-4 h-4 mr-2" />
                                                        Email Address
                                                    </label>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        value={profileForm.email}
                                                        onChange={handleProfileInputChange}
                                                        disabled={!isEditing}
                                                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 disabled:opacity-50"
                                                        placeholder="Enter your email"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-gray-300 font-medium mb-2">
                                                        <FaPhone className="inline w-4 h-4 mr-2" />
                                                        Phone Number
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        name="phone"
                                                        value={profileForm.phone}
                                                        onChange={handleProfileInputChange}
                                                        disabled={!isEditing}
                                                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 disabled:opacity-50"
                                                        placeholder="Enter your phone number"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-gray-300 font-medium mb-2">
                                                    <FaMapMarkerAlt className="inline w-4 h-4 mr-2" />
                                                    Address
                                                </label>
                                                <textarea
                                                    name="address"
                                                    value={profileForm.address}
                                                    onChange={handleProfileInputChange}
                                                    disabled={!isEditing}
                                                    rows="3"
                                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 disabled:opacity-50"
                                                    placeholder="Enter your address"
                                                />
                                            </div>

                                            {isEditing && (
                                                <div className="flex space-x-4">
                                                    <button
                                                        onClick={handleSaveProfile}
                                                        disabled={savingProfile}
                                                        className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
                                                    >
                                                        {savingProfile ? (
                                                            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                                                        ) : (
                                                            <FaSave />
                                                        )}
                                                        <span>Save Changes</span>
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setIsEditing(false);
                                                            setProfileForm({
                                                                name: user?.name || '',
                                                                username: user?.username || '',
                                                                email: user?.email || '',
                                                                phone: user?.phone || '',
                                                                address: user?.address || ''
                                                            });
                                                        }}
                                                        className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                                                    >
                                                        <FaTimes />
                                                        <span>Cancel</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'password' && (
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-8"
                                    >
                                        <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                                            <FaShieldAlt className="mr-3 text-primary-400" />
                                            Change Password
                                        </h2>

                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-gray-300 font-medium mb-2">
                                                    <FaLock className="inline w-4 h-4 mr-2" />
                                                    Current Password
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showCurrentPassword ? 'text' : 'password'}
                                                        name="currentPassword"
                                                        value={passwordForm.currentPassword}
                                                        onChange={handlePasswordInputChange}
                                                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 pr-12"
                                                        placeholder="Enter your current password"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                                                    >
                                                        {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-gray-300 font-medium mb-2">
                                                    <FaLock className="inline w-4 h-4 mr-2" />
                                                    New Password
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showNewPassword ? 'text' : 'password'}
                                                        name="newPassword"
                                                        value={passwordForm.newPassword}
                                                        onChange={handlePasswordInputChange}
                                                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 pr-12"
                                                        placeholder="Enter your new password"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                                                    >
                                                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-gray-300 font-medium mb-2">
                                                    <FaLock className="inline w-4 h-4 mr-2" />
                                                    Confirm New Password
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showConfirmPassword ? 'text' : 'password'}
                                                        name="confirmPassword"
                                                        value={passwordForm.confirmPassword}
                                                        onChange={handlePasswordInputChange}
                                                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 pr-12"
                                                        placeholder="Confirm your new password"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                                                    >
                                                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                                    </button>
                                                </div>
                                            </div>

                                            <button
                                                onClick={handleChangePassword}
                                                disabled={changingPassword || !passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword}
                                                className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {changingPassword ? (
                                                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                                                ) : (
                                                    <FaCheck />
                                                )}
                                                <span>Change Password</span>
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </div>

                            {/* Sidebar */}
                            <div className="space-y-6">
                                {/* Profile Preview */}
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 }}
                                    className={`bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 transition-all duration-500 ${
                                        showPreview ? 'ring-2 ring-primary-500 shadow-lg shadow-primary-500/20' : ''
                                    }`}
                                >
                                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                                        <FaUserCircle className="mr-2 text-primary-400" />
                                        Profile Preview
                                    </h3>
                                    <div className="text-center">
                                        <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                                            {getInitials(profileForm.name || user?.name)}
                                        </div>
                                        <h4 className="text-white font-semibold text-lg">{profileForm.name || 'Name not set'}</h4>
                                        <p className="text-gray-300 text-sm">@{profileForm.username || 'username'}</p>
                                        <p className="text-gray-400 text-sm mt-2">{profileForm.email || 'Email not set'}</p>
                                        {profileForm.phone && (
                                            <p className="text-gray-400 text-sm">{profileForm.phone}</p>
                                        )}
                                        {profileForm.address && (
                                            <p className="text-gray-400 text-xs mt-2 line-clamp-2">{profileForm.address}</p>
                                        )}
                                    </div>
                                </motion.div>

                                {/* Quick Actions */}
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6"
                                >
                                    <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                                    <div className="space-y-3">
                                        <button
                                            onClick={() => navigate('/dashboard')}
                                            className="w-full flex items-center space-x-3 text-left p-3 rounded-lg hover:bg-white/10 transition-colors text-gray-300 hover:text-white"
                                        >
                                            <FaUser className="text-blue-400" />
                                            <span>Go to Dashboard</span>
                                        </button>
                                        <button
                                            onClick={() => navigate('/my-bookings')}
                                            className="w-full flex items-center space-x-3 text-left p-3 rounded-lg hover:bg-white/10 transition-colors text-gray-300 hover:text-white"
                                        >
                                            <FaStar className="text-yellow-400" />
                                            <span>My Bookings</span>
                                        </button>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center space-x-3 text-left p-3 rounded-lg hover:bg-red-500/20 transition-colors text-red-400 hover:text-red-300"
                                        >
                                            <FaSignOutAlt className="text-red-400" />
                                            <span>Sign Out</span>
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ProfileSettings;
