import React, { useState, useEffect, memo } from 'react';
import { motion } from 'framer-motion';
import {
    FaCog,
    FaUser,
    FaShieldAlt,
    FaDatabase,
    FaEnvelope,
    FaSave,
    FaEye,
    FaEyeSlash,
    FaPalette,
    FaTools,
    FaChartLine,
    FaDownload,
    FaUpload,
    FaTrash
} from 'react-icons/fa';
import AdminLayout from '../components/AdminLayout';
import { toast } from '../utils/toast';
import API from '../services/api';

const AdminSettings = () => {
    const [activeTab, setActiveTab] = useState('general');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    const [settings, setSettings] = useState({
        general: {
            siteName: 'RidePe',
            siteDescription: 'Premium Car Rental Service',
            contactEmail: 'support@ridepe.com',
            contactPhone: '+91 98765 43210',
            address: '123 Business District, Mumbai, Maharashtra 400069',
            timezone: 'Asia/Kolkata',
            currency: 'INR',
            language: 'en'
        },
        security: {
            twoFactorAuth: false,
            sessionTimeout: 60,
            passwordComplexity: true,
            loginAttempts: 5,
            backupFrequency: 'daily'
        },
        email: {
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: '',
            smtpPassword: '',
            fromEmail: 'noreply@ridepe.com',
            fromName: 'RidePe Support'
        },
        appearance: {
            theme: 'dark',
            primaryColor: '#3B82F6',
            secondaryColor: '#8B5CF6',
            logoUrl: '/logo.png',
            faviconUrl: '/favicon.ico',
            customCSS: '',
            enableAnimations: true,
            compactMode: false
        },
        maintenance: {
            maintenanceMode: false,
            maintenanceMessage: 'We are currently performing maintenance. Please check back later.',
            scheduledMaintenance: '',
            allowAdminAccess: true,
            autoBackup: true,
            logRetentionDays: 30,
            debugMode: false
        },
        analytics: {
            googleAnalyticsId: '',
            enableTracking: true,
            trackUserBehavior: true,
            reportFrequency: 'weekly',
            customEvents: true,
            heatmapEnabled: false,
            a11yTracking: true
        }
    });

    const [adminProfile, setAdminProfile] = useState({
        name: 'Admin User',
        email: 'admin@ridepe.com',
        phone: '+91 98765 43210',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const response = await API.get('/settings');
            if (response.data.success && response.data.data) {
                // Merge fetched settings with defaults to ensure all properties exist
                setSettings(prevSettings => ({
                    ...prevSettings,
                    ...response.data.data
                }));
            } else {
                // If no settings found, try to initialize defaults
                console.log('No settings found, initializing defaults...');
                try {
                    await API.post('/settings/initialize');
                    // Retry fetching after initialization
                    const retryResponse = await API.get('/settings');
                    if (retryResponse.data.success && retryResponse.data.data) {
                        setSettings(prevSettings => ({
                            ...prevSettings,
                            ...retryResponse.data.data
                        }));
                    }
                } catch (initError) {
                    console.error('Error initializing settings:', initError);
                }
            }
        } catch (error) {
            toast.error('Failed to fetch settings');
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const saveSettings = async (category) => {
        try {
            setLoading(true);
            const response = await API.put(`/settings/${category}`, settings[category]);
            if (response.data.success) {
                toast.success(`${category.charAt(0).toUpperCase() + category.slice(1)} settings saved successfully!`);
            }
        } catch (error) {
            toast.error('Failed to save settings');
            console.error('Error saving settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateAdminProfile = async () => {
        if (adminProfile.newPassword && adminProfile.newPassword !== adminProfile.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }
        
        try {
            setLoading(true);
            const response = await API.put('/settings/profile', adminProfile);
            if (response.data.success) {
                toast.success('Profile updated successfully!');
                setAdminProfile(prev => ({
                    ...prev,
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                }));
            }
        } catch (error) {
            toast.error('Failed to update profile');
            console.error('Error updating profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const exportData = async (type) => {
        try {
            toast.loading(`Exporting ${type}...`, { id: 'export' });
            
            let data = [];
            let filename = '';
            
            // Fetch data based on type
            switch (type.toLowerCase()) {
                case 'users':
                    const usersResponse = await API.get('/admin/users');
                    data = usersResponse.data;
                    filename = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
                    break;
                    
                case 'bookings':
                    const bookingsResponse = await API.get('/bookings');
                    data = bookingsResponse.data;
                    filename = `bookings_export_${new Date().toISOString().split('T')[0]}.csv`;
                    break;
                    
                case 'cars':
                    const carsResponse = await API.get('/cars');
                    data = carsResponse.data;
                    filename = `cars_export_${new Date().toISOString().split('T')[0]}.csv`;
                    break;
                    
                case 'analytics':
                    // For analytics, we'll export a summary
                    const [users, bookings, cars] = await Promise.all([
                        API.get('/admin/users'),
                        API.get('/bookings'),
                        API.get('/cars')
                    ]);
                    
                    data = [{
                        date: new Date().toISOString().split('T')[0],
                        total_users: users.data.length,
                        total_bookings: bookings.data.length,
                        total_cars: cars.data.length,
                        active_bookings: bookings.data.filter(b => b.status === 'approved').length,
                        available_cars: cars.data.filter(c => c.availability).length,
                        total_revenue: bookings.data.reduce((sum, b) => sum + (b.totalPrice || 0), 0)
                    }];
                    filename = `analytics_export_${new Date().toISOString().split('T')[0]}.csv`;
                    break;
                    
                case 'settings':
                    // Export current settings configuration
                    const settingsResponse = await API.get('/settings');
                    if (settingsResponse.data.success && settingsResponse.data.data) {
                        // Flatten settings object for CSV export
                        const flattenedSettings = [];
                        for (const [category, categorySettings] of Object.entries(settingsResponse.data.data)) {
                            for (const [key, value] of Object.entries(categorySettings)) {
                                flattenedSettings.push({
                                    category,
                                    setting_key: key,
                                    setting_value: typeof value === 'object' ? JSON.stringify(value) : value,
                                    data_type: typeof value
                                });
                            }
                        }
                        data = flattenedSettings;
                    } else {
                        // Export current local settings if API fails
                        const flattenedSettings = [];
                        for (const [category, categorySettings] of Object.entries(settings)) {
                            for (const [key, value] of Object.entries(categorySettings)) {
                                flattenedSettings.push({
                                    category,
                                    setting_key: key,
                                    setting_value: typeof value === 'object' ? JSON.stringify(value) : value,
                                    data_type: typeof value
                                });
                            }
                        }
                        data = flattenedSettings;
                    }
                    filename = `settings_export_${new Date().toISOString().split('T')[0]}.csv`;
                    break;
                    
                default:
                    throw new Error('Invalid export type');
            }
            
            // Convert data to CSV
            const csv = convertToCSV(data);
            
            // Download CSV file
            downloadCSV(csv, filename);
            
            toast.success(`${type} exported successfully!`, { id: 'export' });
        } catch (error) {
            console.error('Export error:', error);
            toast.error(`Failed to export ${type}`, { id: 'export' });
        }
    };

    // Helper function to convert array of objects to CSV
    const convertToCSV = (data) => {
        if (!data || data.length === 0) {
            return 'No data available';
        }
        
        // Get headers from the first object
        const headers = Object.keys(data[0]);
        
        // Create CSV header row
        const csvHeaders = headers.join(',');
        
        // Create CSV data rows
        const csvData = data.map(row => {
            return headers.map(header => {
                let value = row[header];
                
                // Handle special cases
                if (value === null || value === undefined) {
                    value = '';
                } else if (typeof value === 'object') {
                    value = JSON.stringify(value);
                } else if (typeof value === 'string' && value.includes(',')) {
                    value = `"${value}"`;
                }
                
                return value;
            }).join(',');
        });
        
        return [csvHeaders, ...csvData].join('\n');
    };

    // Helper function to download CSV
    const downloadCSV = (csvContent, filename) => {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', filename);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const testEmailConfiguration = async () => {
        try {
            toast.loading('Testing email configuration...', { id: 'email-test' });
            const response = await API.post('/settings/test/email');
            if (response.data.success) {
                toast.success('Test email sent successfully!', { id: 'email-test' });
            }
        } catch (error) {
            toast.error('Email test failed', { id: 'email-test' });
            console.error('Error testing email:', error);
        }
    };

    const tabs = [
        { id: 'general', label: 'General', icon: FaCog },
        { id: 'profile', label: 'Profile', icon: FaUser },
        { id: 'security', label: 'Security', icon: FaShieldAlt },
        { id: 'email', label: 'Email', icon: FaEnvelope },
        { id: 'appearance', label: 'Appearance', icon: FaPalette },
        { id: 'maintenance', label: 'Maintenance', icon: FaTools },
        { id: 'analytics', label: 'Analytics', icon: FaChartLine },
        { id: 'data', label: 'Data', icon: FaDatabase }
    ];

    const SettingCard = ({ title, children, onSave, category }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 mb-6"
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">{title}</h3>
                <button
                    onClick={() => onSave && onSave(category)}
                    disabled={loading}
                    className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-4 py-2 rounded-lg font-medium hover:from-primary-700 hover:to-secondary-700 transition-all duration-300 flex items-center space-x-2 disabled:opacity-50"
                >
                    <FaSave />
                    <span>Save</span>
                </button>
            </div>
            {children}
        </motion.div>
    );

    const InputField = ({ label, type = 'text', value, onChange, placeholder, required = false }) => (
        <div className="mb-4">
            <label className="block text-gray-300 text-sm font-medium mb-2">
                {label} {required && <span className="text-red-400">*</span>}
            </label>
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                required={required}
            />
        </div>
    );

    const SelectField = ({ label, value, onChange, options, required = false }) => (
        <div className="mb-4">
            <label className="block text-gray-300 text-sm font-medium mb-2">
                {label} {required && <span className="text-red-400">*</span>}
            </label>
            <select
                value={value}
                onChange={onChange}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-primary-500"
                required={required}
            >
                {options.map(option => (
                    <option key={option.value} value={option.value} className="bg-gray-800">
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );

    const ToggleField = ({ label, value, onChange, description }) => (
        <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg mb-4">
            <div>
                <h4 className="text-white font-medium">{label}</h4>
                {description && <p className="text-gray-400 text-sm">{description}</p>}
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
                <input
                    type="checkbox"
                    checked={value}
                    onChange={onChange}
                    className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </label>
        </div>
    );

    return (
        <div className="pt-8 pb-16 px-4 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                            System <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">Settings</span>
                        </h1>
                        <p className="text-gray-300">Configure your application settings and preferences</p>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Sidebar */}
                        <div className="lg:col-span-1">
                            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4">
                                <nav className="space-y-2">
                                    {tabs.map((tab) => {
                                        const Icon = tab.icon;
                                        return (
                                            <button
                                                key={tab.id}
                                                onClick={() => setActiveTab(tab.id)}
                                                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                                                    activeTab === tab.id
                                                        ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white'
                                                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                                                }`}
                                            >
                                                <Icon className="w-5 h-5" />
                                                <span className="font-medium">{tab.label}</span>
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="lg:col-span-3">
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="text-center">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-400 mx-auto mb-4"></div>
                                        <p className="text-white text-lg">Loading settings...</p>
                                    </div>
                                </div>
                            ) : (
                                <>
                            {/* General Settings */}
                            {activeTab === 'general' && (
                                <SettingCard title="General Settings" onSave={saveSettings} category="general">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <InputField
                                            label="Site Name"
                                            value={settings.general.siteName}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                general: { ...prev.general, siteName: e.target.value }
                                            }))}
                                            required
                                        />
                                        <InputField
                                            label="Contact Email"
                                            type="email"
                                            value={settings.general.contactEmail}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                general: { ...prev.general, contactEmail: e.target.value }
                                            }))}
                                            required
                                        />
                                        <InputField
                                            label="Contact Phone"
                                            value={settings.general.contactPhone}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                general: { ...prev.general, contactPhone: e.target.value }
                                            }))}
                                            required
                                        />
                                        <SelectField
                                            label="Timezone"
                                            value={settings.general.timezone}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                general: { ...prev.general, timezone: e.target.value }
                                            }))}
                                            options={[
                                                { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)' },
                                                { value: 'UTC', label: 'UTC' },
                                                { value: 'America/New_York', label: 'America/New_York (EST)' }
                                            ]}
                                            required
                                        />
                                        <SelectField
                                            label="Currency"
                                            value={settings.general.currency}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                general: { ...prev.general, currency: e.target.value }
                                            }))}
                                            options={[
                                                { value: 'INR', label: 'Indian Rupee (₹)' },
                                                { value: 'USD', label: 'US Dollar ($)' },
                                                { value: 'EUR', label: 'Euro (€)' }
                                            ]}
                                            required
                                        />
                                        <SelectField
                                            label="Language"
                                            value={settings.general.language}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                general: { ...prev.general, language: e.target.value }
                                            }))}
                                            options={[
                                                { value: 'en', label: 'English' },
                                                { value: 'hi', label: 'Hindi' },
                                                { value: 'mr', label: 'Marathi' }
                                            ]}
                                            required
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-gray-300 text-sm font-medium mb-2">
                                            Site Description
                                        </label>
                                        <textarea
                                            value={settings.general.siteDescription}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                general: { ...prev.general, siteDescription: e.target.value }
                                            }))}
                                            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                                            rows="3"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-gray-300 text-sm font-medium mb-2">
                                            Address
                                        </label>
                                        <textarea
                                            value={settings.general.address}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                general: { ...prev.general, address: e.target.value }
                                            }))}
                                            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                                            rows="2"
                                        />
                                    </div>
                                </SettingCard>
                            )}

                            {/* Profile Settings */}
                            {activeTab === 'profile' && (
                                <SettingCard title="Admin Profile" onSave={updateAdminProfile}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <InputField
                                            label="Full Name"
                                            value={adminProfile.name}
                                            onChange={(e) => setAdminProfile(prev => ({ ...prev, name: e.target.value }))}
                                            required
                                        />
                                        <InputField
                                            label="Email"
                                            type="email"
                                            value={adminProfile.email}
                                            onChange={(e) => setAdminProfile(prev => ({ ...prev, email: e.target.value }))}
                                            required
                                        />
                                        <InputField
                                            label="Phone"
                                            value={adminProfile.phone}
                                            onChange={(e) => setAdminProfile(prev => ({ ...prev, phone: e.target.value }))}
                                        />
                                        <InputField
                                            label="Current Password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={adminProfile.currentPassword}
                                            onChange={(e) => setAdminProfile(prev => ({ ...prev, currentPassword: e.target.value }))}
                                            placeholder="Enter current password"
                                        />
                                        <InputField
                                            label="New Password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={adminProfile.newPassword}
                                            onChange={(e) => setAdminProfile(prev => ({ ...prev, newPassword: e.target.value }))}
                                            placeholder="Enter new password"
                                        />
                                        <InputField
                                            label="Confirm New Password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={adminProfile.confirmPassword}
                                            onChange={(e) => setAdminProfile(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                            placeholder="Confirm new password"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                        <span>{showPassword ? 'Hide' : 'Show'} passwords</span>
                                    </button>
                                </SettingCard>
                            )}

                            {/* Security Settings */}
                            {activeTab === 'security' && (
                                <SettingCard title="Security Settings" onSave={saveSettings} category="security">
                                    <ToggleField
                                        label="Two-Factor Authentication"
                                        value={settings.security.twoFactorAuth}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            security: { ...prev.security, twoFactorAuth: e.target.checked }
                                        }))}
                                        description="Add an extra layer of security to your account"
                                    />
                                    <ToggleField
                                        label="Password Complexity"
                                        value={settings.security.passwordComplexity}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            security: { ...prev.security, passwordComplexity: e.target.checked }
                                        }))}
                                        description="Require strong passwords for all users"
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <InputField
                                            label="Session Timeout (minutes)"
                                            type="number"
                                            value={settings.security.sessionTimeout}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                security: { ...prev.security, sessionTimeout: parseInt(e.target.value) }
                                            }))}
                                            required
                                        />
                                        <InputField
                                            label="Max Login Attempts"
                                            type="number"
                                            value={settings.security.loginAttempts}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                security: { ...prev.security, loginAttempts: parseInt(e.target.value) }
                                            }))}
                                            required
                                        />
                                    </div>
                                    <SelectField
                                        label="Backup Frequency"
                                        value={settings.security.backupFrequency}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            security: { ...prev.security, backupFrequency: e.target.value }
                                        }))}
                                        options={[
                                            { value: 'daily', label: 'Daily' },
                                            { value: 'weekly', label: 'Weekly' },
                                            { value: 'monthly', label: 'Monthly' }
                                        ]}
                                        required
                                    />
                                </SettingCard>
                            )}

                            {/* Email Settings */}
                            {activeTab === 'email' && (
                                <SettingCard title="Email Configuration" onSave={saveSettings} category="email">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <InputField
                                            label="SMTP Host"
                                            value={settings.email.smtpHost}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                email: { ...prev.email, smtpHost: e.target.value }
                                            }))}
                                            required
                                        />
                                        <InputField
                                            label="SMTP Port"
                                            type="number"
                                            value={settings.email.smtpPort}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                email: { ...prev.email, smtpPort: parseInt(e.target.value) }
                                            }))}
                                            required
                                        />
                                        <InputField
                                            label="SMTP Username"
                                            value={settings.email.smtpUser}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                email: { ...prev.email, smtpUser: e.target.value }
                                            }))}
                                            required
                                        />
                                        <InputField
                                            label="SMTP Password"
                                            type="password"
                                            value={settings.email.smtpPassword}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                email: { ...prev.email, smtpPassword: e.target.value }
                                            }))}
                                            required
                                        />
                                        <InputField
                                            label="From Email"
                                            type="email"
                                            value={settings.email.fromEmail}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                email: { ...prev.email, fromEmail: e.target.value }
                                            }))}
                                            required
                                        />
                                        <InputField
                                            label="From Name"
                                            value={settings.email.fromName}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                email: { ...prev.email, fromName: e.target.value }
                                            }))}
                                            required
                                        />
                                    </div>
                                    <button
                                        onClick={testEmailConfiguration}
                                        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
                                    >
                                        <FaEnvelope />
                                        <span>Send Test Email</span>
                                    </button>
                                </SettingCard>
                            )}

                            {/* Appearance Settings */}
                            {activeTab === 'appearance' && (
                                <SettingCard title="Appearance & Branding" onSave={saveSettings} category="appearance">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <SelectField
                                            label="Theme"
                                            value={settings.appearance.theme}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                appearance: { ...prev.appearance, theme: e.target.value }
                                            }))}
                                            options={[
                                                { value: 'dark', label: 'Dark Theme' },
                                                { value: 'light', label: 'Light Theme' },
                                                { value: 'auto', label: 'Auto (System)' }
                                            ]}
                                        />
                                        <div className="mb-4">
                                            <label className="block text-gray-300 text-sm font-medium mb-2">Primary Color</label>
                                            <input
                                                type="color"
                                                value={settings.appearance.primaryColor}
                                                onChange={(e) => setSettings(prev => ({
                                                    ...prev,
                                                    appearance: { ...prev.appearance, primaryColor: e.target.value }
                                                }))}
                                                className="w-full h-12 bg-white/10 border border-white/20 rounded-lg"
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="block text-gray-300 text-sm font-medium mb-2">Secondary Color</label>
                                            <input
                                                type="color"
                                                value={settings.appearance.secondaryColor}
                                                onChange={(e) => setSettings(prev => ({
                                                    ...prev,
                                                    appearance: { ...prev.appearance, secondaryColor: e.target.value }
                                                }))}
                                                className="w-full h-12 bg-white/10 border border-white/20 rounded-lg"
                                            />
                                        </div>
                                        <InputField
                                            label="Logo URL"
                                            type="url"
                                            value={settings.appearance.logoUrl}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                appearance: { ...prev.appearance, logoUrl: e.target.value }
                                            }))}
                                            placeholder="https://example.com/logo.png"
                                        />
                                    </div>
                                    <ToggleField
                                        label="Enable Animations"
                                        value={settings.appearance.enableAnimations}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            appearance: { ...prev.appearance, enableAnimations: e.target.checked }
                                        }))}
                                        description="Enable smooth transitions and animations"
                                    />
                                    <ToggleField
                                        label="Compact Mode"
                                        value={settings.appearance.compactMode}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            appearance: { ...prev.appearance, compactMode: e.target.checked }
                                        }))}
                                        description="Use smaller spacing for better density"
                                    />
                                    <div>
                                        <label className="block text-gray-300 text-sm font-medium mb-2">Custom CSS</label>
                                        <textarea
                                            value={settings.appearance.customCSS}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                appearance: { ...prev.appearance, customCSS: e.target.value }
                                            }))}
                                            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500 font-mono"
                                            rows="6"
                                            placeholder="/* Custom CSS styles */"
                                        />
                                    </div>
                                </SettingCard>
                            )}

                            {/* Maintenance Settings */}
                            {activeTab === 'maintenance' && (
                                <SettingCard title="Maintenance & System" onSave={saveSettings} category="maintenance">
                                    <ToggleField
                                        label="Maintenance Mode"
                                        value={settings.maintenance.maintenanceMode}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            maintenance: { ...prev.maintenance, maintenanceMode: e.target.checked }
                                        }))}
                                        description="Enable maintenance mode to temporarily disable user access"
                                    />
                                    <div>
                                        <label className="block text-gray-300 text-sm font-medium mb-2">Maintenance Message</label>
                                        <textarea
                                            value={settings.maintenance.maintenanceMessage}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                maintenance: { ...prev.maintenance, maintenanceMessage: e.target.value }
                                            }))}
                                            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                                            rows="3"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <InputField
                                            label="Scheduled Maintenance"
                                            type="datetime-local"
                                            value={settings.maintenance.scheduledMaintenance}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                maintenance: { ...prev.maintenance, scheduledMaintenance: e.target.value }
                                            }))}
                                        />
                                        <InputField
                                            label="Log Retention (Days)"
                                            type="number"
                                            value={settings.maintenance.logRetentionDays}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                maintenance: { ...prev.maintenance, logRetentionDays: parseInt(e.target.value) }
                                            }))}
                                            min="1"
                                            max="365"
                                        />
                                    </div>
                                    <ToggleField
                                        label="Allow Admin Access During Maintenance"
                                        value={settings.maintenance.allowAdminAccess}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            maintenance: { ...prev.maintenance, allowAdminAccess: e.target.checked }
                                        }))}
                                        description="Allow admins to access the system during maintenance"
                                    />
                                    <ToggleField
                                        label="Auto Backup"
                                        value={settings.maintenance.autoBackup}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            maintenance: { ...prev.maintenance, autoBackup: e.target.checked }
                                        }))}
                                        description="Automatically backup data before maintenance"
                                    />
                                    <ToggleField
                                        label="Debug Mode"
                                        value={settings.maintenance.debugMode}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            maintenance: { ...prev.maintenance, debugMode: e.target.checked }
                                        }))}
                                        description="Enable detailed error logging and debugging"
                                    />
                                </SettingCard>
                            )}

                            {/* Analytics Settings */}
                            {activeTab === 'analytics' && (
                                <SettingCard title="Analytics & Tracking" onSave={saveSettings} category="analytics">
                                    <InputField
                                        label="Google Analytics ID"
                                        value={settings.analytics.googleAnalyticsId}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            analytics: { ...prev.analytics, googleAnalyticsId: e.target.value }
                                        }))}
                                        placeholder="GA-XXXXXXXXX-X"
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <ToggleField
                                            label="Enable Tracking"
                                            value={settings.analytics.enableTracking}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                analytics: { ...prev.analytics, enableTracking: e.target.checked }
                                            }))}
                                            description="Track user interactions and page views"
                                        />
                                        <ToggleField
                                            label="Track User Behavior"
                                            value={settings.analytics.trackUserBehavior}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                analytics: { ...prev.analytics, trackUserBehavior: e.target.checked }
                                            }))}
                                            description="Track detailed user behavior patterns"
                                        />
                                        <ToggleField
                                            label="Custom Events"
                                            value={settings.analytics.customEvents}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                analytics: { ...prev.analytics, customEvents: e.target.checked }
                                            }))}
                                            description="Track custom business events"
                                        />
                                        <ToggleField
                                            label="Accessibility Tracking"
                                            value={settings.analytics.a11yTracking}
                                            onChange={(e) => setSettings(prev => ({
                                                ...prev,
                                                analytics: { ...prev.analytics, a11yTracking: e.target.checked }
                                            }))}
                                            description="Track accessibility usage patterns"
                                        />
                                    </div>
                                    <SelectField
                                        label="Report Frequency"
                                        value={settings.analytics.reportFrequency}
                                        onChange={(e) => setSettings(prev => ({
                                            ...prev,
                                            analytics: { ...prev.analytics, reportFrequency: e.target.value }
                                        }))}
                                        options={[
                                            { value: 'daily', label: 'Daily' },
                                            { value: 'weekly', label: 'Weekly' },
                                            { value: 'monthly', label: 'Monthly' }
                                        ]}
                                    />
                                </SettingCard>
                            )}

                            {/* Data Management */}
                            {activeTab === 'data' && (
                                <SettingCard title="Data Management">
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="text-white font-medium mb-4">Export Data</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                <button
                                                    onClick={() => exportData('Users')}
                                                    className="flex items-center justify-center space-x-2 p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                                >
                                                    <FaDownload />
                                                    <span>Export Users</span>
                                                </button>
                                                <button
                                                    onClick={() => exportData('Bookings')}
                                                    className="flex items-center justify-center space-x-2 p-4 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                                                >
                                                    <FaDownload />
                                                    <span>Export Bookings</span>
                                                </button>
                                                <button
                                                    onClick={() => exportData('Cars')}
                                                    className="flex items-center justify-center space-x-2 p-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                                                >
                                                    <FaDownload />
                                                    <span>Export Cars</span>
                                                </button>
                                                <button
                                                    onClick={() => exportData('Analytics')}
                                                    className="flex items-center justify-center space-x-2 p-4 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors"
                                                >
                                                    <FaDownload />
                                                    <span>Export Analytics</span>
                                                </button>
                                                <button
                                                    onClick={() => exportData('Settings')}
                                                    className="flex items-center justify-center space-x-2 p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                                                >
                                                    <FaDownload />
                                                    <span>Export Settings</span>
                                                </button>
                                            </div>
                                        </div>
                                        
                                        <div>
                                            <h4 className="text-white font-medium mb-4">Import Data</h4>
                                            <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center">
                                                <FaUpload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                                <p className="text-gray-300 mb-2">Drag and drop your CSV file here</p>
                                                <p className="text-gray-500 text-sm">or click to browse</p>
                                                <input type="file" accept=".csv" className="hidden" />
                                            </div>
                                        </div>
                                        
                                        <div>
                                            <h4 className="font-medium mb-4 text-red-400">Danger Zone</h4>
                                            <div className="border border-red-500/30 rounded-lg p-4 bg-red-500/10">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <h5 className="text-red-400 font-medium">Clear All Data</h5>
                                                        <p className="text-gray-400 text-sm">This action cannot be undone</p>
                                                    </div>
                                                    <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2">
                                                        <FaTrash />
                                                        <span>Clear Data</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </SettingCard>
                            )}
                            </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
    );
};

export default memo(AdminSettings);
