const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const settingsController = require('../controllers/settingsController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Apply authentication middleware to all routes
router.use(protect);
router.use(adminOnly);

/**
 * @route   GET /api/settings
 * @desc    Get all settings
 * @access  Admin
 */
router.get('/', settingsController.getAllSettings);

/**
 * @route   POST /api/settings/initialize
 * @desc    Initialize default settings
 * @access  Admin
 */
router.post('/initialize', settingsController.initializeDefaultSettings);

/**
 * @route   GET /api/settings/export/all
 * @desc    Export all settings as JSON
 * @access  Admin
 */
router.get('/export/all', settingsController.exportSettings);

/**
 * @route   POST /api/settings/test/email
 * @desc    Test email configuration
 * @access  Admin
 */
router.post('/test/email', settingsController.testEmailConfiguration);

/**
 * @route   GET /api/settings/:category
 * @desc    Get settings by category
 * @access  Admin
 */
router.get('/:category', settingsController.getSettingsByCategory);

/**
 * @route   PUT /api/settings/:category
 * @desc    Update settings by category
 * @access  Admin
 */
router.put('/:category', [
    body('*').optional().notEmpty().withMessage('Settings cannot be empty')
], settingsController.updateSettingsByCategory);

/**
 * @route   POST /api/settings/:category/reset
 * @desc    Reset category settings to default
 * @access  Admin
 */
router.post('/:category/reset', settingsController.resetSettingsToDefault);

/**
 * @route   GET /api/settings/maintenance/status
 * @desc    Get maintenance mode status (public endpoint)
 * @access  Public
 */
// Create a separate router for public routes
const publicRouter = express.Router();
publicRouter.get('/maintenance/status', async (req, res) => {
    try {
        const Settings = require('../models/Settings');
        const maintenanceSettings = await Settings.findOne({ category: 'maintenance' });
        
        const isMaintenanceMode = maintenanceSettings?.settings?.maintenanceMode || false;
        const message = maintenanceSettings?.settings?.maintenanceMessage || 'System is under maintenance';
        
        res.json({
            success: true,
            maintenanceMode: isMaintenanceMode,
            message: isMaintenanceMode ? message : 'System is operational',
            allowAdminAccess: maintenanceSettings?.settings?.allowAdminAccess || true
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error checking maintenance status',
            error: error.message
        });
    }
});

// Export both protected and public routes
module.exports = { router, publicRouter };
