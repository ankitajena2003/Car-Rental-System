const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, text, html, attachments = [] }) => {
  const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    socketTimeout: 60000, // 60 seconds
    connectionTimeout: 60000, // optional, 60 seconds
  });

  await transporter.sendMail({
    from: `"RidePe" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text: text || "Please view this message in an HTML-compatible email client.",
    html: html || `<p>${text}</p>`,
    attachments,
  });
};

const generateBookingEmailHTML = (booking, car) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateDuration = () => {
    const pickup = new Date(booking.pickupDateTime);
    const returnDate = new Date(booking.returnDateTime);
    const diffTime = Math.abs(returnDate - pickup);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const duration = calculateDuration();
  const total = car.pricePerDay * duration;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>RidePe - Booking Confirmation</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; }
        .header { background: linear-gradient(135deg, #4f46e5, #ec4899); color: white; padding: 30px; text-align: center; }
        .content { padding: 30px; }
        .booking-status { background-color: #dcfce7; border: 1px solid #bbf7d0; border-radius: 8px; padding: 15px; text-align: center; margin-bottom: 20px; }
        .details-section { background-color: #f8fafc; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        .details-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
        .label { color: #6b7280; }
        .value { font-weight: bold; }
        .footer { background-color: #1f2937; color: white; padding: 20px; text-align: center; }
        .total-amount { background-color: #4f46e5; color: white; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0; }
        .documents { background-color: #fef3c7; border: 1px solid #fbbf24; border-radius: 8px; padding: 15px; margin: 20px 0; }
        .pickup-location { background-color: #dbeafe; border: 1px solid #3b82f6; border-radius: 8px; padding: 15px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <h1 style="margin: 0; font-size: 28px;">RidePe</h1>
          <p style="margin: 5px 0 0 0; opacity: 0.9;">Drive the future with style and comfort</p>
          <p style="margin: 15px 0 0 0; font-size: 14px;">Receipt #${booking._id?.toString().slice(-8).toUpperCase() || 'N/A'}</p>
        </div>

        <div class="content">
          <!-- Booking Status -->
          <div class="booking-status">
            <h2 style="margin: 0; color: #059669;">✅ Booking Confirmed!</h2>
            <p style="margin: 5px 0 0 0; color: #059669;">Your booking was successfully processed!</p>
          </div>

          <!-- Vehicle Details -->
          <div class="details-section">
            <h3 style="margin-top: 0; color: #4f46e5;">🚗 Vehicle Details</h3>
            <div class="details-row">
              <span class="label">Model:</span>
              <span class="value">${car.make} ${car.model}</span>
            </div>
            <div class="details-row">
              <span class="label">Year:</span>
              <span class="value">${car.year}</span>
            </div>
            <div class="details-row">
              <span class="label">Fuel Type:</span>
              <span class="value">${car.fuelType}</span>
            </div>
            <div class="details-row">
              <span class="label">Seats:</span>
              <span class="value">${car.seats}</span>
            </div>
            <div class="details-row">
              <span class="label">Price per Day:</span>
              <span class="value">₹${car.pricePerDay}</span>
            </div>
            <div class="details-row">
              <span class="label">Duration:</span>
              <span class="value">${duration} days</span>
            </div>
          </div>

          <!-- Total Amount -->
          <div class="total-amount">
            <h3 style="margin: 0; font-size: 20px;">Total Amount: ₹${total}</h3>
          </div>

          <!-- Booking Information -->
          <div class="details-section">
            <h3 style="margin-top: 0; color: #4f46e5;">📅 Booking Information</h3>
            <div class="details-row">
              <span class="label">Pickup Date & Time:</span>
              <span class="value">${formatDate(booking.pickupDateTime)}</span>
            </div>
            <div class="details-row">
              <span class="label">Return Date & Time:</span>
              <span class="value">${formatDate(booking.returnDateTime)}</span>
            </div>
            <div class="details-row">
              <span class="label">Status:</span>
              <span class="value">${booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1)}</span>
            </div>
          </div>

          <!-- Customer Information -->
          <div class="details-section">
            <h3 style="margin-top: 0; color: #4f46e5;">👤 Customer Information</h3>
            <div class="details-row">
              <span class="label">Full Name:</span>
              <span class="value">${booking.fullName}</span>
            </div>
            <div class="details-row">
              <span class="label">Email:</span>
              <span class="value">${booking.email}</span>
            </div>
            <div class="details-row">
              <span class="label">Mobile:</span>
              <span class="value">${booking.mobile}</span>
            </div>
            <div class="details-row">
              <span class="label">Location:</span>
              <span class="value">${booking.location}</span>
            </div>
          </div>

          <!-- Pickup Location -->
          <div class="pickup-location">
            <h3 style="margin-top: 0; color: #1d4ed8;">📍 Pickup Location</h3>
            <p style="margin: 5px 0; font-weight: bold;">Plot No-220, Rasulgarh, Bhubaneswar</p>
            <p style="margin: 5px 0;">PIN: 751003, Odisha, India</p>
            <p style="margin: 10px 0 0 0; font-style: italic; color: #1d4ed8;">🚗 Please pick up your car at the office during working hours.</p>
          </div>

          <!-- Required Documents -->
          <div class="documents">
            <h3 style="margin-top: 0; color: #d97706;">📋 Required Documents</h3>
            <p style="margin: 5px 0;">Please bring the following documents:</p>
            <ul style="margin: 10px 0;">
              <li>Aadhar Card</li>
              <li>Driving Licence</li>
              <li>4 Passport Size Photos</li>
            </ul>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <h3 style="margin: 0 0 10px 0;">Thank You for Choosing RidePe!</h3>
          <p style="margin: 5px 0;">For any queries, contact us:</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = { sendEmail, generateBookingEmailHTML };
