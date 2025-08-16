const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        enum: [
            'general', 'notifications', 'security', 'payment', 'email', 
            'appearance', 'maintenance', 'analytics', 'mobile', 
            'integrations', 'ai', 'location', 'communication', 'compliance'
        ]
    },
    settings: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Ensure one document per category
settingsSchema.index({ category: 1 }, { unique: true });

module.exports = mongoose.model('Settings', settingsSchema);
