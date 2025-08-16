const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Car = require('../models/Car');
const Booking = require('../models/Booking');

// Get Admin Dashboard Statistics
router.get('/dashboard-stats', protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalCars = await Car.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const approvedBookings = await Booking.countDocuments({ status: 'approved' });
    const availableCars = await Car.countDocuments({ available: true });

    // Recent bookings (last 5)
    const recentBookings = await Booking.find()
      .populate('user', 'name email')
      .populate('car', 'make model')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      stats: {
        totalUsers,
        totalCars,
        totalBookings,
        pendingBookings,
        approvedBookings,
        availableCars
      },
      recentBookings
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard stats', error: error.message });
  }
});

// Get All Users (Admin only)
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

// Delete User (Admin only)
router.delete('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete admin user' });
    }

    await User.findByIdAndDelete(req.params.id);
    await Booking.deleteMany({ user: req.params.id });

    res.json({ message: 'User and their bookings deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

// Update Car Availability
router.patch('/cars/:id/availability', protect, adminOnly, async (req, res) => {
  try {
    const { available } = req.body; // Changed from availability to available
    const car = await Car.findByIdAndUpdate(
      req.params.id,
      { available }, // Use available field directly
      { new: true }
    );

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json({ message: 'Car availability updated', car });
  } catch (error) {
    res.status(500).json({ message: 'Error updating car availability', error: error.message });
  }
});

module.exports = router;
