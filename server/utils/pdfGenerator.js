const htmlPdf = require('html-pdf-node');

const generateReceiptPDF = async (booking, car) => {
  const calculateDuration = () => {
    const pickup = new Date(booking.pickupDateTime);
    const returnDate = new Date(booking.returnDateTime);
    const diffTime = Math.abs(returnDate - pickup);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const duration = calculateDuration();
  const total = car.pricePerDay * duration;
  const receiptNumber = booking._id.toString().slice(-8).toUpperCase();

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>RidePe Receipt - ${receiptNumber}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Arial', sans-serif;
          line-height: 1.6;
          color: #333;
          background: #f8fafc;
        }
        
        .container {
          max-width: 800px;
          margin: 20px auto;
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        }
        
        .header {
          background: linear-gradient(135deg, #4f46e5, #ec4899);
          color: white;
          padding: 40px 30px;
          text-align: center;
          position: relative;
        }
        
        .header::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
          opacity: 0.3;
        }
        
        .header-content {
          position: relative;
          z-index: 1;
        }
        
        .logo {
          font-size: 36px;
          font-weight: bold;
          margin-bottom: 8px;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        
        .tagline {
          font-size: 16px;
          opacity: 0.9;
          margin-bottom: 20px;
        }
        
        .receipt-number {
          background: rgba(255,255,255,0.2);
          padding: 8px 16px;
          border-radius: 20px;
          display: inline-block;
          font-weight: bold;
          font-size: 14px;
          margin-top: 10px;
        }
        
        .content {
          padding: 40px 30px;
        }
        
        .status-badge {
          background: #dcfce7;
          color: #059669;
          padding: 12px 24px;
          border-radius: 8px;
          text-align: center;
          margin-bottom: 30px;
          border: 2px solid #bbf7d0;
          font-weight: bold;
          font-size: 18px;
        }
        
        .section {
          margin-bottom: 30px;
          background: #f8fafc;
          border-radius: 12px;
          padding: 25px;
          border-left: 4px solid #4f46e5;
        }
        
        .section-title {
          color: #4f46e5;
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 15px;
          display: flex;
          align-items: center;
        }
        
        .section-title::before {
          content: '🚗';
          margin-right: 10px;
          font-size: 20px;
        }
        
        .section-title.customer::before { content: '👤'; }
        .section-title.booking::before { content: '📅'; }
        .section-title.location::before { content: '📍'; }
        .section-title.payment::before { content: '💳'; }
        .section-title.documents::before { content: '📋'; }
        
        .detail-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .detail-row:last-child {
          border-bottom: none;
          margin-bottom: 0;
        }
        
        .label {
          color: #64748b;
          font-weight: 500;
        }
        
        .value {
          font-weight: bold;
          color: #1e293b;
        }
        
        .total-section {
          background: linear-gradient(135deg, #4f46e5, #ec4899);
          color: white;
          padding: 25px;
          border-radius: 12px;
          text-align: center;
          margin: 30px 0;
          box-shadow: 0 8px 25px rgba(79, 70, 229, 0.3);
        }
        
        .total-amount {
          font-size: 32px;
          font-weight: bold;
          margin: 10px 0;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        
        .special-section {
          background: #fef3c7;
          border: 2px solid #fbbf24;
          border-radius: 12px;
          padding: 20px;
          margin: 20px 0;
        }
        
        .location-section {
          background: #dbeafe;
          border: 2px solid #3b82f6;
          border-radius: 12px;
          padding: 20px;
          margin: 20px 0;
        }
        
        .pickup-info {
          font-weight: bold;
          color: #1d4ed8;
          margin-bottom: 10px;
        }
        
        .required-docs {
          margin: 10px 0;
        }
        
        .required-docs ul {
          list-style: none;
          padding-left: 0;
        }
        
        .required-docs li {
          padding: 5px 0;
          position: relative;
          padding-left: 25px;
        }
        
        .required-docs li::before {
          content: '✓';
          position: absolute;
          left: 0;
          color: #059669;
          font-weight: bold;
        }
        
        .footer {
          background: #1f2937;
          color: white;
          padding: 30px;
          text-align: center;
        }
        
        .footer h3 {
          margin-bottom: 15px;
          font-size: 20px;
        }
        
        .contact-info {
          margin: 10px 0;
          font-size: 14px;
        }
        
        .copyright {
          margin-top: 20px;
          font-size: 12px;
          opacity: 0.7;
        }
        
        .qr-section {
          text-align: center;
          margin: 20px 0;
          padding: 20px;
          background: #f1f5f9;
          border-radius: 8px;
        }
        
        .print-date {
          text-align: right;
          color: #64748b;
          font-size: 12px;
          margin-top: 20px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <div class="header-content">
            <div class="logo">🚗 RidePe</div>
            <div class="tagline">Drive the future with style and comfort</div>
            <div class="receipt-number">Receipt #${receiptNumber}</div>
          </div>
        </div>

        <!-- Content -->
        <div class="content">
          <!-- Status -->
          <div class="status-badge">
            ✅ Booking Confirmed & Receipt Generated
          </div>

          <!-- Vehicle Details -->
          <div class="section">
            <h3 class="section-title">Vehicle Details</h3>
            <div class="detail-row">
              <span class="label">Model:</span>
              <span class="value">${car.make} ${car.model}</span>
            </div>
            <div class="detail-row">
              <span class="label">Year:</span>
              <span class="value">${car.year}</span>
            </div>
            <div class="detail-row">
              <span class="label">Fuel Type:</span>
              <span class="value">${car.fuelType}</span>
            </div>
            <div class="detail-row">
              <span class="label">Seats:</span>
              <span class="value">${car.seats}</span>
            </div>
            <div class="detail-row">
              <span class="label">Price per Day:</span>
              <span class="value">₹${car.pricePerDay.toLocaleString()}</span>
            </div>
          </div>

          <!-- Total Amount -->
          <div class="total-section">
            <h3>Total Amount</h3>
            <div class="total-amount">₹${total.toLocaleString()}</div>
            <div>Duration: ${duration} day(s)</div>
          </div>

          <!-- Customer Information -->
          <div class="section">
            <h3 class="section-title customer">Customer Information</h3>
            <div class="detail-row">
              <span class="label">Full Name:</span>
              <span class="value">${booking.fullName}</span>
            </div>
            <div class="detail-row">
              <span class="label">Email:</span>
              <span class="value">${booking.email}</span>
            </div>
            <div class="detail-row">
              <span class="label">Mobile:</span>
              <span class="value">${booking.mobile}</span>
            </div>
            <div class="detail-row">
              <span class="label">Pickup Location:</span>
              <span class="value">${booking.location}</span>
            </div>
          </div>

          <!-- Booking Information -->
          <div class="section">
            <h3 class="section-title booking">Booking Information</h3>
            <div class="detail-row">
              <span class="label">Pickup Date & Time:</span>
              <span class="value">${formatDate(booking.pickupDateTime)}</span>
            </div>
            <div class="detail-row">
              <span class="label">Return Date & Time:</span>
              <span class="value">${formatDate(booking.returnDateTime)}</span>
            </div>
            <div class="detail-row">
              <span class="label">Booking Status:</span>
              <span class="value">${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</span>
            </div>
            <div class="detail-row">
              <span class="label">Booking Date:</span>
              <span class="value">${new Date().toLocaleDateString()}</span>
            </div>
          </div>

          <!-- Pickup Location -->
          <div class="location-section">
            <h3 class="section-title location">Pickup Location Details</h3>
            <div class="pickup-info">📍 RidePe Office Location</div>
            <p><strong>Address:</strong> Plot No-220, Rasulgarh, Bhubaneswar</p>
            <p><strong>PIN:</strong> 751003, Odisha, India</p>
            <p style="margin-top: 10px; font-style: italic; color: #1d4ed8;">
              🚗 Please pick up your car at the office during working hours (9 AM - 8 PM).
            </p>
          </div>

          <!-- Required Documents -->
          <div class="special-section">
            <h3 class="section-title documents">Required Documents</h3>
            <p style="margin-bottom: 10px;">Please bring the following documents at the time of pickup:</p>
            <div class="required-docs">
              <ul>
                <li>Aadhar Card (Original + Photocopy)</li>
                <li>Driving Licence (Original + Photocopy)</li>
                <li>4 Passport Size Photos</li>
                <li>This Receipt (Digital or Printed Copy)</li>
              </ul>
            </div>
          </div>

          ${booking.specialRequests ? `
          <!-- Special Requests -->
          <div class="section">
            <h3 class="section-title">Special Requests</h3>
            <p style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #fbbf24;">
              ${booking.specialRequests}
            </p>
          </div>
          ` : ''}

          <!-- QR Code Section -->
          <div class="qr-section">
            <p><strong>Booking Reference:</strong> ${booking._id}</p>
            <p style="font-size: 12px; color: #64748b; margin-top: 10px;">
              Show this receipt at pickup location for verification
            </p>
          </div>

          <div class="print-date">
            Generated on: ${new Date().toLocaleString()}
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <h3>Thank You for Choosing RidePe!</h3>
          <div class="contact-info">
            <p>📞 +91 98765 43210 | 📧 support@ridepe.com</p>
            <p>🌐 www.ridepe.com</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  const options = {
    format: 'A4',
    border: {
      top: '0.5in',
      right: '0.5in',
      bottom: '0.5in',
      left: '0.5in'
    },
    paginationOffset: 1,
    type: 'pdf',
    quality: '75'
  };

  try {
    const file = { content: htmlContent };
    const pdfBuffer = await htmlPdf.generatePdf(file, options);
    return pdfBuffer;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF receipt');
  }
};

module.exports = { generateReceiptPDF };
