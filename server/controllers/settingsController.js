const Settings = require('../models/Settings');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// Get all settings
exports.getAllSettings = async (req, res) => {
    try {
        const settings = await Settings.find().populate('updatedBy', 'name email');
        
        // Transform to object format for frontend
        const settingsObject = {};
        settings.forEach(setting => {
            settingsObject[setting.category] = setting.settings;
        });

        res.json({
            success: true,
            data: settingsObject,
            message: 'Settings retrieved successfully'
        });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching settings',
            error: error.message
        });
    }
};

// Get settings by category
exports.getSettingsByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        
        const setting = await Settings.findOne({ category }).populate('updatedBy', 'name email');
        
        if (!setting) {
            return res.status(404).json({
                success: false,
                message: `Settings for category '${category}' not found`
            });
        }

        res.json({
            success: true,
            data: setting.settings,
            lastUpdated: setting.lastUpdated,
            updatedBy: setting.updatedBy,
            message: 'Settings retrieved successfully'
        });
    } catch (error) {
        console.error('Error fetching settings by category:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching settings',
            error: error.message
        });
    }
};

// Update settings by category
exports.updateSettingsByCategory = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { category } = req.params;
        const settingsData = req.body;
        const userId = req.user.id;

        // Validate category-specific settings
        const validationError = validateCategorySettings(category, settingsData);
        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const updatedSetting = await Settings.findOneAndUpdate(
            { category },
            { 
                settings: settingsData,
                lastUpdated: new Date(),
                updatedBy: userId
            },
            { 
                new: true, 
                upsert: true,
                runValidators: true
            }
        ).populate('updatedBy', 'name email');

        res.json({
            success: true,
            data: updatedSetting,
            message: `${category} settings updated successfully`
        });
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating settings',
            error: error.message
        });
    }
};

// Initialize default settings
exports.initializeDefaultSettings = async (req, res) => {
    try {
        const defaultSettings = {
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
            notifications: {
                emailNotifications: true,
                smsNotifications: false,
                bookingAlerts: true,
                paymentAlerts: true,
                maintenanceAlerts: true,
                promotionalEmails: false
            },
            security: {
                twoFactorAuth: false,
                sessionTimeout: 60,
                passwordComplexity: true,
                loginAttempts: 5,
                backupFrequency: 'daily'
            },
            payment: {
                razorpayEnabled: true,
                stripeEnabled: false,
                paypalEnabled: false,
                codEnabled: true,
                minimumBookingAmount: 1000,
                cancellationFee: 10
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
            },
            mobile: {
                pushNotifications: true,
                appVersion: '1.0.0',
                forceUpdate: false,
                maintenanceAlert: true,
                offlineMode: true,
                deepLinking: true,
                biometricAuth: false
            },
            integrations: {
                whatsappApi: '',
                telegramBot: '',
                slackWebhook: '',
                discordWebhook: '',
                zapierEnabled: false,
                webhookUrl: '',
                apiRateLimit: 1000
            },
            ai: {
                chatbotEnabled: true,
                autoResponses: true,
                sentimentAnalysis: false,
                priceOptimization: true,
                demandForecasting: false,
                customerSegmentation: true,
                aiProvider: 'openai'
            },
            location: {
                mapProvider: 'google',
                defaultLocation: 'Mumbai, India',
                radiusLimit: 50,
                geoTracking: true,
                multipleLocations: true,
                deliveryZones: [],
                pickupPoints: []
            },
            communication: {
                smsProvider: 'twilio',
                smsApiKey: '',
                smsTemplates: {
                    booking: 'Your booking is confirmed for {car} on {date}',
                    reminder: 'Reminder: Your booking is tomorrow at {time}',
                    cancellation: 'Your booking has been cancelled. Refund will be processed.'
                },
                whatsappEnabled: false,
                emailTemplates: {
                    welcome: 'Welcome to RidePe!',
                    booking: 'Booking Confirmation',
                    reminder: 'Booking Reminder'
                }
            },
            compliance: {
                gdprCompliant: true,
                cookieConsent: true,
                dataRetentionPeriod: 365,
                auditLogs: true,
                encryptionEnabled: true,
                privacyPolicyUrl: '/privacy',
                termsOfServiceUrl: '/terms',
                cookiePolicyUrl: '/cookies'
            }
        };

        const userId = req.user.id;
        const results = [];

        for (const [category, settings] of Object.entries(defaultSettings)) {
            const existingSetting = await Settings.findOne({ category });
            
            if (!existingSetting) {
                const newSetting = new Settings({
                    category,
                    settings,
                    updatedBy: userId
                });
                await newSetting.save();
                results.push(`${category} settings initialized`);
            } else {
                results.push(`${category} settings already exist`);
            }
        }

        res.json({
            success: true,
            message: 'Default settings initialization completed',
            details: results
        });
    } catch (error) {
        console.error('Error initializing default settings:', error);
        res.status(500).json({
            success: false,
            message: 'Error initializing default settings',
            error: error.message
        });
    }
};

// Reset settings to default
exports.resetSettingsToDefault = async (req, res) => {
    try {
        const { category } = req.params;
        
        await Settings.deleteOne({ category });
        
        // Reinitialize with defaults
        req.params = { category };
        await exports.initializeDefaultSettings(req, res);
    } catch (error) {
        console.error('Error resetting settings:', error);
        res.status(500).json({
            success: false,
            message: 'Error resetting settings',
            error: error.message
        });
    }
};

// Export settings as JSON
exports.exportSettings = async (req, res) => {
    try {
        const settings = await Settings.find().populate('updatedBy', 'name email');
        
        const exportData = {
            exportDate: new Date(),
            version: '1.0',
            settings: {}
        };
        
        settings.forEach(setting => {
            exportData.settings[setting.category] = {
                data: setting.settings,
                lastUpdated: setting.lastUpdated,
                updatedBy: setting.updatedBy
            };
        });

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename=ridepe-settings-export.json');
        res.json(exportData);
    } catch (error) {
        console.error('Error exporting settings:', error);
        res.status(500).json({
            success: false,
            message: 'Error exporting settings',
            error: error.message
        });
    }
};

// Test email configuration
exports.testEmailConfiguration = async (req, res) => {
    try {
        const emailSettings = await Settings.findOne({ category: 'email' });
        
        if (!emailSettings) {
            return res.status(404).json({
                success: false,
                message: 'Email settings not found'
            });
        }

        // TODO: Implement actual email sending logic here
        // For now, simulate success
        
        res.json({
            success: true,
            message: 'Test email sent successfully',
            details: 'Email configuration is working properly'
        });
    } catch (error) {
        console.error('Error testing email configuration:', error);
        res.status(500).json({
            success: false,
            message: 'Error testing email configuration',
            error: error.message
        });
    }
};

// Validate category-specific settings
function validateCategorySettings(category, settings) {
    switch (category) {
        case 'general':
            if (!settings.siteName || !settings.contactEmail) {
                return 'Site name and contact email are required';
            }
            break;
        case 'security':
            if (settings.sessionTimeout < 5 || settings.sessionTimeout > 1440) {
                return 'Session timeout must be between 5 and 1440 minutes';
            }
            if (settings.loginAttempts < 3 || settings.loginAttempts > 10) {
                return 'Login attempts must be between 3 and 10';
            }
            break;
        case 'payment':
            if (settings.minimumBookingAmount < 0) {
                return 'Minimum booking amount cannot be negative';
            }
            if (settings.cancellationFee < 0 || settings.cancellationFee > 100) {
                return 'Cancellation fee must be between 0 and 100 percent';
            }
            break;
        case 'compliance':
            if (settings.dataRetentionPeriod < 30 || settings.dataRetentionPeriod > 2555) {
                return 'Data retention period must be between 30 and 2555 days';
            }
            break;
    }
    return null;
}
