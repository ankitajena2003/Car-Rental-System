const { sendEmail } = require('../utils/sendEmail');

// ✅ Handle Contact Form Submission
exports.submitContactForm = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Send email to admin
    await sendEmail({
      to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
      subject: `📞 Contact Form - ${subject}`,
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center; color: white;">
            <h2 style="margin: 0; font-size: 24px;">🚗 RidePe</h2>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">New Contact Form Submission</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa;">
            <h3 style="color: #4f46e5; margin-bottom: 20px;">📞 Contact Details</h3>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 15px;">
              <p style="margin: 5px 0;"><strong>Name:</strong> ${name}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
              <p style="margin: 5px 0;"><strong>Subject:</strong> ${subject}</p>
            </div>
            
            <div style="background: white; padding: 20px; border-radius: 8px;">
              <h4 style="margin-top: 0; color: #333;">💬 Message:</h4>
              <p style="line-height: 1.6; color: #555;">${message}</p>
            </div>
          </div>
          
          <div style="background: #343a40; color: white; padding: 15px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">© 2024 RidePe. All rights reserved.</p>
          </div>
        </div>
      `
    });

    // Send thank you email to user
    await sendEmail({
      to: email,
      subject: '🙏 Thank you for contacting RidePe!',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center; color: white;">
            <h2 style="margin: 0; font-size: 24px;">🚗 RidePe</h2>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Your Premium Car Rental Service</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa;">
            <h3 style="color: #28a745; margin-bottom: 20px;">🙏 Thank You for Reaching Out!</h3>
            
            <p style="font-size: 16px; line-height: 1.6;">Dear ${name},</p>
            
            <p style="font-size: 16px; line-height: 1.6;">Thank you for contacting RidePe! We have received your message and our team will get back to you within 24 hours.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #28a745; margin: 20px 0;">
              <h4 style="margin-top: 0; color: #333;">📋 Your Message Summary</h4>
              <p style="margin: 5px 0;"><strong>Subject:</strong> ${subject}</p>
              <p style="margin: 5px 0;"><strong>Message:</strong> ${message}</p>
            </div>
            
            <div style="background: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #0066cc;"><strong>📞 Need Immediate Help?</strong> Contact us at support@ridepe.com or call +91-XXXXXXXXX</p>
            </div>
            
            <p style="font-size: 16px; line-height: 1.6;">We appreciate your interest in RidePe and look forward to serving you! 🚗✨</p>
          </div>
          
          <div style="background: #343a40; color: white; padding: 15px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">© 2024 RidePe. All rights reserved.</p>
          </div>
        </div>
      `
    });

    res.status(200).json({
      message: 'Thank you for your message! We\'ll get back to you soon.',
      submitted: true
    });
  } catch (error) {
    console.error('Error submitting contact form:', error);
    res.status(500).json({ message: 'Error sending message. Please try again later.' });
  }
};

// ✅ Handle Newsletter Subscription
exports.subscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    // Send welcome email to subscriber
    await sendEmail({
      to: email,
      subject: '🎉 Welcome to RidePe Newsletter!',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center; color: white;">
            <h2 style="margin: 0; font-size: 24px;">🚗 RidePe</h2>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Your Premium Car Rental Service</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa;">
            <h3 style="color: #4f46e5; margin-bottom: 20px;">🎉 Welcome to Our Newsletter!</h3>
            
            <p style="font-size: 16px; line-height: 1.6;">Thank you for subscribing to the RidePe newsletter!</p>
            
            <p style="font-size: 16px; line-height: 1.6;">You'll now receive:</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <ul style="margin: 0; padding-left: 20px; line-height: 1.8;">
                <li>🚗 Exclusive deals and discounts</li>
                <li>🆕 New vehicle additions to our fleet</li>
                <li>📢 Special promotions and offers</li>
                <li>💡 Car rental tips and travel guides</li>
                <li>🎊 Seasonal offers and holiday specials</li>
              </ul>
            </div>
            
            <div style="background: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #0066cc;"><strong>📞 Questions?</strong> Contact us at support@ridepe.com</p>
            </div>
            
            <p style="font-size: 16px; line-height: 1.6;">Start exploring our fleet and book your next adventure! 🚗✨</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/cars" style="background: linear-gradient(135deg, #4f46e5, #ec4899); color: white; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: bold; display: inline-block;">Browse Our Cars</a>
            </div>
          </div>
          
          <div style="background: #343a40; color: white; padding: 15px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">© 2024 RidePe. All rights reserved.</p>
            <p style="margin: 5px 0 0 0; opacity: 0.7;">You can unsubscribe at any time by replying to this email.</p>
          </div>
        </div>
      `
    });

    // Notify admin about new subscriber
    await sendEmail({
      to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
      subject: '📧 New Newsletter Subscriber',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center; color: white;">
            <h2 style="margin: 0; font-size: 24px;">🚗 RidePe</h2>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Newsletter Subscription</p>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa;">
            <h3 style="color: #4f46e5; margin-bottom: 20px;">📧 New Subscriber</h3>
            
            <div style="background: white; padding: 20px; border-radius: 8px;">
              <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
              <p style="margin: 5px 0;"><strong>Subscribed:</strong> ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      `
    });

    res.status(200).json({
      message: 'Successfully subscribed to newsletter! Check your email for confirmation.',
      subscribed: true
    });
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    res.status(500).json({ message: 'Error subscribing to newsletter. Please try again later.' });
  }
};
