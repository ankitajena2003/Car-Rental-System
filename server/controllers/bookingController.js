const Booking = require('../models/Booking');
const Car = require('../models/Car');
const User = require('../models/User');
const { sendEmail, generateBookingEmailHTML } = require('../utils/sendEmail');
const { generateReceiptPDF } = require('../utils/pdfGenerator');

const getUserId = (user) =>
  user?._id?.toString() || user?.id?.toString() || user?.userId?.toString();

// ✅ Create Booking
exports.createBooking = async (req, res) => {
  try {
    const {
      car,
      pickupDateTime,
      returnDateTime,
      fullName,
      email,
      mobile,
      location,
    } = req.body;

    const loggedInId = getUserId(req.user);

    if (!car || !pickupDateTime || !returnDateTime || !fullName || !mobile || !location || !email) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const booking = await Booking.create({
      user: loggedInId,
      car,
      pickupDateTime,
      returnDateTime,
      fullName,
      email,
      mobile,
      location,
      status: 'pending',
    });

    const user = await User.findById(loggedInId);
    const bookedCar = await Car.findById(car);

    // Send enhanced booking confirmation email
    await sendEmail({
      to: user.email,
      subject: '🚗 RidePe - Booking Confirmation Receipt',
      html: generateBookingEmailHTML(booking, bookedCar),
    });

    // Also send to the booking email if different
    if (email !== user.email) {
      await sendEmail({
        to: email,
        subject: '🚗 RidePe - Booking Confirmation Receipt',
        html: generateBookingEmailHTML(booking, bookedCar),
      });
    }

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error creating booking', error: error.message });
  }
};

// ✅ Get All Bookings (Admin)
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name username email")
      .populate("car")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (err) {
    console.error("❌ Error fetching bookings:", err);
    res.status(500).json({ message: "Server error fetching bookings" });
  }
};

// ✅ Get User's Own Bookings
exports.getUserBookings = async (req, res) => {
  try {
    const userId = getUserId(req.user);
    const bookings = await Booking.find({ user: userId })
      .populate('car')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user bookings', error: error.message });
  }
};

// ✅ Cancel Booking (User or Admin)
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('car user');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const loggedInId = getUserId(req.user);
    if (req.user.role !== 'admin' && booking.user._id.toString() !== loggedInId) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    await booking.deleteOne();

    await sendEmail({
      to: booking.user.email,
      subject: '❌ Booking Cancelled',
      html: `
        <h3 style="color: red;">Booking Cancelled</h3>
        <p>Dear ${booking.user.name || booking.user.username || 'User'},</p>
        <p>Your booking for <strong>${booking.car.make} ${booking.car.model}</strong> has been cancelled.</p>
        <p>If you have questions, contact <a href="mailto:support@yourapp.com">support@yourapp.com</a>.</p>
      `
    });

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling booking', error: error.message });
  }
};

// ✅ Approve Booking
exports.approveBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('car user');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.status = 'approved';
    await booking.save();

    await sendEmail({
      to: booking.user.email,
      subject: '✅ Booking Approved',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center; color: white;">
            <h2 style="margin: 0; font-size: 24px;">🚗 RidePe</h2>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Your Premium Car Rental Service</p>
          </div>
          <div style="padding: 30px; background: #f8f9fa;">
            <h3 style="color: #28a745; font-size: 20px; margin-bottom: 20px;">✅ Booking Confirmed!</h3>
            <p style="font-size: 16px; line-height: 1.6;">Dear ${booking.user.name || booking.user.username || 'User'},</p>
            <p style="font-size: 16px; line-height: 1.6;">Great news! Your booking has been approved and confirmed.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #28a745; margin: 20px 0;">
              <h4 style="margin-top: 0; color: #333;">📋 Booking Details</h4>
              <p style="margin: 5px 0;"><strong>Vehicle:</strong> ${booking.car.make} ${booking.car.model}</p>
              <p style="margin: 5px 0;"><strong>Pickup:</strong> ${new Date(booking.pickupDateTime).toLocaleString()}</p>
              <p style="margin: 5px 0;"><strong>Return:</strong> ${new Date(booking.returnDateTime).toLocaleString()}</p>
              <p style="margin: 5px 0;"><strong>Total Amount:</strong> ₹${booking.totalPrice}</p>
            </div>
            
            <div style="background: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #0066cc;"><strong>📞 Need Help?</strong> Contact us at support@ridepe.com or call +91-XXXXXXXXX</p>
            </div>
            
            <p style="font-size: 16px; line-height: 1.6;">Thanks for choosing RidePe! Have a wonderful journey! 🚗✨</p>
          </div>
          <div style="background: #343a40; color: white; padding: 15px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">© 2024 RidePe. All rights reserved.</p>
          </div>
        </div>
      `
    });

    res.json({ message: 'Booking approved', booking });
  } catch (error) {
    res.status(500).json({ message: 'Error approving booking', error: error.message });
  }
};

// ✅ Decline Booking
exports.declineBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('car user');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.status = 'declined';
    await booking.save({ validateBeforeSave: false });

    if (booking.user?.email) {
      await sendEmail({
        to: booking.user.email,
        subject: '🚫 Booking Declined',
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center; color: white;">
              <h2 style="margin: 0; font-size: 24px;">🚗 RidePe</h2>
              <p style="margin: 5px 0 0 0; opacity: 0.9;">Your Premium Car Rental Service</p>
            </div>
            <div style="padding: 30px; background: #f8f9fa;">
              <h3 style="color: #dc3545; font-size: 20px; margin-bottom: 20px;">❌ Booking Update</h3>
              <p style="font-size: 16px; line-height: 1.6;">Dear ${booking.user.name || booking.user.username || 'User'},</p>
              <p style="font-size: 16px; line-height: 1.6;">We regret to inform you that your booking request could not be approved at this time.</p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #dc3545; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #333;">📋 Booking Details</h4>
                <p style="margin: 5px 0;"><strong>Vehicle:</strong> ${booking.car.make} ${booking.car.model}</p>
                <p style="margin: 5px 0;"><strong>Requested Pickup:</strong> ${new Date(booking.pickupDateTime).toLocaleString()}</p>
                <p style="margin: 5px 0;"><strong>Requested Return:</strong> ${new Date(booking.returnDateTime).toLocaleString()}</p>
              </div>
              
              <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
                <p style="margin: 0; font-size: 14px; color: #856404;"><strong>💡 What's Next?</strong> Please try booking for different dates or contact our support team for assistance.</p>
              </div>
              
              <div style="background: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; font-size: 14px; color: #0066cc;"><strong>📞 Need Help?</strong> Contact us at <a href="mailto:support@ridepe.com" style="color: #0066cc;">support@ridepe.com</a> or call +91-XXXXXXXXX</p>
              </div>
              
              <p style="font-size: 16px; line-height: 1.6;">We appreciate your interest in RidePe and hope to serve you in the future!</p>
            </div>
            <div style="background: #343a40; color: white; padding: 15px; text-align: center; font-size: 12px;">
              <p style="margin: 0;">© 2024 RidePe. All rights reserved.</p>
            </div>
          </div>
        `
      });
    }

    res.json({ message: 'Booking declined', booking });
  } catch (error) {
    console.error("❌ Error declining booking:", error);
    res.status(500).json({ message: 'Error declining booking', error: error.message });
  }
};

// ✅ Delete Booking (Admin Only)
exports.deleteBooking = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete bookings.' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    await booking.deleteOne();

    res.json({ message: 'Booking deleted successfully by admin' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting booking', error: error.message });
  }
};

// ✅ Generate and Download Receipt (PDF)
exports.generateReceipt = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const loggedInId = getUserId(req.user);

    const booking = await Booking.findById(bookingId).populate('car user');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking or is admin
    if (req.user.role !== 'admin' && booking.user._id.toString() !== loggedInId) {
      return res.status(403).json({ message: 'Not authorized to view this booking receipt' });
    }

    // Generate PDF
    const pdfBuffer = await generateReceiptPDF(booking, booking.car);
    
    const receiptNumber = booking._id.toString().slice(-8).toUpperCase();
    const filename = `RidePe_Receipt_${receiptNumber}.pdf`;

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // Send the PDF
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generating PDF receipt:', error);
    res.status(500).json({ message: 'Error generating PDF receipt', error: error.message });
  }
};

// ✅ Get Receipt Data (for preview)
exports.getReceiptData = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const loggedInId = getUserId(req.user);

    const booking = await Booking.findById(bookingId).populate('car user');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking or is admin
    if (req.user.role !== 'admin' && booking.user._id.toString() !== loggedInId) {
      return res.status(403).json({ message: 'Not authorized to view this booking receipt' });
    }

    const calculateDuration = () => {
      const pickup = new Date(booking.pickupDateTime);
      const returnDate = new Date(booking.returnDateTime);
      const diffTime = Math.abs(returnDate - pickup);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return Math.max(1, diffDays);
    };

    const duration = calculateDuration();
    const total = booking.car.pricePerDay * duration;

    const receiptData = {
      bookingId: booking._id,
      receiptNumber: booking._id.toString().slice(-8).toUpperCase(),
      date: new Date().toLocaleDateString(),
      customer: {
        name: booking.fullName,
        email: booking.email,
        mobile: booking.mobile,
        location: booking.location
      },
      vehicle: {
        make: booking.car.make,
        model: booking.car.model,
        year: booking.car.year,
        fuelType: booking.car.fuelType,
        seats: booking.car.seats,
        pricePerDay: booking.car.pricePerDay
      },
      booking: {
        pickupDateTime: booking.pickupDateTime,
        returnDateTime: booking.returnDateTime,
        duration: duration,
        status: booking.status,
        specialRequests: booking.specialRequests,
        totalAmount: total
      }
    };

    res.status(200).json({
      message: 'Receipt data retrieved successfully',
      receipt: receiptData
    });
  } catch (error) {
    console.error('Error getting receipt data:', error);
    res.status(500).json({ message: 'Error getting receipt data', error: error.message });
  }
};

// ✅ Email Receipt to User (with PDF attachment)
exports.emailReceipt = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const loggedInId = getUserId(req.user);

    const booking = await Booking.findById(bookingId).populate('car user');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking or is admin
    if (req.user.role !== 'admin' && booking.user._id.toString() !== loggedInId) {
      return res.status(403).json({ message: 'Not authorized to email this booking receipt' });
    }

    // Generate PDF receipt
    console.log("shfhfhf")
    
    const pdfBuffer = await generateReceiptPDF(booking, booking.car);
    console.log("pdfBuffer",pdfBuffer)
    const receiptNumber = booking._id.toString().slice(-8).toUpperCase();
    console.log("receiptNumber",receiptNumber)
    const filename = `RidePe_Receipt_${receiptNumber}.pdf`;
    console.log("filename",filename)

    // Generate and send receipt email with PDF attachment
    const sendmail=await sendEmail({
      
      to: booking.email || booking.user.email,
      subject: '🧾 RidePe - Booking Receipt with PDF',
      html: generateBookingEmailHTML(booking, booking.car),
      attachments: [
        {
          filename: filename,
          content: pdfBuffer,
          contentType: 'application/pdf'
        }
      ]
    });
    console.log("Emaireceipt sendmail",sendmail)

    res.status(200).json({
      message: 'Receipt emailed successfully with PDF attachment',
      sentTo: booking.email || booking.user.email
    });
  } catch (error) {
    console.error('Error emailing receipt:', error);
    res.status(500).json({ message: 'Error emailing receipt', error: error.message });
  }
};
