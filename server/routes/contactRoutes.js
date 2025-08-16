const express = require('express');
const router = express.Router();
const { submitContactForm, subscribeNewsletter } = require('../controllers/contactController');

// ✅ Contact form submission
router.post('/contact', submitContactForm);

// ✅ Newsletter subscription
router.post('/subscribe', subscribeNewsletter);

module.exports = router;
